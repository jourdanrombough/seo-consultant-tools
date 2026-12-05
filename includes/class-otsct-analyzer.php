<?php
/**
 * Turns one fetched HTML page into everything the report shows: the heading
 * X-ray, social tags, keyword density, word cloud and the scored checklist.
 *
 * Uses only a few WordPress helpers (wp_parse_url, wp_strip_all_tags) so it stays easy to test.
 *
 * @package SEO_Consultant_Tools
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class OTSCT_Analyzer {

	const SKIP = array( 'script', 'style', 'noscript', 'svg', 'template', 'iframe', 'canvas', 'object', 'embed', 'head', 'select', 'option', 'datalist', 'math', 'video', 'audio', 'map', 'button' );

	const BLOCK = array( 'address', 'article', 'aside', 'blockquote', 'br', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul', 'body', 'html', 'caption', 'label', 'legend', 'picture' );

	const STOP = 'a,about,above,after,again,against,all,also,am,an,and,any,are,aren\'t,as,at,be,because,been,before,being,below,between,both,but,by,can,can\'t,cannot,could,couldn\'t,did,didn\'t,do,does,doesn\'t,doing,don\'t,down,during,each,even,ever,every,few,for,from,further,get,gets,got,had,hadn\'t,has,hasn\'t,have,haven\'t,having,he,he\'d,he\'ll,he\'s,her,here,here\'s,hers,herself,him,himself,his,how,how\'s,however,i,i\'d,i\'ll,i\'m,i\'ve,if,in,into,is,isn\'t,it,it\'s,its,itself,just,let\'s,like,make,makes,many,may,me,might,more,most,much,must,mustn\'t,my,myself,need,new,no,nor,not,now,of,off,on,once,one,only,or,other,ought,our,ours,ourselves,out,over,own,per,same,shan\'t,she,she\'d,she\'ll,she\'s,should,shouldn\'t,since,so,some,still,such,than,that,that\'s,the,their,theirs,them,themselves,then,there,there\'s,these,they,they\'d,they\'ll,they\'re,they\'ve,this,those,through,to,too,two,under,until,up,upon,us,use,used,using,very,via,was,wasn\'t,way,we,we\'d,we\'ll,we\'re,we\'ve,well,were,weren\'t,what,what\'s,when,when\'s,where,where\'s,whether,which,while,who,who\'s,whom,why,why\'s,will,with,within,without,won\'t,would,wouldn\'t,yet,you,you\'d,you\'ll,you\'re,you\'ve,your,yours,yourself,yourselves,s,t,don,re,ve,ll,d,m,ago,hrs,hr,mins,min,click,menu,skip,toggle,cookie,cookies,consent,accept,etc,ok';

	private static $stop = null;

	/* ================================================================== */
	/* Page analysis                                                      */
	/* ================================================================== */

	public static function analyze( $html, $base_url ) {
		$html = self::to_utf8( (string) $html );
		$prev = libxml_use_internal_errors( true );
		$dom  = new DOMDocument();
		$dom->loadHTML( '<?xml encoding="UTF-8">' . $html, LIBXML_NOWARNING | LIBXML_NOERROR | LIBXML_COMPACT );
		libxml_clear_errors();
		libxml_use_internal_errors( $prev );
		$xp = new DOMXPath( $dom );

		$page = array(
			'title'       => self::clean( self::first_text( $xp, '//title' ) ),
			'description' => self::clean( self::meta( $xp, 'description' ) ),
			'canonical'   => self::resolve( self::attr( $xp, '//link[translate(@rel,"CANONICAL","canonical")="canonical"]', 'href' ), $base_url ),
			'robots'      => strtolower( self::clean( self::meta( $xp, 'robots' ) ) ),
			'lang'        => self::attr( $xp, '//html', 'lang' ),
			'viewport'    => self::meta( $xp, 'viewport' ),
			'favicon'     => self::resolve( self::attr( $xp, '//link[contains(translate(@rel,"ICON","icon"),"icon")]', 'href' ), $base_url ),
			'headings'    => array(),
			'counts'      => array( 'h1' => 0, 'h2' => 0, 'h3' => 0, 'h4' => 0, 'h5' => 0, 'h6' => 0, 'images' => 0, 'missing_alt' => 0, 'links_internal' => 0, 'links_external' => 0 ),
			'alts'        => array(),
			'blocks'      => array(),
			'schema'      => self::schema_types( $html, $xp ),
			'social'      => self::social( $xp, $base_url ),
			'text'        => '',
			'text_source' => '',
		);

		$body = $xp->query( '//body' )->item( 0 );
		if ( ! $body ) {
			return $page;
		}

		// Headings in document order.
		foreach ( $xp->query( '//body//*[self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6]' ) as $node ) {
			if ( self::is_hidden_tree( $node ) ) {
				continue;
			}
			$tag = strtolower( $node->nodeName );
			$t   = self::clean( self::collect( $node ) );
			if ( '' === $t ) {
				continue;
			}
			$page['counts'][ $tag ]++;
			if ( count( $page['headings'] ) < 80 ) {
				$page['headings'][] = array( 'tag' => $tag, 'text' => self::cut( $t, 160 ) );
			}
		}

		// Images and alt text.
		foreach ( $xp->query( '//body//img' ) as $img ) {
			if ( self::is_hidden_tree( $img ) ) {
				continue;
			}
			$w = (int) $img->getAttribute( 'width' );
			$h = (int) $img->getAttribute( 'height' );
			if ( ( $w && $w <= 2 ) || ( $h && $h <= 2 ) ) {
				continue; // Tracking pixels.
			}
			$page['counts']['images']++;
			if ( ! $img->hasAttribute( 'alt' ) || '' === trim( $img->getAttribute( 'alt' ) ) ) {
				if ( 'presentation' !== strtolower( $img->getAttribute( 'role' ) ) ) {
					$page['counts']['missing_alt']++;
				}
			} elseif ( count( $page['alts'] ) < 120 ) {
				$page['alts'][] = self::cut( self::clean( $img->getAttribute( 'alt' ) ), 200 );
			}
		}

		// Links.
		$host = strtolower( (string) wp_parse_url( $base_url, PHP_URL_HOST ) );
		$host = preg_replace( '/^www\./', '', $host );
		foreach ( $xp->query( '//body//a[@href]' ) as $a ) {
			$href = trim( $a->getAttribute( 'href' ) );
			if ( '' === $href || '#' === $href[0] || preg_match( '#^(mailto|tel|javascript):#i', $href ) ) {
				continue;
			}
			$abs = self::resolve( $href, $base_url );
			$h   = preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( $abs, PHP_URL_HOST ) ) );
			if ( $h === $host ) {
				$page['counts']['links_internal']++;
			} else {
				$page['counts']['links_external']++;
			}
		}

		// Main content text for keyword work.
		list( $page['text'], $page['text_source'], $root ) = self::main_text( $xp, $dom, $body );

		// The X-ray: headings, images and paragraph runs in document order.
		$page['blocks'] = self::blocks( $xp, $root ? $root : $body );

		return $page;
	}

	private static function main_text( DOMXPath $xp, DOMDocument $dom, DOMElement $body ) {
		foreach ( array( '//main' => '<main> element', '//*[@role="main"]' => 'role="main" region' ) as $q => $label ) {
			foreach ( $xp->query( $q ) as $cand ) {
				$t = self::lines( self::collect( $cand ) );
				if ( self::word_count( $t ) >= 60 ) {
					return array( $t, $label, $cand );
				}
			}
		}
		$best      = '';
		$best_node = null;
		foreach ( $xp->query( '//article' ) as $cand ) {
			$t = self::lines( self::collect( $cand ) );
			if ( self::word_count( $t ) > self::word_count( $best ) ) {
				$best      = $t;
				$best_node = $cand;
			}
		}
		if ( self::word_count( $best ) >= 60 ) {
			return array( $best, '<article> element', $best_node );
		}

		$clone = $body->cloneNode( true );
		$kill  = array();
		foreach ( $xp->query( './/nav|.//footer|.//aside|.//header|.//form', $clone ) as $n ) {
			$kill[] = $n;
		}
		$pattern = '/(^|[\s_-])(menu|navbar|nav|footer|sidebar|widget|cookie|consent|breadcrumbs?|share|social|related|newsletter|popup|modal|comments?)([\s_-]|$)/i';
		foreach ( $xp->query( './/*[@class or @id]', $clone ) as $n ) {
			if ( preg_match( $pattern, $n->getAttribute( 'class' ) . ' ' . $n->getAttribute( 'id' ) ) ) {
				$kill[] = $n;
			}
		}
		foreach ( $kill as $n ) {
			if ( $n->parentNode ) {
				$n->parentNode->removeChild( $n );
			}
		}
		$t = self::lines( self::collect( $clone ) );
		if ( self::word_count( $t ) >= 40 ) {
			return array( $t, 'page body without menus, header, footer and sidebars', null );
		}
		return array( self::lines( self::collect( $body ) ), 'full page text', null );
	}

	private static function blocks( DOMXPath $xp, DOMElement $root ) {
		$blocks = array();
		$run    = 0;
		$q      = './/*[self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6 or self::img or self::p or self::li]';
		foreach ( $xp->query( $q, $root ) as $n ) {
			if ( self::is_hidden_tree( $n ) || self::inside( $n, array( 'nav', 'footer' ) ) ) {
				continue;
			}
			$tag = strtolower( $n->nodeName );
			if ( 'p' === $tag || 'li' === $tag ) {
				if ( self::inside( $n, array( 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li' ) ) && 'li' !== $tag ) {
					continue;
				}
				$run += self::word_count( self::collect( $n ) );
				continue;
			}
			if ( $run >= 8 ) {
				$blocks[] = array( 't' => 'p', 'words' => $run );
			}
			$run = 0;
			if ( 'img' === $tag ) {
				$w = (int) $n->getAttribute( 'width' );
				if ( $w && $w < 48 ) {
					continue; // Icons and logos would only clutter the X-ray.
				}
				$alt      = trim( $n->getAttribute( 'alt' ) );
				$blocks[] = array( 't' => 'img', 'alt' => self::cut( self::clean( $alt ), 90 ), 'ok' => '' !== $alt );
			} else {
				$t = self::clean( self::collect( $n ) );
				if ( '' !== $t ) {
					$blocks[] = array( 't' => 'h', 'tag' => $tag, 'text' => self::cut( $t, 140 ) );
				}
			}
			if ( count( $blocks ) >= 60 ) {
				break;
			}
		}
		if ( $run >= 8 && count( $blocks ) < 60 ) {
			$blocks[] = array( 't' => 'p', 'words' => $run );
		}
		return $blocks;
	}

	private static function inside( DOMNode $n, $tags ) {
		for ( $p = $n->parentNode; $p && XML_ELEMENT_NODE === $p->nodeType; $p = $p->parentNode ) {
			if ( in_array( strtolower( $p->nodeName ), $tags, true ) ) {
				return true;
			}
		}
		return false;
	}

	private static function social( DOMXPath $xp, $base ) {
		$keys = array( 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'og:url', 'og:type', 'og:site_name', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:site', 'theme-color' );
		$out  = array();
		foreach ( $xp->query( '//meta[@property or @name]' ) as $m ) {
			$k = strtolower( trim( $m->getAttribute( 'property' ) ? $m->getAttribute( 'property' ) : $m->getAttribute( 'name' ) ) );
			if ( in_array( $k, $keys, true ) && ! isset( $out[ $k ] ) ) {
				$out[ $k ] = self::clean( $m->getAttribute( 'content' ) );
			}
		}
		foreach ( array( 'og:image', 'twitter:image', 'og:url' ) as $k ) {
			if ( ! empty( $out[ $k ] ) ) {
				$out[ $k ] = self::resolve( $out[ $k ], $base );
			}
		}
		$out['image'] = ! empty( $out['og:image'] ) ? $out['og:image'] : ( ! empty( $out['twitter:image'] ) ? $out['twitter:image'] : '' );
		return $out;
	}

	private static function schema_types( $html, DOMXPath $xp ) {
		$types = array();
		if ( preg_match_all( '#<script[^>]+application/ld\+json[^>]*>(.*?)</script>#is', $html, $m ) ) {
			foreach ( $m[1] as $json ) {
				if ( preg_match_all( '/"@type"\s*:\s*(\[[^\]]*\]|"[^"]+")/', $json, $tm ) ) {
					foreach ( $tm[1] as $t ) {
						foreach ( (array) json_decode( $t, true ) as $one ) {
							if ( is_string( $one ) ) {
								$types[] = $one;
							}
						}
					}
				}
			}
		}
		foreach ( $xp->query( '//*[@itemtype]' ) as $n ) {
			$types[] = basename( rtrim( $n->getAttribute( 'itemtype' ), '/' ) );
		}
		return array_slice( array_values( array_unique( $types ) ), 0, 12 );
	}

	/* ================================================================== */
	/* Keywords                                                           */
	/* ================================================================== */

	private static function stop() {
		if ( null === self::$stop ) {
			self::$stop = array_flip( explode( ',', self::STOP ) );
		}
		return self::$stop;
	}

	private static function tokens( $line ) {
		$line = str_replace( array( '’', '‘' ), "'", function_exists( 'mb_strtolower' ) ? mb_strtolower( $line, 'UTF-8' ) : strtolower( $line ) );
		preg_match_all( "/[\p{L}\p{N}][\p{L}\p{N}'\-]*/u", $line, $m );
		$out = array();
		foreach ( $m[0] as $w ) {
			$w = trim( $w, "'-" );
			if ( '' !== $w ) {
				$out[] = $w;
			}
		}
		return $out;
	}

	public static function keywords( $text ) {
		$stop  = self::stop();
		$lines = explode( "\n", (string) $text );
		$total = 0;
		$uniq  = array();
		$grams = array( 1 => array(), 2 => array(), 3 => array(), 4 => array() );

		foreach ( $lines as $line ) {
			$tok = self::tokens( $line );
			$n   = count( $tok );
			$total += $n;
			for ( $i = 0; $i < $n; $i++ ) {
				$w           = $tok[ $i ];
				$uniq[ $w ]  = true;
				$usable      = ! isset( $stop[ $w ] ) && ! preg_match( '/^\d+$/', $w ) && ( function_exists( 'mb_strlen' ) ? mb_strlen( $w ) : strlen( $w ) ) > 1;
				if ( $usable ) {
					$grams[1][ $w ] = isset( $grams[1][ $w ] ) ? $grams[1][ $w ] + 1 : 1;
				}
				for ( $len = 2; $len <= 4; $len++ ) {
					if ( $i + $len > $n ) {
						break;
					}
					$slice = array_slice( $tok, $i, $len );
					if ( isset( $stop[ $slice[0] ] ) || isset( $stop[ $slice[ $len - 1 ] ] ) || preg_grep( '/^\d+$/', $slice ) ) {
						continue;
					}
					$p                  = implode( ' ', $slice );
					$grams[ $len ][ $p ] = isset( $grams[ $len ][ $p ] ) ? $grams[ $len ][ $p ] + 1 : 1;
				}
			}
		}

		$out = array();
		foreach ( $grams as $len => $list ) {
			arsort( $list );
			$rows = array();
			foreach ( $list as $p => $c ) {
				if ( $len > 1 && $c < 2 ) {
					break;
				}
				$rows[] = array(
					't' => (string) $p,
					'c' => $c,
					'd' => $total ? round( $c * $len / $total * 100, 2 ) : 0,
				);
				if ( count( $rows ) >= 10 ) {
					break;
				}
			}
			$out[ $len ] = $rows;
		}

		// Word cloud: the 70 strongest single words, weighted 1 to 10.
		$cloud = array();
		arsort( $grams[1] );
		$top   = array_slice( $grams[1], 0, 70, true );
		if ( $top ) {
			$max = max( $top );
			$min = min( $top );
			foreach ( $top as $w => $c ) {
				$weight  = $max === $min ? 6 : 1 + (int) round( 9 * ( log( $c ) - log( $min ) ) / max( 0.0001, log( $max ) - log( $min ) ) );
				$cloud[] = array( 't' => (string) $w, 'w' => $weight, 'c' => $c );
			}
		}

		return array(
			'words'    => $total,
			'unique'   => count( $uniq ),
			'read_min' => max( 1, (int) round( $total / 230 ) ),
			'ngrams'   => $out,
			'cloud'    => $cloud,
		);
	}

	/* ================================================================== */
	/* The report                                                         */
	/* ================================================================== */

	public static function build_report( $trace, $page, $headers ) {
		$kw     = self::keywords( $page['text'] );
		$checks = array();
		$add    = function ( $tab, $status, $weight, $label, $detail = '' ) use ( &$checks ) {
			$checks[] = compact( 'tab', 'status', 'weight', 'label', 'detail' );
		};

		/* ---------- Redirects ---------- */
		$hops      = $trace['hops'];
		$last      = end( $hops );
		$redirects = max( 0, count( $hops ) - 1 );
		$final     = $last['url'];
		$status    = (int) $last['status'];
		$final_ms  = (int) $last['ms'];
		$https     = 0 === stripos( $final, 'https://' );
		$first     = $hops[0]['url'];
		$upgrade   = 0 === stripos( $first, 'http://' ) && $https;

		if ( $trace['loop'] ) {
			$add( 'redirects', 'fix', 3, 'This URL is stuck in a redirect loop', 'Browsers and Google give up on it.' );
		} elseif ( $redirects <= 1 ) {
			$add( 'redirects', 'pass', 2, 0 === $redirects ? 'No redirects, the URL loads directly' : 'One clean redirect to the final URL' );
		} elseif ( $redirects <= 2 ) {
			$add( 'redirects', 'warn', 2, 'Links pass through ' . $redirects . ' redirects before the final URL', 'Point links straight at the final address.' );
		} else {
			$add( 'redirects', 'fix', 2, 'A chain of ' . $redirects . ' redirects stands between links and this page', 'Collapse it to a single hop.' );
		}
		$add( 'redirects', 200 === $status ? 'pass' : 'fix', 3, 200 === $status ? 'Final page answers 200 OK' : 'Final page answers HTTP ' . $status );
		$add( 'redirects', $https ? 'pass' : 'fix', 2, $https ? 'Served over HTTPS' : 'Final page is not on HTTPS' );
		if ( $final_ms < 800 ) {
			$add( 'redirects', 'pass', 1, 'Server responded in ' . $final_ms . ' ms' );
		} elseif ( $final_ms < 2000 ) {
			$add( 'redirects', 'warn', 1, 'Server took ' . $final_ms . ' ms to respond', 'Under 800 ms is a healthy target.' );
		} else {
			$add( 'redirects', 'fix', 1, 'Server took ' . number_format( $final_ms / 1000, 1 ) . ' s to respond', 'Slow first bytes drag every other speed metric down.' );
		}

		/* ---------- X-ray ---------- */
		$c         = $page['counts'];
		$title     = $page['title'];
		$title_len = self::len( $title );
		$title_px  = self::px_width( $title );
		$desc      = $page['description'];
		$desc_len  = self::len( $desc );

		if ( '' === $title ) {
			$add( 'xray', 'fix', 3, 'The page has no title tag' );
		} elseif ( $title_px > 580 ) {
			$add( 'xray', 'warn', 2, 'Title runs about ' . $title_px . ' px, Google trims near 580', 'Front-load the words that matter.' );
		} elseif ( $title_len < 25 ) {
			$add( 'xray', 'warn', 2, 'Title is only ' . $title_len . ' characters', 'There is room to add the main keyword and a reason to click.' );
		} else {
			$add( 'xray', 'pass', 2, 'Title fits the results page at about ' . $title_px . ' px' );
		}
		if ( '' === $desc ) {
			$add( 'xray', 'fix', 2, 'No meta description', 'Google will improvise one from the page text.' );
		} elseif ( $desc_len > 160 ) {
			$add( 'xray', 'warn', 1, 'Meta description is ' . $desc_len . ' characters and gets cut off', 'Aim for 140 to 155.' );
		} elseif ( $desc_len < 70 ) {
			$add( 'xray', 'warn', 1, 'Meta description is short at ' . $desc_len . ' characters' );
		} else {
			$add( 'xray', 'pass', 1, 'Meta description length is healthy (' . $desc_len . ' characters)' );
		}
		if ( 0 === $c['h1'] ) {
			$add( 'xray', 'fix', 3, 'The page has no H1 heading' );
		} elseif ( $c['h1'] > 1 ) {
			$add( 'xray', 'warn', 2, 'The page has ' . $c['h1'] . ' H1 headings', 'One clear H1 tells Google what the page is about.' );
		} else {
			$add( 'xray', 'pass', 3, 'Exactly one H1 heading' );
		}
		$add( 'xray', $c['h2'] > 0 ? 'pass' : 'warn', 1, $c['h2'] > 0 ? $c['h2'] . ' H2 subheadings give the page structure' : 'No H2 subheadings to break up the page' );
		$skips = self::heading_skips( $page['headings'] );
		$add( 'xray', $skips ? 'warn' : 'pass', 1, $skips ? 'Heading levels skip ' . $skips . ' time' . ( $skips > 1 ? 's' : '' ) . ' (for example H2 to H4)' : 'Heading levels step down in order' );
		if ( $c['images'] ) {
			$ratio = $c['missing_alt'] / $c['images'];
			if ( 0 === $c['missing_alt'] ) {
				$add( 'xray', 'pass', 2, 'All ' . $c['images'] . ' images have alt text' );
			} else {
				$add( 'xray', $ratio > 0.3 ? 'fix' : 'warn', 2, $c['missing_alt'] . ' of ' . $c['images'] . ' images have no alt text', 'Alt text is a ranking signal and an accessibility requirement.' );
			}
		}
		if ( false !== strpos( $page['robots'], 'noindex' ) || ( ! empty( $headers['x-robots-tag'] ) && false !== stripos( $headers['x-robots-tag'], 'noindex' ) ) ) {
			$add( 'xray', 'fix', 3, 'This page tells search engines not to index it (noindex)' );
		}
		if ( '' === $page['canonical'] ) {
			$add( 'xray', 'warn', 1, 'No canonical tag', 'A self-referencing canonical protects against duplicate URLs.' );
		} elseif ( rtrim( strtolower( $page['canonical'] ), '/' ) !== rtrim( strtolower( strtok( $final, '#' ) ), '/' ) ) {
			$add( 'xray', 'warn', 2, 'Canonical points to a different URL', $page['canonical'] );
		} else {
			$add( 'xray', 'pass', 1, 'Canonical tag points to this page' );
		}
		$add( 'xray', '' !== $page['viewport'] ? 'pass' : 'warn', 1, '' !== $page['viewport'] ? 'Mobile viewport is set' : 'No mobile viewport tag' );
		$add( 'xray', '' !== $page['lang'] ? 'pass' : 'warn', 1, '' !== $page['lang'] ? 'Language is declared (' . $page['lang'] . ')' : 'No language declared on the page' );
		$add( 'xray', $page['schema'] ? 'pass' : 'warn', 1, $page['schema'] ? 'Structured data found: ' . implode( ', ', array_slice( $page['schema'], 0, 4 ) ) : 'No structured data found' );

		/* ---------- Social ---------- */
		$s      = $page['social'];
		$size   = isset( $s['image_size'] ) ? $s['image_size'] : array( 'w' => 0, 'h' => 0 );
		$add( 'social', ! empty( $s['og:title'] ) ? 'pass' : 'warn', 2, ! empty( $s['og:title'] ) ? 'og:title is set' : 'No og:title, platforms fall back to the page title' );
		$add( 'social', ! empty( $s['og:description'] ) ? 'pass' : 'warn', 1, ! empty( $s['og:description'] ) ? 'og:description is set' : 'No og:description' );
		if ( empty( $s['image'] ) ) {
			$add( 'social', 'fix', 3, 'No share image (og:image)', 'Links without an image get far fewer clicks.' );
		} elseif ( $size['w'] && ( $size['w'] < 1200 || $size['h'] < 600 ) ) {
			$add( 'social', 'warn', 2, 'og:image is ' . $size['w'] . '×' . $size['h'] . ', platforms expect 1200×630', 'Small images show as a thumbnail instead of a large card.' );
		} else {
			$add( 'social', 'pass', 3, $size['w'] ? 'Share image is ' . $size['w'] . '×' . $size['h'] : 'Share image is set' );
		}
		$add( 'social', ! empty( $s['twitter:card'] ) ? 'pass' : 'warn', 1, ! empty( $s['twitter:card'] ) ? 'twitter:card is ' . $s['twitter:card'] : 'No twitter:card tag, X may show a small preview' );

		/* ---------- Keywords ---------- */
		$words = $kw['words'];
		if ( $words >= 300 ) {
			$add( 'keywords', 'pass', 2, number_format( $words ) . ' words of main content' );
		} elseif ( $words >= 150 ) {
			$add( 'keywords', 'warn', 2, 'Only ' . $words . ' words of main content', 'Thin pages struggle to rank for competitive terms.' );
		} else {
			$add( 'keywords', 'fix', 2, 'Very thin content at ' . $words . ' words' );
		}

		$places = self::placement( $kw, $page );
		if ( $places ) {
			$top = $places[0];
			if ( $top['title'] || $top['h1'] ) {
				$add( 'keywords', 'pass', 2, 'Top phrase "' . $top['t'] . '" appears in the ' . ( $top['title'] ? 'title' : 'H1' ) );
			} else {
				$add( 'keywords', 'warn', 2, 'Top phrase "' . $top['t'] . '" is missing from the title and H1', 'Placement beats density.' );
			}
			$gaps = array();
			foreach ( $places as $p ) {
				if ( ! $p['h2'] && ! $p['alt'] ) {
					$gaps[] = $p['t'];
				}
			}
			if ( $gaps ) {
				$add( 'keywords', 'warn', 1, '"' . $gaps[0] . '" is in no H2 and no alt text', 'Subheadings and alt text are the quickest placement wins.' );
			}
		}
		if ( ! empty( $kw['ngrams'][1][0] ) && $kw['ngrams'][1][0]['d'] > 4 ) {
			$add( 'keywords', 'warn', 1, '"' . $kw['ngrams'][1][0]['t'] . '" makes up ' . $kw['ngrams'][1][0]['d'] . '% of the words', 'That reads as repetitive to people and search engines.' );
		}

		/* ---------- Score ---------- */
		$sum   = 0;
		$max   = 0;
		$count = array( 'pass' => 0, 'warn' => 0, 'fix' => 0 );
		$tabs  = array();
		$rank  = array( 'pass' => 0, 'warn' => 1, 'fix' => 2 );
		foreach ( $checks as $ch ) {
			$max += $ch['weight'];
			$sum += $ch['weight'] * ( 'pass' === $ch['status'] ? 1 : ( 'warn' === $ch['status'] ? 0.5 : 0 ) );
			$count[ $ch['status'] ]++;
			if ( ! isset( $tabs[ $ch['tab'] ] ) || $rank[ $ch['status'] ] > $rank[ $tabs[ $ch['tab'] ] ] ) {
				$tabs[ $ch['tab'] ] = $ch['status'];
			}
		}
		$score = $max ? (int) round( $sum / $max * 100 ) : 0;

		$fixes = array_values(
			array_filter(
				$checks,
				function ( $ch ) {
					return 'pass' !== $ch['status'];
				}
			)
		);
		usort(
			$fixes,
			function ( $a, $b ) use ( $rank ) {
				return ( $rank[ $b['status'] ] - $rank[ $a['status'] ] ) ?: ( $b['weight'] - $a['weight'] );
			}
		);

		/* ---------- Social previews and platforms ---------- */
		$p_title = ! empty( $s['og:title'] ) ? $s['og:title'] : ( ! empty( $s['twitter:title'] ) ? $s['twitter:title'] : $title );
		$p_desc  = ! empty( $s['og:description'] ) ? $s['og:description'] : ( ! empty( $s['twitter:description'] ) ? $s['twitter:description'] : $desc );
		$has_img = ! empty( $s['image'] );
		$big     = $size['w'] >= 1200 && $size['h'] >= 600;
		$heavy   = ! empty( $size['bytes'] ) && $size['bytes'] > 600 * 1024;
		$plat    = array(
			array( 'Discord', $has_img && $p_title, $has_img ? ( $p_title ? 'Renders with image' : 'Missing a title' ) : 'No image to show' ),
			array( 'WhatsApp', $has_img && ! $heavy, $heavy ? 'Image over 600 KB may not load' : ( $has_img ? 'Renders with image' : 'Text only, no image' ) ),
			array( 'iMessage', $has_img, $has_img ? 'Renders with image' : 'Shows a plain link' ),
			array( 'Pinterest', $has_img, $has_img ? 'Image can be pinned' : 'Nothing to pin' ),
		);
		$platforms = array();
		foreach ( $plat as $p ) {
			$platforms[] = array( 'name' => $p[0], 'ok' => (bool) $p[1], 'note' => $p[2] );
		}

		$tag_rows = array();
		foreach ( array( 'og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:site_name', 'twitter:card', 'twitter:image' ) as $k ) {
			$v  = isset( $s[ $k ] ) ? $s[ $k ] : '';
			$st = '' !== $v ? 'ok' : ( in_array( $k, array( 'og:title', 'og:image' ), true ) ? 'missing' : 'info' );
			if ( 'og:image' === $k && '' !== $v && $size['w'] ) {
				$v .= ' (' . $size['w'] . '×' . $size['h'] . ( ! empty( $size['bytes'] ) ? ', ' . round( $size['bytes'] / 1024 ) . ' KB' : '' ) . ')';
				if ( ! $big ) {
					$st = 'warn';
				}
			}
			if ( 'twitter:image' === $k && '' === $v && ! empty( $s['og:image'] ) ) {
				$v = 'Not set, falls back to og:image';
			}
			$tag_rows[] = array( 'k' => $k, 'v' => '' !== $v ? $v : 'Not set', 's' => $st );
		}

		/* ---------- Redirect extras ---------- */
		$hsts = ! empty( $headers['strict-transport-security'] );
		$hdr  = array(
			array( 'k' => 'Status', 'v' => $status . ( 200 === $status ? ' OK' : '' ) ),
			array( 'k' => 'Content-Type', 'v' => isset( $headers['content-type'] ) ? $headers['content-type'] : 'Not set' ),
			array( 'k' => 'Cache-Control', 'v' => isset( $headers['cache-control'] ) ? self::cut( $headers['cache-control'], 60 ) : 'Not set' ),
			array( 'k' => 'HSTS', 'v' => $hsts ? 'Enabled' : 'Not set' ),
			array( 'k' => 'X-Robots-Tag', 'v' => isset( $headers['x-robots-tag'] ) ? $headers['x-robots-tag'] : 'Not set' ),
			array( 'k' => 'Server', 'v' => isset( $headers['server'] ) ? self::cut( $headers['server'], 40 ) : 'Hidden' ),
		);
		if ( isset( $headers['cf-cache-status'] ) || isset( $headers['x-cache'] ) ) {
			$hdr[] = array( 'k' => 'Cache', 'v' => isset( $headers['cf-cache-status'] ) ? 'Cloudflare ' . $headers['cf-cache-status'] : $headers['x-cache'] );
		}
		if ( $trace['loop'] ) {
			$verdict = 'This URL loops back on itself. Fix the redirect rules so it ends on one page that answers 200.';
		} elseif ( $redirects >= 2 ) {
			$saved   = 0;
			for ( $i = 0; $i < count( $hops ) - 1; $i++ ) {
				$saved += $hops[ $i ]['ms'];
			}
			$verdict = 'Point internal links and backlinks straight at the final URL. That cuts ' . $redirects . ' hops and about ' . $saved . ' ms from every visit, and crawlers stop spending budget on the chain.';
		} elseif ( 1 === $redirects ) {
			$verdict = $upgrade ? 'One redirect from http to https is normal. Make sure your own links use the https address so visitors skip it.' : 'One redirect is fine. Update links you control to the final URL so visitors skip it.';
		} else {
			$verdict = 'Clean. The address loads directly with no redirects in the way.';
		}

		$tabs_out = array();
		foreach ( array( 'redirects', 'xray', 'social', 'keywords' ) as $t ) {
			$tabs_out[ $t ] = isset( $tabs[ $t ] ) ? $tabs[ $t ] : 'pass';
		}
		$tabs_out['cloud'] = $kw['cloud'] ? 'pass' : 'warn';

		$host = (string) wp_parse_url( $final, PHP_URL_HOST );
		$path = trim( (string) wp_parse_url( $final, PHP_URL_PATH ), '/' );

		return array(
			'score'     => $score,
			'counts'    => $count,
			'tabs'      => $tabs_out,
			'checks'    => $checks,
			'fixes'     => array_slice( $fixes, 0, 6 ),
			'redirects' => array(
				'hops'     => array_map(
					function ( $h ) {
						return array(
							'url'    => $h['url'],
							'status' => (int) $h['status'],
							'type'   => $h['type'],
							'ms'     => (int) $h['ms'],
							'error'  => isset( $h['error'] ) ? $h['error'] : '',
						);
					},
					$hops
				),
				'count'    => $redirects,
				'total_ms' => (int) $trace['total_ms'],
				'loop'     => (bool) $trace['loop'],
				'https'    => $https,
				'verdict'  => $verdict,
				'headers'  => $hdr,
			),
			'xray'      => array(
				'title'      => $title,
				'title_len'  => $title_len,
				'title_px'   => $title_px,
				'desc'       => $desc,
				'desc_len'   => $desc_len,
				'canonical'  => $page['canonical'],
				'robots'     => $page['robots'],
				'counts'     => $c,
				'headings'   => array_slice( $page['headings'], 0, 40 ),
				'blocks'     => $page['blocks'],
				'schema'     => $page['schema'],
				'site'       => ! empty( $s['og:site_name'] ) ? $s['og:site_name'] : preg_replace( '/^www\./', '', $host ),
				'crumb'      => 'https://' . $host . ( '' !== $path ? ' › ' . implode( ' › ', array_slice( explode( '/', $path ), 0, 3 ) ) : '' ),
				'favicon'    => $page['favicon'],
			),
			'social'    => array(
				'title'     => $p_title,
				'desc'      => $p_desc,
				'image'     => $s['image'],
				'size'      => $size,
				'big'       => $big,
				'domain'    => strtoupper( preg_replace( '/^www\./', '', $host ) ),
				'card'      => isset( $s['twitter:card'] ) ? $s['twitter:card'] : '',
				'tags'      => $tag_rows,
				'platforms' => $platforms,
			),
			'keywords'  => array(
				'words'     => $kw['words'],
				'unique'    => $kw['unique'],
				'read_min'  => $kw['read_min'],
				'ngrams'    => $kw['ngrams'],
				'placement' => $places,
				'source'    => $page['text_source'],
			),
			'cloud'     => $kw['cloud'],
		);
	}

	private static function placement( $kw, $page ) {
		$cands = array();
		foreach ( array( array( 2, 0 ), array( 3, 0 ), array( 1, 0 ), array( 2, 1 ), array( 1, 1 ) ) as $pick ) {
			if ( ! empty( $kw['ngrams'][ $pick[0] ][ $pick[1] ] ) ) {
				$t = $kw['ngrams'][ $pick[0] ][ $pick[1] ]['t'];
				if ( ! in_array( $t, $cands, true ) ) {
					$cands[] = $t;
				}
			}
			if ( count( $cands ) >= 4 ) {
				break;
			}
		}
		$low = function ( $s ) {
			$s = function_exists( 'mb_strtolower' ) ? mb_strtolower( (string) $s, 'UTF-8' ) : strtolower( (string) $s );
			return ' ' . implode( ' ', self::tokens( $s ) ) . ' ';
		};
		$h1 = '';
		$h2 = '';
		foreach ( $page['headings'] as $h ) {
			if ( 'h1' === $h['tag'] ) {
				$h1 .= ' ' . $h['text'];
			} elseif ( 'h2' === $h['tag'] ) {
				$h2 .= ' | ' . $h['text'];
			}
		}
		$fields = array(
			'title' => $low( $page['title'] ),
			'h1'    => $low( $h1 ),
			'h2'    => $low( $h2 ),
			'alt'   => $low( implode( ' | ', $page['alts'] ) ),
			'meta'  => $low( $page['description'] ),
		);
		$rows = array();
		foreach ( $cands as $t ) {
			$row = array( 't' => $t );
			foreach ( $fields as $k => $hay ) {
				$row[ $k ] = false !== strpos( $hay, ' ' . $t . ' ' );
			}
			$rows[] = $row;
		}
		return $rows;
	}

	private static function heading_skips( $headings ) {
		$skips = 0;
		$prev  = 0;
		foreach ( $headings as $h ) {
			$lvl = (int) substr( $h['tag'], 1 );
			if ( $prev && $lvl > $prev + 1 ) {
				$skips++;
			}
			$prev = $lvl;
		}
		return $skips;
	}

	/** Rough pixel width of a title in Google's 20px Arial. */
	public static function px_width( $s ) {
		$w   = 0.0;
		$len = self::len( $s );
		for ( $i = 0; $i < $len; $i++ ) {
			$ch = function_exists( 'mb_substr' ) ? mb_substr( $s, $i, 1, 'UTF-8' ) : $s[ $i ];
			if ( ' ' === $ch ) {
				$w += 5.6;
			} elseif ( false !== strpos( "il.,:;|!'`Ijt", $ch ) ) {
				$w += 4.6;
			} elseif ( false !== strpos( 'frJ()[]{}-/', $ch ) ) {
				$w += 6.7;
			} elseif ( false !== strpos( 'mwMW', $ch ) ) {
				$w += 15.5;
			} elseif ( preg_match( '/[A-Z]/', $ch ) ) {
				$w += 13.2;
			} elseif ( preg_match( '/[0-9]/', $ch ) ) {
				$w += 11.1;
			} else {
				$w += 10.2;
			}
		}
		return (int) round( $w );
	}

	/* ================================================================== */
	/* Helpers                                                            */
	/* ================================================================== */

	public static function client_redirect( $body, $base ) {
		if ( preg_match( '#<meta[^>]+http-equiv\s*=\s*["\']?refresh["\']?[^>]*content\s*=\s*["\']?\s*(\d+)\s*;\s*url\s*=\s*["\']?([^"\'>\s]+)#i', $body, $m ) ) {
			return array( 'type' => 'meta', 'url' => self::resolve( html_entity_decode( $m[2] ), $base ), 'delay' => (int) $m[1] );
		}
		$text = wp_strip_all_tags( preg_replace( '#<(script|style)[^>]*>.*?</\1>#is', '', substr( $body, 0, 200000 ) ) );
		if ( self::word_count( $text ) < 40 && preg_match( '#(?:window\.|document\.|top\.)?location(?:\.href)?\s*(?:=|\.replace\(|\.assign\()\s*["\']([^"\']+)["\']#i', $body, $m ) ) {
			return array( 'type' => 'js', 'url' => self::resolve( $m[1], $base ), 'delay' => 0 );
		}
		return null;
	}

	public static function resolve( $rel, $base ) {
		$rel = trim( (string) $rel );
		if ( '' === $rel ) {
			return '';
		}
		if ( preg_match( '#^[a-z][a-z0-9+.-]*:#i', $rel ) ) {
			return $rel;
		}
		$b = wp_parse_url( $base );
		if ( ! $b || empty( $b['host'] ) ) {
			return $rel;
		}
		$scheme = isset( $b['scheme'] ) ? $b['scheme'] : 'https';
		$auth   = $b['host'] . ( isset( $b['port'] ) ? ':' . $b['port'] : '' );
		if ( 0 === strpos( $rel, '//' ) ) {
			return $scheme . ':' . $rel;
		}
		if ( '?' === $rel[0] ) {
			return $scheme . '://' . $auth . ( isset( $b['path'] ) ? $b['path'] : '/' ) . $rel;
		}
		if ( '#' === $rel[0] ) {
			return strtok( $base, '#' ) . $rel;
		}
		if ( '/' === $rel[0] ) {
			$path = $rel;
		} else {
			$dir  = isset( $b['path'] ) ? preg_replace( '#/[^/]*$#', '/', $b['path'] ) : '/';
			$path = $dir . $rel;
		}
		$q    = '';
		if ( false !== ( $pos = strpos( $path, '?' ) ) ) {
			$q    = substr( $path, $pos );
			$path = substr( $path, 0, $pos );
		}
		$parts = array();
		foreach ( explode( '/', $path ) as $seg ) {
			if ( '..' === $seg ) {
				array_pop( $parts );
			} elseif ( '.' !== $seg ) {
				$parts[] = $seg;
			}
		}
		$path = implode( '/', $parts );
		if ( '' === $path || '/' !== $path[0] ) {
			$path = '/' . $path;
		}
		return $scheme . '://' . $auth . $path . $q;
	}

	private static function to_utf8( $html ) {
		if ( function_exists( 'mb_check_encoding' ) && ! mb_check_encoding( $html, 'UTF-8' ) ) {
			$cs = 'Windows-1252';
			if ( preg_match( '/<meta[^>]+charset=["\']?([a-z0-9_-]+)/i', $html, $m ) ) {
				$cs = $m[1];
			}
			$conv = @mb_convert_encoding( $html, 'UTF-8', $cs ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
			if ( false !== $conv ) {
				$html = $conv;
			}
		}
		return $html;
	}

	private static function is_hidden( DOMElement $el ) {
		if ( $el->hasAttribute( 'hidden' ) || 'true' === strtolower( $el->getAttribute( 'aria-hidden' ) ) ) {
			return true;
		}
		$style = strtolower( str_replace( ' ', '', $el->getAttribute( 'style' ) ) );
		return $style && ( false !== strpos( $style, 'display:none' ) || false !== strpos( $style, 'visibility:hidden' ) );
	}

	private static function is_hidden_tree( DOMNode $node ) {
		for ( $n = $node; $n && XML_ELEMENT_NODE === $n->nodeType; $n = $n->parentNode ) {
			if ( self::is_hidden( $n ) ) {
				return true;
			}
		}
		return false;
	}

	private static function collect( DOMNode $node, $depth = 0 ) {
		if ( $depth > 200 ) {
			return '';
		}
		if ( XML_TEXT_NODE === $node->nodeType || XML_CDATA_SECTION_NODE === $node->nodeType ) {
			return $node->nodeValue;
		}
		if ( XML_ELEMENT_NODE !== $node->nodeType ) {
			return '';
		}
		$tag = strtolower( $node->nodeName );
		if ( in_array( $tag, self::SKIP, true ) || 'img' === $tag || 'input' === $tag || self::is_hidden( $node ) ) {
			return '';
		}
		$block = in_array( $tag, self::BLOCK, true );
		$s     = $block ? "\n" : '';
		foreach ( $node->childNodes as $child ) {
			$s .= self::collect( $child, $depth + 1 );
		}
		if ( 'td' === $tag || 'th' === $tag || 'a' === $tag ) {
			$s .= ' ';
		}
		return $block ? $s . "\n" : $s;
	}

	private static function lines( $text ) {
		$text = str_replace( array( "\r\n", "\r", "\xC2\xA0" ), array( "\n", "\n", ' ' ), $text );
		$keep = array();
		foreach ( explode( "\n", $text ) as $p ) {
			$p = trim( preg_replace( '/[ \t\x{200B}\x{FEFF}]+/u', ' ', $p ) );
			if ( '' !== $p ) {
				$keep[] = $p;
			}
		}
		return implode( "\n", $keep );
	}

	private static function clean( $s ) {
		$s = html_entity_decode( (string) $s, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		return trim( (string) preg_replace( '/\s+/u', ' ', $s ) );
	}

	private static function cut( $s, $n ) {
		return function_exists( 'mb_substr' ) ? mb_substr( $s, 0, $n ) : substr( $s, 0, $n );
	}

	private static function len( $s ) {
		return function_exists( 'mb_strlen' ) ? mb_strlen( (string) $s, 'UTF-8' ) : strlen( (string) $s );
	}

	private static function word_count( $s ) {
		return (int) preg_match_all( '/[\p{L}\p{N}]+/u', (string) $s );
	}

	private static function first_text( DOMXPath $xp, $q ) {
		$n = $xp->query( $q )->item( 0 );
		return $n ? $n->textContent : '';
	}

	private static function attr( DOMXPath $xp, $q, $a ) {
		$n = $xp->query( $q )->item( 0 );
		return $n instanceof DOMElement ? trim( $n->getAttribute( $a ) ) : '';
	}

	private static function meta( DOMXPath $xp, $name ) {
		return self::attr( $xp, '//meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="' . $name . '"]', 'content' );
	}
}
