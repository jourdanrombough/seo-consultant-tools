<?php
/**
 * Fetches a URL once (following each redirect by hand), then hands the final
 * HTML to the analyzer. One fetch powers every tab of the report.
 *
 * @package SEO_Consultant_Tools
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class OTSCT_Scanner {

	const MAX_HOPS    = 10;
	const HOP_TIMEOUT = 10;
	const MAX_BYTES   = 3145728; // 3 MB of HTML is plenty.
	const UA          = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 SEO-Consultant-Tools/1.0';

	/**
	 * @param string $url Normalized URL.
	 * @return array|WP_Error
	 */
	public static function scan( $url ) {
		$started = microtime( true );
		$trace   = self::trace( $url );
		$last    = end( $trace['hops'] );

		if ( ! $last || 'error' === $last['type'] ) {
			// The plain http:// door is often closed. Try https:// before giving up.
			if ( 0 === stripos( $url, 'http://' ) ) {
				$retry = self::trace( 'https://' . substr( $url, 7 ) );
				$rlast = end( $retry['hops'] );
				if ( $rlast && 'error' !== $rlast['type'] ) {
					$trace = $retry;
					$last  = $rlast;
				}
			}
		}
		if ( ! $last || 'error' === $last['type'] ) {
			$msg = ( $last && ! empty( $last['error'] ) ) ? $last['error'] : 'No response.';
			return new WP_Error( 'otsct_unreachable', 'We could not reach that page. ' . $msg, array( 'status' => 502 ) );
		}

		$body     = isset( $trace['body'] ) ? $trace['body'] : '';
		$final    = $last['url'];
		$status   = (int) $last['status'];
		$headers  = isset( $last['headers'] ) ? $last['headers'] : array();
		$is_html  = '' !== $body && ( empty( $headers['content-type'] ) || false !== stripos( $headers['content-type'], 'html' ) );

		if ( 'blocked' === $last['type'] ) {
			return new WP_Error( 'otsct_blocked', 'That site\'s bot protection (' . $last['wall'] . ') turned our scanner away, so there is nothing to analyze.', array( 'status' => 502 ) );
		}
		if ( ! $is_html ) {
			return new WP_Error( 'otsct_not_html', 'That address answered with ' . ( $status ? 'HTTP ' . $status : 'no content' ) . ' and no web page to analyze.', array( 'status' => 422 ) );
		}

		$page = OTSCT_Analyzer::analyze( $body, $final );

		// Measure the og:image so we can warn about small share images.
		$page['social']['image_size'] = self::image_size( $page['social'] );

		unset( $trace['body'] );
		foreach ( $trace['hops'] as &$h ) {
			unset( $h['raw'] );
		}
		unset( $h );

		$report = OTSCT_Analyzer::build_report( $trace, $page, $headers );
		$report['input']      = $url;
		$report['final_url']  = $final;
		$report['scanned_at'] = gmdate( 'c' );
		$report['scan_ms']    = (int) round( ( microtime( true ) - $started ) * 1000 );
		$report['cached']     = false;
		return $report;
	}

	private static function request( $url ) {
		return wp_safe_remote_get(
			$url,
			array(
				'redirection'         => 0,
				'timeout'             => self::HOP_TIMEOUT,
				'user-agent'          => self::UA,
				'limit_response_size' => self::MAX_BYTES,
				'headers'             => array(
					'Accept'          => 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
					'Accept-Language' => 'en-US,en;q=0.9',
				),
			)
		);
	}

	private static function pick_headers( $headers ) {
		$out = array();
		foreach ( array( 'location', 'server', 'content-type', 'cache-control', 'x-robots-tag', 'strict-transport-security', 'content-encoding', 'x-cache', 'cf-cache-status', 'age', 'link' ) as $h ) {
			if ( isset( $headers[ $h ] ) ) {
				$v         = $headers[ $h ];
				$out[ $h ] = is_array( $v ) ? implode( ', ', $v ) : (string) $v;
			}
		}
		return $out;
	}

	/**
	 * Follow redirects by hand, recording every hop. Keeps the final body.
	 */
	public static function trace( $url ) {
		$hops    = array();
		$seen    = array();
		$current = $url;
		$out     = array(
			'hops'     => array(),
			'loop'     => false,
			'too_many' => false,
			'total_ms' => 0,
			'body'     => '',
			'protocol' => '',
		);

		for ( $i = 0; $i < self::MAX_HOPS; $i++ ) {
			if ( isset( $seen[ $current ] ) ) {
				$out['loop'] = true;
				break;
			}
			$seen[ $current ] = true;

			$t0  = microtime( true );
			$res = self::request( $current );
			$ms  = (int) round( ( microtime( true ) - $t0 ) * 1000 );
			$out['total_ms'] += $ms;

			if ( is_wp_error( $res ) ) {
				$hops[] = array(
					'url'    => $current,
					'status' => 0,
					'type'   => 'error',
					'ms'     => $ms,
					'error'  => $res->get_error_message(),
				);
				break;
			}

			$status  = (int) wp_remote_retrieve_response_code( $res );
			$headers = self::pick_headers( wp_remote_retrieve_headers( $res ) );
			$hop     = array(
				'url'     => $current,
				'status'  => $status,
				'type'    => 'final',
				'ms'      => $ms,
				'headers' => $headers,
				'next'    => '',
			);
			if ( isset( $res['http_response'] ) && is_object( $res['http_response'] ) && method_exists( $res['http_response'], 'get_response_object' ) ) {
				$obj = $res['http_response']->get_response_object();
				if ( isset( $obj->protocol_version ) ) {
					$out['protocol'] = 'HTTP/' . $obj->protocol_version;
				}
			}

			if ( $status >= 300 && $status < 400 && ! empty( $headers['location'] ) ) {
				$hop['type'] = 'http';
				$hop['next'] = OTSCT_Analyzer::resolve( $headers['location'], $current );
				$hops[]      = $hop;
				$current     = $hop['next'];
				if ( ! wp_http_validate_url( $current ) ) {
					$hops[] = array( 'url' => $current, 'status' => 0, 'type' => 'error', 'ms' => 0, 'error' => 'Redirects to an address that is not publicly reachable.' );
					break;
				}
				continue;
			}

			$body = (string) wp_remote_retrieve_body( $res );
			$wall = self::detect_wall( $status, $headers, $body );
			if ( $wall ) {
				$hop['type'] = 'blocked';
				$hop['wall'] = $wall;
				$hops[]      = $hop;
				break;
			}

			// Meta refresh or JavaScript redirects hiding inside a 200.
			if ( $status >= 200 && $status < 300 && '' !== $body ) {
				$client = OTSCT_Analyzer::client_redirect( $body, $current );
				if ( $client && $client['url'] !== $current && wp_http_validate_url( $client['url'] ) ) {
					$hop['type'] = $client['type'];
					$hop['next'] = $client['url'];
					$hops[]      = $hop;
					$current     = $client['url'];
					continue;
				}
			}

			$out['body'] = $body;
			$hops[]      = $hop;
			break;
		}

		if ( count( $hops ) >= self::MAX_HOPS && ! $out['loop'] ) {
			$out['too_many'] = true;
		}
		$out['hops'] = $hops;
		return $out;
	}

	private static function detect_wall( $status, $hdr, $body ) {
		$server = isset( $hdr['server'] ) ? strtolower( $hdr['server'] ) : '';
		if ( in_array( $status, array( 403, 429, 503 ), true ) ) {
			$snip = strtolower( substr( $body, 0, 6000 ) );
			if ( false !== strpos( $server, 'cloudflare' ) && ( false !== strpos( $snip, 'challenge' ) || false !== strpos( $snip, 'cf-' ) ) ) {
				return 'Cloudflare';
			}
			if ( false !== strpos( $server, 'akamai' ) || false !== strpos( $snip, 'akamai' ) ) {
				return 'Akamai';
			}
			if ( false !== strpos( $snip, 'sucuri' ) ) {
				return 'Sucuri';
			}
			if ( false !== strpos( $snip, 'captcha' ) || false !== strpos( $snip, 'are you a robot' ) || false !== strpos( $snip, 'access denied' ) ) {
				return 'a bot check';
			}
		}
		return '';
	}

	/**
	 * Read just enough of the share image to learn its dimensions.
	 */
	private static function image_size( $social ) {
		$out = array( 'w' => 0, 'h' => 0, 'source' => '' );
		if ( ! empty( $social['og:image:width'] ) && ! empty( $social['og:image:height'] ) ) {
			$out['w']      = (int) $social['og:image:width'];
			$out['h']      = (int) $social['og:image:height'];
			$out['source'] = 'tags';
		}
		$img = ! empty( $social['image'] ) ? $social['image'] : '';
		if ( ! $img || ! wp_http_validate_url( $img ) || ! function_exists( 'getimagesizefromstring' ) ) {
			return $out;
		}
		$res = wp_safe_remote_get(
			$img,
			array(
				'timeout'             => 6,
				'redirection'         => 3,
				'user-agent'          => self::UA,
				'limit_response_size' => 262144,
				'headers'             => array( 'Range' => 'bytes=0-262143' ),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $out;
		}
		$data = (string) wp_remote_retrieve_body( $res );
		if ( '' === $data ) {
			return $out;
		}
		$size = @getimagesizefromstring( $data ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
		if ( is_array( $size ) && ! empty( $size[0] ) ) {
			$out['w']      = (int) $size[0];
			$out['h']      = (int) $size[1];
			$out['source'] = 'file';
		}
		$len = wp_remote_retrieve_header( $res, 'content-range' );
		if ( $len && preg_match( '#/(\d+)$#', $len, $m ) ) {
			$out['bytes'] = (int) $m[1];
		} elseif ( wp_remote_retrieve_header( $res, 'content-length' ) ) {
			$out['bytes'] = (int) wp_remote_retrieve_header( $res, 'content-length' );
		}
		return $out;
	}
}
