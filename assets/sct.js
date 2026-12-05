/* SEO Consultant Tools · front end. No dependencies. */
( function () {
	'use strict';

	var ICON = {
		overview: 'M4 15a8 8 0 1 1 16 0M12 15l4-5M7 19h10',
		redirects: 'M4 7h12l-3-3M20 17H8l3 3',
		xray: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h8M8 12h5M8 15h7',
		social: 'M8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7.8 11l8.4-4M7.8 13l8.4 4',
		keywords: 'M5 20V11M10 20V5M15 20v-8M20 20v-5',
		cloud: 'M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 9.5 4.25 4.25 0 0 0 7 18z',
		lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
		scan: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
		download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
		link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
		alert: 'M12 8v5M12 16.5v.5M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
		check: 'M5 12.5l4.5 4.5L19 7.5',
		expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
	};
	var TAB_NAMES = { overview: 'Overview', redirects: 'Redirects', xray: 'Page X-Ray', social: 'Social Previews', keywords: 'Keywords', cloud: 'Word Cloud' };
	var STATUS_WORD = { pass: 'Healthy', warn: 'Review', fix: 'Fix' };

	function esc( s ) {
		return String( s == null ? '' : s ).replace( /[&<>"']/g, function ( c ) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ c ];
		} );
	}
	function svg( name, size, extra ) {
		size = size || 22;
		return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + ( extra || '' ) + '><path d="' + ICON[ name ] + '"/></svg>';
	}
	function fmt( n ) { return Number( n || 0 ).toLocaleString( 'en-US' ); }
	function plural( n, one, many ) { return n + ' ' + ( n === 1 ? one : ( many || one + 's' ) ); }
	function d( i, step, base ) { return 'style="--d:' + ( ( base || 0 ) + i * ( step || 0.06 ) ).toFixed( 2 ) + 's"'; }
	function badge( yes, label ) {
		return yes
			? '<svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="' + esc( label || 'Present' ) + '"><circle cx="12" cy="12" r="11" fill="var(--pass-bg)"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="var(--pass)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
			: '<svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="' + esc( label || 'Missing' ) + '"><circle cx="12" cy="12" r="11" fill="var(--fix-bg)"/><path d="M9 9l6 6M15 9l-6 6" stroke="var(--fix)" stroke-width="2.2" stroke-linecap="round"/></svg>';
	}
	function host( u ) { try { return new URL( u ).host.replace( /^www\./, '' ); } catch ( e ) { return u; } }

	/* ================================================================ */

	function App( el ) {
		this.el = el;
		try { this.cfg = JSON.parse( el.getAttribute( 'data-otsct' ) || '{}' ); } catch ( e ) { this.cfg = {}; }
		this.tabs = [ 'overview' ].concat( this.cfg.tabs && this.cfg.tabs.length ? this.cfg.tabs : [ 'redirects', 'xray', 'social', 'keywords', 'cloud' ] );
		this.tab = 'overview';
		this.n = 2;
		this.report = null;
		this.shell();
		var start = this.cfg.url || new URLSearchParams( window.location.search ).get( 'scan' );
		if ( start ) {
			this.input.value = start;
			this.run( start );
		}
	}

	App.prototype.shell = function () {
		var c = this.cfg;
		var id = 'sct' + Math.random().toString( 36 ).slice( 2, 8 );
		this.el.innerHTML =
			'<div class="sct-wrap">' +
			'<header class="sct-head a-up">' +
				'<div class="sct-head-top"><div class="sct-head-text">' +
					( c.eyebrow ? '<span class="sct-label">' + esc( c.eyebrow ) + '</span>' : '' ) +
					'<h2 class="sct-title">' + esc( c.headline || 'One URL. Five checks. One report.' ) + '</h2>' +
					( c.subhead ? '<p class="sct-sub">' + esc( c.subhead ) + '</p>' : '' ) +
				'</div>' + ( c.brand ? '<span class="sct-badge">' + esc( c.brand ) + '</span>' : '' ) + '</div>' +
				'<form class="sct-form" novalidate>' +
					'<label class="sct-field" for="' + id + '">' + svg( 'lock', 18 ) +
						'<span class="sct-sr">Page URL to scan</span>' +
						'<input class="sct-input" id="' + id + '" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="' + esc( c.placeholder || 'example.com/page' ) + '">' +
					'</label>' +
					'<button class="sct-btn sct-btn--go" type="submit">' + svg( 'scan', 18 ) + '<span>Scan page</span></button>' +
				'</form>' +
				'<div class="sct-progress" hidden></div>' +
			'</header>' +
			'<div class="sct-sr" aria-live="polite"></div>' +
			'<nav class="sct-tabs" role="tablist" aria-label="Report sections" hidden></nav>' +
			'<main class="sct-panel" role="tabpanel"></main>' +
			( c.cta && c.cta.url ? '<aside class="sct-cta" hidden><div class="sct-cta-text"><b>' + esc( c.cta.title ) + '</b><span>' + esc( c.cta.text ) + '</span></div><a class="sct-btn sct-btn--solid" href="' + esc( c.cta.url ) + '">' + esc( c.cta.label || 'Get in touch' ) + '</a></aside>' : '' ) +
			'<footer class="sct-foot" hidden><span class="sct-foot-l"></span>' + ( c.credit ? '<span>Powered by SEO Consultant Tools</span>' : '' ) + '</footer>' +
			'</div>';

		this.input = this.el.querySelector( '.sct-input' );
		this.btn = this.el.querySelector( '.sct-btn--go' );
		this.progress = this.el.querySelector( '.sct-progress' );
		this.nav = this.el.querySelector( '.sct-tabs' );
		this.panel = this.el.querySelector( '.sct-panel' );
		this.live = this.el.querySelector( '[aria-live]' );
		this.cta = this.el.querySelector( '.sct-cta' );
		this.foot = this.el.querySelector( '.sct-foot' );

		var self = this;
		this.el.querySelector( '.sct-form' ).addEventListener( 'submit', function ( e ) {
			e.preventDefault();
			var v = self.input.value.trim();
			if ( ! v ) { self.input.focus(); return; }
			self.run( v );
		} );
		this.el.addEventListener( 'click', function ( e ) {
			var go = e.target.closest( '[data-go]' );
			if ( go && self.el.contains( go ) ) {
				self.show( go.getAttribute( 'data-go' ), true );
				return;
			}
			var pill = e.target.closest( '[data-n]' );
			if ( pill ) {
				self.n = +pill.getAttribute( 'data-n' );
				self.renderKeywordBars();
				return;
			}
			var act = e.target.closest( '[data-act]' );
			if ( act ) {
				self.action( act.getAttribute( 'data-act' ), act );
			}
		} );
		this.nav.addEventListener( 'keydown', function ( e ) {
			if ( 'ArrowRight' !== e.key && 'ArrowLeft' !== e.key ) { return; }
			var i = self.tabs.indexOf( self.tab ) + ( 'ArrowRight' === e.key ? 1 : -1 );
			i = ( i + self.tabs.length ) % self.tabs.length;
			self.show( self.tabs[ i ] );
			var b = self.nav.querySelector( '[data-go="' + self.tabs[ i ] + '"]' );
			if ( b ) { b.focus(); }
		} );

		this.panel.innerHTML = this.introHTML();
	};

	App.prototype.introHTML = function () {
		var items = {
			redirects: [ 'Redirect trail', 'Every hop between a link and the page, with timing and status codes.' ],
			xray: [ 'Page X-ray', 'Headings, images and alt text laid out on the page, plus a Google preview.' ],
			social: [ 'Social previews', 'How the link unfurls on Facebook, LinkedIn, X, Slack and four more.' ],
			keywords: [ 'Keyword density', 'Single words up to four word phrases, and where they are placed.' ],
			cloud: [ 'Word cloud', 'The terms the page leans on hardest, ready to download.' ]
		};
		var html = '<div class="sct-sec"><div><h3 class="sct-h3">What you get from one scan</h3><p class="sct-lede">Enter any public page above. One fetch powers every section of the report.</p></div><div class="sct-intro">';
		this.tabs.slice( 1 ).forEach( function ( t, i ) {
			html += '<div class="sct-intro-card a-up" ' + d( i, 0.07, 0.1 ) + '><span class="sct-ico">' + svg( t ) + '</span><b>' + esc( items[ t ][ 0 ] ) + '</b><span>' + esc( items[ t ][ 1 ] ) + '</span></div>';
		} );
		return html + '</div></div>';
	};

	/* ---------------- scanning ---------------- */

	App.prototype.run = function ( url, refresh ) {
		var self = this;
		if ( this.busy ) { return; }
		this.busy = true;
		this.btn.disabled = true;
		this.btn.innerHTML = '<span class="sct-spin" aria-hidden="true"></span><span>Scanning</span>';
		this.live.textContent = 'Scanning ' + url;

		var steps = [ 'Fetching the page', 'Tracing redirects', 'Reading headings and images', 'Reading social tags', 'Counting keywords' ];
		this.progress.hidden = false;
		this.progress.innerHTML = '<div class="sct-bar is-loading"><i></i></div><div class="sct-steps"></div>';
		var stepsEl = this.progress.querySelector( '.sct-steps' );
		var shown = 0;
		var addStep = function () {
			if ( shown >= steps.length ) { return; }
			stepsEl.insertAdjacentHTML( 'beforeend', '<span class="sct-step a-pop"><span class="sct-dot-wait"></span>' + esc( steps[ shown ] ) + '</span>' );
			shown++;
		};
		addStep();
		var timer = setInterval( addStep, 650 );

		var headers = { 'Content-Type': 'application/json' };
		var send = function ( withNonce ) {
			var h = Object.assign( {}, headers );
			if ( withNonce && self.cfg.nonce ) { h[ 'X-WP-Nonce' ] = self.cfg.nonce; }
			return fetch( self.cfg.endpoint, { method: 'POST', headers: h, credentials: 'same-origin', body: JSON.stringify( { url: url, refresh: !! refresh } ) } )
				.then( function ( r ) {
					return r.json().catch( function () { return {}; } ).then( function ( j ) { return { ok: r.ok, status: r.status, body: j }; } );
				} );
		};

		send( true ).then( function ( res ) {
			// A cached page can carry a stale nonce. Retry once without it.
			if ( 403 === res.status && res.body && 'rest_cookie_invalid_nonce' === res.body.code ) {
				return send( false );
			}
			return res;
		} ).then( function ( res ) {
			clearInterval( timer );
			if ( ! res.ok ) {
				throw new Error( ( res.body && res.body.message ) || 'The scan did not finish. Try again in a moment.' );
			}
			var r = res.body;
			self.report = r;
			while ( shown < steps.length ) { addStep(); }
			var bar = self.progress.querySelector( '.sct-bar' );
			bar.className = 'sct-bar is-done';
			var done = [
				'Fetched in ' + fmt( r.redirects.hops[ r.redirects.hops.length - 1 ].ms ) + ' ms',
				plural( r.redirects.count, 'redirect' ) + ' traced',
				plural( r.xray.counts.h1 + r.xray.counts.h2 + r.xray.counts.h3 + r.xray.counts.h4, 'heading' ) + ' read',
				plural( r.social.tags.filter( function ( t ) { return 'Not set' !== t.v; } ).length, 'social tag' ) + ' found',
				fmt( r.keywords.words ) + ' words counted'
			];
			stepsEl.innerHTML = done.map( function ( t, i ) {
				return '<span class="sct-step a-pop" ' + d( i, 0.12 ) + '><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--pass-dot)"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="' + ( self.el.classList.contains( 'otsct--dark' ) ? '#0a0e17' : '#ffffff' ) + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + esc( t ) + '</span>';
			} ).join( '' ) + '<span class="sct-meta sct-mono">' + ( r.cached ? 'From cache · ' : '' ) + 'Done in ' + ( r.scan_ms / 1000 ).toFixed( 1 ) + ' s · ' + ( r.cached ? '<button type="button" class="sct-btn" data-act="rescan" style="background:none;border:0;color:var(--acc-text);font-weight:700;padding:0">Rescan</button>' : '1 fetch' ) + '</span>';
			self.live.textContent = 'Scan complete. Score ' + r.score + ' out of 100.';
			self.afterReport( url );
		} ).catch( function ( err ) {
			clearInterval( timer );
			self.progress.hidden = true;
			self.panel.innerHTML = '<div class="sct-error a-up">' + svg( 'alert', 24 ) + '<div>' + esc( err.message ) + '</div></div>';
			self.live.textContent = err.message;
		} ).then( function () {
			self.busy = false;
			self.btn.disabled = false;
			self.btn.innerHTML = svg( 'scan', 18 ) + '<span>Scan page</span>';
		} );
	};

	App.prototype.afterReport = function ( url ) {
		this.tab = 'overview';
		this.n = 2;
		this.renderTabs();
		this.show( 'overview' );
		this.nav.hidden = false;
		if ( this.cta ) { this.cta.hidden = false; }
		this.foot.hidden = false;
		this.foot.querySelector( '.sct-foot-l' ).innerHTML = 'Scanned ' + esc( this.report.final_url ) + ' · <button type="button" class="sct-btn" data-act="share" style="background:none;border:0;color:inherit;text-decoration:underline;padding:0;font-size:inherit">Copy link to this report</button>';
		try {
			var u = new URL( window.location.href );
			u.searchParams.set( 'scan', url );
			window.history.replaceState( null, '', u.toString() );
		} catch ( e ) {}
	};

	App.prototype.action = function ( act, el ) {
		var self = this;
		if ( 'rescan' === act ) { this.run( this.input.value.trim(), true ); }
		if ( 'share' === act ) {
			var done = function () { el.textContent = 'Link copied'; setTimeout( function () { el.textContent = 'Copy link to this report'; }, 2000 ); };
			if ( navigator.clipboard ) { navigator.clipboard.writeText( window.location.href ).then( done, done ); } else { done(); }
		}
		if ( 'png' === act || 'svg' === act ) { this.downloadCloud( act ); }
		if ( 'fallback' === act ) { el.parentNode.innerHTML = '<span class="sct-ph">' + esc( self.report.social.domain ) + '</span>'; }
	};

	/* ---------------- tabs ---------------- */

	App.prototype.tabSub = function ( t ) {
		var r = this.report;
		switch ( t ) {
			case 'overview': return [ 'info', 'Score ' + r.score + ' / 100' ];
			case 'redirects': return [ r.tabs.redirects, ( r.redirects.count ? plural( r.redirects.count, 'hop' ) : 'Direct' ) + ' · ' + fmt( r.redirects.total_ms ) + ' ms' ];
			case 'xray': return [ r.tabs.xray, plural( r.xray.counts.h1, 'H1' ) + ' · ' + plural( r.xray.counts.missing_alt, 'alt gap' ) ];
			case 'social':
				var w = r.checks.filter( function ( c ) { return 'social' === c.tab && 'pass' !== c.status; } ).length;
				return [ r.tabs.social, '8 platforms · ' + ( w ? plural( w, 'warning' ) : 'all clear' ) ];
			case 'keywords': return [ r.tabs.keywords, fmt( r.keywords.words ) + ' words' ];
			case 'cloud': return [ r.tabs.cloud, plural( r.cloud.length, 'term' ) ];
		}
		return [ 'info', '' ];
	};

	App.prototype.renderTabs = function () {
		var self = this;
		this.nav.innerHTML = this.tabs.map( function ( t, i ) {
			var sub = self.tabSub( t );
			return '<button type="button" class="sct-tab a-up" role="tab" ' + d( i, 0.05 ) + ' data-go="' + t + '" aria-selected="' + ( t === self.tab ) + '" tabindex="' + ( t === self.tab ? 0 : -1 ) + '">' +
				'<span class="sct-tab-name">' + svg( t ) + esc( TAB_NAMES[ t ] ) + '</span>' +
				'<span class="sct-tab-sub"><span class="sct-dot sct-dot--' + sub[ 0 ] + '"></span>' + esc( sub[ 1 ] ) + '</span></button>';
		} ).join( '' );
	};

	App.prototype.show = function ( t, scroll ) {
		if ( ! this.report || this.tabs.indexOf( t ) < 0 ) { return; }
		this.tab = t;
		var btns = this.nav.querySelectorAll( '.sct-tab' );
		for ( var i = 0; i < btns.length; i++ ) {
			var on = btns[ i ].getAttribute( 'data-go' ) === t;
			btns[ i ].setAttribute( 'aria-selected', on ? 'true' : 'false' );
			btns[ i ].setAttribute( 'tabindex', on ? '0' : '-1' );
		}
		this.panel.innerHTML = this[ 'render_' + t ]();
		if ( 'keywords' === t ) { this.renderKeywordBars(); }
		if ( 'cloud' === t ) { this.layoutCloud(); }
		if ( 'xray' === t ) { this.initXray(); }
		if ( 'xray' !== t && this.xr && this.xr.card.classList.contains( 'is-full' ) ) { document.documentElement.style.overflow = ''; }
		if ( scroll ) {
			var top = this.nav.getBoundingClientRect().top;
			if ( top < 0 || top > window.innerHeight * 0.6 ) { this.nav.scrollIntoView( { behavior: 'smooth', block: 'start' } ); }
		}
	};

	/* ---------------- overview ---------------- */

	App.prototype.render_overview = function () {
		var r = this.report, self = this;
		var off = ( 490 - 490 * r.score / 100 ).toFixed( 1 );
		var note = r.score >= 90 ? 'Strong page. A few small touches left.' : r.score >= 75 ? 'Solid foundation. Clear the fixes below to move up.' : r.score >= 55 ? 'Real room to grow. Start with the red items.' : 'This page needs work before it can compete.';
		var html = '<section class="sct-sec"><div class="sct-row" style="gap:22px">' +
			'<div class="sct-ring-card a-up"><span class="sct-label">Page health</span>' +
			'<div class="sct-ring"><svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="78" fill="none" stroke="var(--ring-track)" stroke-width="14"/><circle cx="90" cy="90" r="78" fill="none" stroke="var(--ring-stroke)" stroke-width="14" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="' + off + '" style="animation:sct-ring 1.6s cubic-bezier(.2,.8,.2,1) .2s both"/></svg>' +
			'<div class="sct-ring-num"><b class="sct-count" data-to="' + r.score + '">' + r.score + '</b><span>out of 100</span></div></div>' +
			'<div class="sct-legend"><span><i class="sct-dot sct-dot--pass"></i>' + r.counts.pass + ' pass</span><span><i class="sct-dot sct-dot--warn"></i>' + r.counts.warn + ' warn</span><span><i class="sct-dot sct-dot--fix"></i>' + r.counts.fix + ' fix</span></div>' +
			'<p class="sct-ring-note">' + esc( note ) + '</p></div>' +
			'<div class="sct-cards">';
		this.tabs.slice( 1 ).forEach( function ( t, i ) {
			var m = self.moduleCard( t );
			html += '<button type="button" class="sct-card a-up" ' + d( i, 0.07, 0.2 ) + ' data-go="' + t + '">' +
				'<span class="sct-card-top"><span class="sct-ico">' + svg( t ) + '</span><span class="sct-chip sct-chip--' + m.status + '">' + esc( m.chip ) + '</span></span>' +
				'<span class="sct-card-name">' + esc( TAB_NAMES[ t ] ) + '</span><span class="sct-card-metric">' + esc( m.metric ) + '</span>' +
				'<span class="sct-card-note">' + esc( m.note ) + '</span><span class="sct-card-go">Open tab &rarr;</span></button>';
		} );
		html += '</div></div><div class="sct-fixes"><h3 class="sct-h3">' + ( r.fixes.length ? 'Fix these first' : 'Nothing urgent' ) + '</h3>';
		if ( ! r.fixes.length ) {
			html += '<div class="sct-allgood a-up">' + svg( 'check', 22 ) + 'Every check passed. This page is in great shape.</div>';
		}
		r.fixes.filter( function ( f ) { return self.tabs.indexOf( f.tab ) > -1; } ).forEach( function ( f, i ) {
			html += '<button type="button" class="sct-fix a-up" ' + d( i, 0.07, 0.45 ) + ' data-go="' + f.tab + '"><span class="sct-chip sct-chip--' + f.status + ' sct-fix-sev">' + ( 'fix' === f.status ? 'Fix' : 'Warn' ) + '</span>' +
				'<span class="sct-fix-text">' + esc( f.label ) + ( f.detail ? '<small>' + esc( f.detail ) + '</small>' : '' ) + '</span><span class="sct-fix-where">' + esc( TAB_NAMES[ f.tab ] ) + ' &rarr;</span></button>';
		} );
		return html + '</div></section>';
	};

	App.prototype.moduleCard = function ( t ) {
		var r = this.report, st = r.tabs[ t ], x = r.xray.counts;
		var o = { status: st, chip: STATUS_WORD[ st ] };
		if ( 'redirects' === t ) {
			o.metric = r.redirects.count ? plural( r.redirects.count, 'hop' ) : 'Direct';
			o.note = 'Ends on ' + r.redirects.hops[ r.redirects.hops.length - 1 ].status + ' in ' + fmt( r.redirects.total_ms ) + ' ms';
		} else if ( 'xray' === t ) {
			o.metric = plural( x.h2, 'H2' );
			o.note = plural( x.h1, 'H1' ) + ', ' + ( x.missing_alt ? x.missing_alt + ' of ' + x.images + ' images missing alt' : 'every image has alt text' );
		} else if ( 'social' === t ) {
			var ok = 4 + r.social.platforms.filter( function ( p ) { return p.ok; } ).length - ( r.social.image ? 0 : 4 );
			o.metric = Math.max( 0, ok ) + ' / 8';
			o.note = r.social.image ? ( r.social.size.w ? 'Share image ' + r.social.size.w + '×' + r.social.size.h : 'Share image is set' ) : 'No share image found';
		} else if ( 'keywords' === t ) {
			o.metric = fmt( r.keywords.unique );
			var top = r.keywords.ngrams[ 2 ][ 0 ] || r.keywords.ngrams[ 1 ][ 0 ];
			o.note = 'Unique words' + ( top ? ', led by "' + top.t + '"' : '' );
		} else {
			o.metric = String( r.cloud.length );
			o.note = 'Top terms, ready to download';
			o.status = 'info';
			o.chip = 'Ready';
		}
		return o;
	};

	/* ---------------- redirects ---------------- */

	App.prototype.render_redirects = function () {
		var rd = this.report.redirects;
		var hops = rd.hops, last = hops.length - 1;
		var html = '<section class="sct-row"><div class="sct-col-main" style="gap:0"><h2 class="sct-h2">Redirect trail</h2><p class="sct-lede" style="margin-bottom:22px">Every hop between the link people click and the page that loads.</p>';
		hops.forEach( function ( h, i ) {
			if ( i > 0 ) {
				var prev = hops[ i - 1 ];
				var why = 'Redirect';
				if ( 'meta' === prev.type ) { why = 'Meta refresh'; } else if ( 'js' === prev.type ) { why = 'JavaScript redirect'; } else if ( /^http:/.test( prev.url ) && /^https:/.test( h.url ) ) { why = 'HTTP to HTTPS'; } else if ( prev.url.replace( /\/$/, '' ) === h.url.replace( /\/$/, '' ) ) { why = 'Trailing slash'; } else if ( host( prev.url ) !== host( h.url ) ) { why = 'Different host'; } else if ( prev.url.replace( '://www.', '://' ) === h.url.replace( '://www.', '://' ) ) { why = 'www change'; }
				html += '<div class="sct-link"><svg width="4" height="48" viewBox="0 0 4 48" aria-hidden="true"><line x1="2" y1="0" x2="2" y2="48" stroke-width="3" stroke-dasharray="6 4"/></svg><span class="sct-mono">' + esc( why ) + '</span></div>';
			}
			var err = 'error' === h.type;
			var fin = i === last && ! err;
			var codeCls = err ? 'fix' : ( h.status >= 200 && h.status < 300 && fin ? 'pass' : ( h.status >= 400 ? 'fix' : 'warn' ) );
			var label = err ? 'Error' : ( 'meta' === h.type ? 'Meta' : ( 'js' === h.type ? 'JS' : h.status ) );
			var note = err ? h.error : ( fin ? 'Final destination · ' + fmt( h.ms ) + ' ms' : ( 'meta' === h.type ? 'Meta refresh' : 'js' === h.type ? 'JavaScript redirect' : ( 301 === h.status || 308 === h.status ? 'Moved permanently' : 'Temporary redirect' ) ) + ' · ' + fmt( h.ms ) + ' ms' );
			html += '<div class="sct-hop a-up' + ( fin ? ' sct-hop--final' : '' ) + ( err ? ' sct-hop--err' : '' ) + '" ' + d( i, 0.3, 0.1 ) + '><span class="sct-hop-n">' + ( i + 1 ) + '</span>' +
				'<span class="sct-hop-body"><span class="sct-hop-url sct-mono">' + esc( h.url ) + '</span><span class="sct-hop-note">' + esc( note ) + '</span></span>' +
				'<span class="sct-code sct-mono sct-chip--' + codeCls + '">' + esc( label ) + '</span></div>';
		} );
		html += '</div><div class="sct-col-side"><div class="sct-box"><span class="sct-label">Timing</span>';
		var total = Math.max( 1, hops.reduce( function ( a, h ) { return a + h.ms; }, 0 ) ), left = 0;
		hops.forEach( function ( h, i ) {
			var w = Math.max( 2, h.ms / total * 100 );
			var col = i === last ? 'var(--pass-dot)' : 'var(--warn-dot)';
			html += '<div class="sct-wf"><span class="sct-wf-top"><span>' + ( i === last ? 'Final page response' : 'Hop ' + ( i + 1 ) ) + '</span><b class="sct-mono">' + fmt( h.ms ) + ' ms</b></span>' +
				'<div class="sct-wf-track"><i class="a-grow" style="left:' + left.toFixed( 1 ) + '%;width:' + w.toFixed( 1 ) + '%;background:' + col + ';--d:' + ( 0.3 + i * 0.35 ).toFixed( 2 ) + 's"></i></div></div>';
			left += h.ms / total * 100;
		} );
		html += '<span class="sct-axis sct-mono"><span>0 ms</span><span>Total ' + fmt( total ) + ' ms</span></span></div>' +
			'<div class="sct-box sct-box--tint"><span class="sct-label">Verdict</span><p style="font-size:15px;line-height:1.55;color:var(--ink)">' + esc( rd.verdict ) + '</p></div>' +
			'<div class="sct-box" style="gap:0;padding-top:6px;padding-bottom:6px">';
		rd.headers.forEach( function ( h ) {
			html += '<div class="sct-kv"><span>' + esc( h.k ) + '</span><span class="sct-mono">' + esc( h.v ) + '</span></div>';
		} );
		return html + '</div></div></section>';
	};

	/* ---------------- x-ray ---------------- */

	var XR = {
		colors: { 1: '#ff2d55', 2: '#ff8a00', 3: '#f5c400', 4: '#18b26b', 5: '#1e88ff', 6: '#9b51e0' },
		ink: { 1: '#fff', 2: '#fff', 3: '#1d1600', 4: '#fff', 5: '#fff', 6: '#fff' },
		views: { d: 1280, m: 390 }
	};

	App.prototype.render_xray = function () {
		var x = this.report.xray, c = x.counts;
		var chips = [ 1, 2, 3, 4, 5, 6 ].map( function ( l ) {
			var n = c[ 'h' + l ] || 0;
			return '<button type="button" class="sct-btn sct-xr-chip is-on" data-xl="' + l + '" aria-pressed="true" style="--c:' + XR.colors[ l ] + ';--k:' + XR.ink[ l ] + '"' + ( n ? '' : ' disabled' ) + '><b>H' + l + '</b><i>' + n + '</i></button>';
		} ).join( '' );
		var html = '<section class="sct-sec">' +
			'<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px"><div><h2 class="sct-h2">Page X-ray</h2><p class="sct-lede">The real page, with every heading boxed and labelled where it sits on screen.</p></div></div>' +
			'<div class="sct-xr" data-xray>' +
				'<div class="sct-xr-bar">' +
					'<div class="sct-seg" role="group" aria-label="Device"><button type="button" class="sct-btn is-on" data-xv="d" aria-pressed="true">Desktop</button><button type="button" class="sct-btn" data-xv="m" aria-pressed="false">Mobile</button></div>' +
					'<div class="sct-xr-chips" role="group" aria-label="Heading levels">' + chips +
					'<button type="button" class="sct-btn sct-xr-chip" data-xi aria-pressed="false" style="--c:#e5484d;--k:#fff"><b>IMG</b><i>alt</i></button></div>' +
					'<button type="button" class="sct-btn sct-xr-full" data-xfull>' + svg( 'expand', 16 ) + '<span>Full screen</span></button>' +
				'</div>' +
				'<div class="sct-xr-sum" data-xsum><span class="sct-spin sct-spin--dark"></span>Rendering the page…</div>' +
				'<div class="sct-xr-grid">' +
					'<div class="sct-xr-view" data-xview><div class="sct-xr-load"><span class="sct-spin sct-spin--dark sct-spin--lg"></span><b>Loading the X-ray</b><small>Fetching the raw HTML and painting it with JavaScript off</small></div></div>' +
					'<ol class="sct-xr-list" data-xlist></ol>' +
				'</div>' +
				'<p class="sct-hop-note">Rendered from the raw HTML with JavaScript switched off, which is what Google reads on its first pass. Anything that only appears after scripts run is missing here, and that is worth knowing too.</p>' +
			'</div>';

		// Stats, Google preview and head tags under the X-ray.
		var bad = function ( v ) { return v ? 'var(--fix-bg);color:var(--fix)' : 'var(--pass-bg);color:var(--pass)'; };
		var stats = [
			[ c.h1, 'H1', 1 !== c.h1 ? 'var(--warn-bg);color:var(--warn)' : 'var(--acc-tint);color:var(--acc-text)' ],
			[ c.h2, 'H2', c.h2 ? 'var(--pass-bg);color:var(--pass)' : 'var(--warn-bg);color:var(--warn)' ],
			[ c.h3, 'H3', 'var(--pass-bg);color:var(--pass)' ],
			[ c.images, 'Images', 'var(--acc-tint);color:var(--acc-text)' ],
			[ c.missing_alt, 'Missing alt', bad( c.missing_alt ) ],
			[ c.links_internal, 'Internal links', 'var(--acc-tint);color:var(--acc-text)' ]
		];
		html += '<div class="sct-row"><div class="sct-col-side" style="flex:1 1 320px">';
		html += '<div class="sct-stats">' + stats.map( function ( s, i ) {
			var parts = s[ 2 ].split( ';' );
			return '<div class="sct-stat a-pop" style="--d:' + ( 0.1 + i * 0.07 ).toFixed( 2 ) + 's;background:' + parts[ 0 ] + '"><b style="' + parts[ 1 ] + '">' + fmt( s[ 0 ] ) + '</b><span>' + s[ 1 ] + '</span></div>';
		} ).join( '' ) + '</div>';
		var kv = [
			[ 'Canonical', x.canonical || 'Not set' ],
			[ 'Robots', x.robots || 'index, follow (default)' ],
			[ 'Structured data', x.schema.length ? x.schema.slice( 0, 5 ).join( ', ' ) : 'None found' ]
		];
		html += '<div class="sct-box" style="gap:0;padding-top:6px;padding-bottom:6px">' + kv.map( function ( k ) {
			return '<div class="sct-kv"><span>' + k[ 0 ] + '</span><span class="sct-mono" style="font-size:12.5px">' + esc( k[ 1 ] ) + '</span></div>';
		} ).join( '' ) + '</div></div>';

		var tw = Math.min( 100, x.title_px / 580 * 100 ), tOk = x.title_px <= 580 && x.title_len >= 25;
		var dw = Math.min( 100, x.desc_len / 160 * 100 ), dOk = x.desc_len >= 70 && x.desc_len <= 160;
		var desc = x.desc || 'No meta description. Google will pick a snippet from the page text.';
		html += '<div class="sct-col-main" style="flex:1 1 420px"><div class="sct-box"><span class="sct-label">Google preview</span><div class="sct-serp">' +
			'<span class="sct-serp-site"><span class="sct-fav">' + ( x.favicon ? '<img src="' + esc( x.favicon ) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : '' ) + '</span><span><span class="sct-serp-name">' + esc( x.site ) + '</span><span class="sct-serp-url">' + esc( x.crumb ) + '</span></span></span>' +
			'<span class="sct-serp-title">' + esc( x.title || 'Untitled page' ) + '</span>' +
			'<span class="sct-serp-desc">' + esc( desc.length > 158 ? desc.slice( 0, 155 ).replace( /\s+\S*$/, '' ) + '...' : desc ) + '</span></div>' +
			'<div class="sct-meter"><span class="sct-meter-top"><span>Title width</span><b class="sct-mono" style="color:var(--' + ( tOk ? 'pass' : 'warn' ) + ')">' + x.title_px + ' / 580 px</b></span><div class="sct-meter-track"><i class="a-grow" style="width:' + tw.toFixed( 0 ) + '%;background:var(--' + ( tOk ? 'pass' : 'warn' ) + '-dot);--d:.3s"></i></div></div>' +
			'<div class="sct-meter"><span class="sct-meter-top"><span>Description</span><b class="sct-mono" style="color:var(--' + ( dOk ? 'pass' : 'warn' ) + ')">' + x.desc_len + ' chars' + ( x.desc_len > 160 ? ' · trims near 155' : '' ) + '</b></span><div class="sct-meter-track"><i class="a-grow" style="width:' + dw.toFixed( 0 ) + '%;background:var(--' + ( dOk ? 'pass' : 'warn' ) + '-dot);--d:.4s"></i></div></div>' +
			'</div></div></div>';
		return html + '</section>';
	};

	function xrayDoc( html, pageUrl ) {
		var doc = new DOMParser().parseFromString( html, 'text/html' );
		var base = pageUrl;
		var b0 = doc.querySelector( 'base[href]' );
		if ( b0 ) { try { base = new URL( b0.getAttribute( 'href' ), pageUrl ).href; } catch ( e ) {} }
		function kill( sel ) { doc.querySelectorAll( sel ).forEach( function ( el ) { el.remove(); } ); }
		kill( 'base, script, meta[http-equiv], link[rel~="prefetch"], link[rel~="modulepreload"], link[rel~="manifest"], link[rel~="serviceworker"]' );
		doc.querySelectorAll( 'link[rel~="preload"]' ).forEach( function ( l ) {
			if ( ( l.getAttribute( 'as' ) || '' ).toLowerCase() === 'style' ) { l.setAttribute( 'rel', 'stylesheet' ); } else { l.remove(); }
		} );
		doc.querySelectorAll( 'link[rel~="stylesheet"][media="print"][onload], link[rel~="stylesheet"][media="none"]' ).forEach( function ( l ) { l.setAttribute( 'media', 'all' ); } );
		doc.querySelectorAll( '*' ).forEach( function ( el ) {
			for ( var i = el.attributes.length - 1; i >= 0; i-- ) { if ( /^on/i.test( el.attributes[ i ].name ) ) { el.removeAttribute( el.attributes[ i ].name ); } }
		} );
		doc.querySelectorAll( 'a[href^="javascript:" i]' ).forEach( function ( a ) { a.setAttribute( 'href', '#' ); } );
		var srcAttrs = [ 'data-lazy-src', 'data-src', 'data-original', 'data-ll-src', 'data-orig-src', 'data-lazy' ];
		var setAttrs = [ 'data-lazy-srcset', 'data-srcset', 'data-ll-srcset' ];
		doc.querySelectorAll( 'img, source, video' ).forEach( function ( el ) {
			srcAttrs.forEach( function ( a ) {
				var v = el.getAttribute( a );
				if ( v && ! /^data:/i.test( v ) ) { el.setAttribute( el.tagName === 'SOURCE' ? 'srcset' : ( el.tagName === 'VIDEO' ? 'poster' : 'src' ), v ); }
			} );
			setAttrs.forEach( function ( a ) { var v = el.getAttribute( a ); if ( v ) { el.setAttribute( 'srcset', v ); } } );
			if ( el.getAttribute( 'data-sizes' ) === 'auto' || el.getAttribute( 'sizes' ) === 'auto' ) { el.setAttribute( 'sizes', '100vw' ); }
			el.removeAttribute( 'loading' );
		} );
		doc.querySelectorAll( '[data-bg], [data-background-image], [data-lazy-background]' ).forEach( function ( el ) {
			var v = el.getAttribute( 'data-bg' ) || el.getAttribute( 'data-background-image' ) || el.getAttribute( 'data-lazy-background' );
			if ( v && ! /url\(/i.test( v ) ) { v = 'url("' + v.replace( /"/g, '' ) + '")'; }
			if ( v ) { el.style.backgroundImage = v; }
		} );
		doc.querySelectorAll( 'iframe, frame, object, embed' ).forEach( function ( f ) {
			f.removeAttribute( 'srcdoc' );
			if ( f.tagName === 'IFRAME' || f.tagName === 'FRAME' ) { f.setAttribute( 'src', 'about:blank' ); } else { f.removeAttribute( 'data' ); }
			f.style.background = '#e7edf3';
		} );
		// Themes that hold a loading screen until their scripts say the page is ready.
		[ 'content-loaded', 'loaded', 'is-loaded', 'page-loaded', 'wf-active' ].forEach( function ( c ) { doc.documentElement.classList.add( c ); } );
		if ( doc.body ) { [ 'loaded', 'is-loaded', 'page-loaded' ].forEach( function ( c ) { doc.body.classList.add( c ); } ); }
		if ( ! doc.head ) { doc.documentElement.insertBefore( doc.createElement( 'head' ), doc.body ); }
		var bt = doc.createElement( 'base' );
		bt.setAttribute( 'href', base );
		doc.head.insertBefore( bt, doc.head.firstChild );
		var st = doc.createElement( 'style' );
		st.textContent =
			'html{overflow-y:auto!important;scroll-behavior:auto!important}' +
			'*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' +
			'[data-aos],.wow,.reveal,.fade-in,.animate__animated,.elementor-invisible,.et_pb_animation_top,.et-waypoint,.sal-animate,[data-sal],.js-reveal,.dslc-in-viewport-check,.dslc-in-viewport,[class*="in-viewport"],.fl-animation,.vc_hidden-on-load,.lazyload-bg,.has-animation,.animated,.wp-block-cover__image-background{opacity:1!important;visibility:visible!important;transform:none!important}' +
			'img.lazyload,img.lazyloading,img[data-src],img[data-lazy-src],img.rocket-lazyload,img.lazy{opacity:1!important;visibility:visible!important}' +
			'#preloader,#loader,.preloader,.page-loader,.loader-wrap,#page-preloader,.site-preloader,#loading-screen,.pace,.page-loading,#page-loader,.loader-overlay,.preloader-wrap,#qode-page-loading-effect,.loftloader-wrapper{display:none!important}' +
			'.global-wrapper:before,.global-wrapper:after{display:none!important;opacity:0!important}' +
			'a,button,input,select,textarea,label,summary,[role="button"]{pointer-events:none!important}';
		doc.head.appendChild( st );
		return ( doc.doctype ? '<!DOCTYPE html>' : '' ) + doc.documentElement.outerHTML;
	}

	App.prototype.initXray = function () {
		var self = this, card = this.panel.querySelector( '[data-xray]' );
		if ( ! card ) { return; }
		var view = card.querySelector( '[data-xview]' ), list = card.querySelector( '[data-xlist]' ), sum = card.querySelector( '[data-xsum]' );
		var st = this.xr = { v: 'd', levels: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, img: false, k: 1, items: [], imgs: [], ifr: null, scaler: null, timers: [], card: card };
		var url = this.report.final_url;

		function fail( msg ) {
			sum.style.display = 'none';
			view.innerHTML = '<div class="sct-xr-load is-err"><b>X-ray unavailable</b><small>' + esc( msg ) + '</small></div>';
		}
		function build( src ) {
			if ( ! document.body.contains( card ) ) { return; }
			view.innerHTML = '<div class="sct-xr-scale"><iframe title="X-ray of ' + esc( host( url ) ) + '" sandbox="allow-same-origin" referrerpolicy="no-referrer" tabindex="-1"></iframe></div>';
			st.scaler = view.firstChild;
			st.ifr = st.scaler.firstChild;
			self.xrFit();
			st.ifr.addEventListener( 'load', function () { self.xrSchedule(); } );
			st.ifr.srcdoc = src;
			if ( 'ResizeObserver' in window ) { new ResizeObserver( function () { self.xrFit(); } ).observe( view ); }
		}
		if ( this.xrCache && this.xrCache.url === url ) {
			build( this.xrCache.doc );
		} else {
			var h = { 'Content-Type': 'application/json' };
			fetch( this.cfg.xray, { method: 'POST', headers: h, credentials: 'same-origin', body: JSON.stringify( { url: url } ) } )
				.then( function ( r ) { return r.json().catch( function () { return {}; } ).then( function ( j ) { return { ok: r.ok, j: j }; } ); } )
				.then( function ( o ) {
					if ( ! o.ok || ! o.j || 'string' !== typeof o.j.html ) { throw new Error( ( o.j && o.j.message ) || 'The page could not be loaded.' ); }
					var doc = xrayDoc( o.j.html, o.j.final_url || url );
					self.xrCache = { url: url, doc: doc };
					build( doc );
				} )
				.catch( function ( e ) { fail( e.message || 'The page could not be loaded.' ); } );
		}

		card.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( 'button' );
			if ( ! b || ! card.contains( b ) ) { return; }
			if ( b.hasAttribute( 'data-xv' ) ) {
				st.v = b.getAttribute( 'data-xv' );
				card.querySelectorAll( '[data-xv]' ).forEach( function ( x ) { var on = x === b; x.classList.toggle( 'is-on', on ); x.setAttribute( 'aria-pressed', on ); } );
				self.xrFit();
				self.xrSchedule();
			} else if ( b.hasAttribute( 'data-xl' ) ) {
				var l = +b.getAttribute( 'data-xl' );
				st.levels[ l ] = st.levels[ l ] ? 0 : 1;
				b.classList.toggle( 'is-on', !! st.levels[ l ] );
				b.setAttribute( 'aria-pressed', !! st.levels[ l ] );
				self.xrDraw();
			} else if ( b.hasAttribute( 'data-xi' ) ) {
				st.img = ! st.img;
				b.classList.toggle( 'is-on', st.img );
				b.setAttribute( 'aria-pressed', st.img );
				self.xrDraw();
			} else if ( b.hasAttribute( 'data-xfull' ) ) {
				var full = ! card.classList.contains( 'is-full' );
				card.classList.toggle( 'is-full', full );
				b.querySelector( 'span' ).textContent = full ? 'Exit full screen' : 'Full screen';
				document.documentElement.style.overflow = full ? 'hidden' : '';
				setTimeout( function () { self.xrFit(); }, 30 );
			} else if ( b.hasAttribute( 'data-xj' ) ) {
				var it = st.items[ +b.getAttribute( 'data-xj' ) ];
				if ( it && it.vis && st.ifr ) {
					var w = st.ifr.contentWindow;
					try { w.scrollTo( 0, Math.max( 0, it.y - 80 / st.k ) ); } catch ( err ) {}
					if ( it.box ) {
						it.box.style.background = XR.colors[ it.lvl ] + '55';
						setTimeout( function () { it.box.style.background = XR.colors[ it.lvl ] + '1f'; }, 900 );
					}
				}
			}
		} );
		if ( ! this._escBound ) {
			this._escBound = true;
			document.addEventListener( 'keydown', function ( e ) {
				var c2 = self.xr && self.xr.card;
				if ( 'Escape' === e.key && c2 && c2.classList.contains( 'is-full' ) ) { c2.querySelector( '[data-xfull]' ).click(); }
			} );
		}
	};

	App.prototype.xrFit = function () {
		var st = this.xr;
		if ( ! st || ! st.ifr ) { return; }
		var card = st.card, view = card.querySelector( '[data-xview]' );
		var full = card.classList.contains( 'is-full' );
		var w = XR.views[ st.v ];
		var avail = view.clientWidth || 600;
		var visH = full ? Math.max( 320, card.clientHeight - card.querySelector( '.sct-xr-bar' ).offsetHeight - card.querySelector( '[data-xsum]' ).offsetHeight - 60 ) : Math.max( 440, Math.min( 760, Math.round( window.innerHeight * 0.7 ) ) );
		var k = 'd' === st.v ? avail / w : Math.min( 1, avail / w );
		var h = Math.round( visH / k );
		st.k = k;
		st.ifr.style.width = w + 'px';
		st.ifr.style.height = h + 'px';
		st.scaler.style.width = w + 'px';
		st.scaler.style.height = h + 'px';
		st.scaler.style.transform = 'scale(' + k + ')';
		st.scaler.style.left = 'd' === st.v ? '0' : Math.max( 0, Math.round( ( avail - w * k ) / 2 ) ) + 'px';
		view.style.height = Math.round( h * k ) + 'px';
		view.classList.toggle( 'is-m', 'm' === st.v );
		if ( st.items.length ) { this.xrDraw(); }
	};

	App.prototype.xrSchedule = function () {
		var self = this, st = this.xr;
		st.timers.forEach( clearTimeout );
		this.xrDraw();
		st.timers = [ 350, 1200, 2600, 5000 ].map( function ( t ) { return setTimeout( function () { self.xrDraw(); }, t ); } );
	};

	function xrSeen( el, d ) {
		var rc = el.getBoundingClientRect();
		var cs = d.defaultView.getComputedStyle( el );
		if ( rc.width < 2 || rc.height < 2 ) {
			var why = 'zero size';
			if ( ! el.getClientRects().length ) { why = 'display: none'; } else if ( ! ( el.textContent || '' ).trim() ) { why = 'empty'; } else if ( 'absolute' === cs.position || 'fixed' === cs.position ) { why = 'screen reader only'; }
			return { rc: rc, vis: false, why: why };
		}
		var W = d.documentElement.clientWidth;
		if ( rc.right < 0 || rc.left > W || rc.bottom + ( d.defaultView.scrollY || 0 ) < 0 ) { return { rc: rc, vis: false, why: 'off screen' }; }
		if ( el.checkVisibility && ! el.checkVisibility( { opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true } ) ) { return { rc: rc, vis: false, why: 'hidden by CSS' }; }
		if ( 'hidden' === cs.visibility || '0' === cs.opacity ) { return { rc: rc, vis: false, why: 'hidden by CSS' }; }
		var clip = cs.clip && 'auto' !== cs.clip && /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test( cs.clip );
		if ( clip || ( cs.clipPath && /inset\(50%\)/.test( cs.clipPath ) ) ) { return { rc: rc, vis: false, why: 'screen reader only' }; }
		return { rc: rc, vis: true };
	}

	function xrBox( d, layer, rc, sx, sy, color, ink, label, sub, dashed, k, textRc ) {
		var pad = 4;
		var lp = Math.max( 11, Math.round( 12.5 / k ) );
		var bw = Math.max( 2, Math.round( 3 / Math.max( k, 0.5 ) ) );
		var R = { l: rc.left + sx - pad, t: rc.top + sy - pad, w: rc.width + pad * 2, h: rc.height + pad * 2 };
		var rad = Math.round( 4 / k );
		var b = d.createElement( 'div' );
		b.setAttribute( 'style', 'position:absolute;box-sizing:border-box;margin:0;padding:0;pointer-events:none;display:block;' +
			'left:' + R.l + 'px;top:' + R.t + 'px;width:' + R.w + 'px;height:' + R.h + 'px;' +
			'border:' + bw + 'px ' + ( dashed ? 'dashed' : 'solid' ) + ' ' + color + ';border-radius:' + rad + 'px;background:' + color + '1f;' +
			'box-shadow:0 0 0 ' + Math.max( 1, Math.round( 1 / k ) ) + 'px rgba(255,255,255,.85),0 ' + Math.round( 6 / k ) + 'px ' + Math.round( 18 / k ) + 'px rgba(0,0,0,.28);transition:background .3s' );
		var t = d.createElement( 'div' );
		t.setAttribute( 'style', 'position:absolute;left:' + ( -bw ) + 'px;top:' + ( -bw ) + 'px;margin:0;display:flex;align-items:center;gap:' + Math.round( lp * 0.45 ) + 'px;white-space:nowrap;max-width:' + Math.max( R.w + bw * 2, lp * 10 ) + 'px;overflow:hidden;box-sizing:border-box;' +
			'padding:' + Math.round( lp * 0.32 ) + 'px ' + Math.round( lp * 0.55 ) + 'px;border-radius:' + rad + 'px;' +
			'background:' + color + ';color:' + ink + ';font:800 ' + lp + 'px/1.05 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.02em;text-transform:none;text-align:left;box-shadow:0 ' + Math.round( 2 / k ) + 'px ' + Math.round( 6 / k ) + 'px rgba(0,0,0,.25)' );
		t.textContent = label;
		if ( sub ) {
			var s = d.createElement( 'span' );
			s.setAttribute( 'style', 'font:600 ' + Math.round( lp * 0.82 ) + 'px/1.05 ui-sans-serif,system-ui,-apple-system,Segoe UI,Arial,sans-serif;opacity:.9;overflow:hidden;text-overflow:ellipsis' );
			s.textContent = sub;
			t.appendChild( s );
		}
		b.appendChild( t );
		layer.appendChild( b );
		return { b: b, t: t, R: R, bw: bw, rad: rad, textR: textRc ? { l: textRc.left + sx, r: textRc.right + sx } : null };
	}

	// Each tag goes where it covers the least: above the box, else inside on the empty right, else top left.
	function xrLabels( boxes ) {
		function hit( a, c ) { return a.x < c.l + c.w && a.x + a.w > c.l && a.y < c.t + c.h && a.y + a.h > c.t; }
		var placed = [];
		boxes.forEach( function ( o ) {
			var lw = o.t.offsetWidth, lh = o.t.offsetHeight, R = o.R, bw = o.bw, rad = o.rad;
			var above = { x: R.l, y: R.t - lh + 1, w: lw, h: lh };
			var right = { x: R.l + R.w - lw, y: R.t, w: lw, h: lh };
			function free( c, skipBoxes ) {
				if ( c.y < 0 ) { return false; }
				for ( var i = 0; i < placed.length; i++ ) { if ( hit( c, { l: placed[ i ].x, t: placed[ i ].y, w: placed[ i ].w, h: placed[ i ].h } ) ) { return false; } }
				if ( ! skipBoxes ) { for ( var j = 0; j < boxes.length; j++ ) { if ( boxes[ j ] !== o && hit( c, { l: boxes[ j ].R.l + 2, t: boxes[ j ].R.t + 2, w: boxes[ j ].R.w - 4, h: boxes[ j ].R.h - 4 } ) ) { return false; } } }
				return true;
			}
			var ts = o.t.style;
			if ( true !== o.inside && free( above ) ) {
				ts.top = 'auto'; ts.bottom = '100%'; ts.left = ( -bw ) + 'px'; ts.right = 'auto';
				ts.borderRadius = rad + 'px ' + rad + 'px 0 0';
				placed.push( above );
			} else if ( true !== o.inside && o.textR && o.textR.r + 10 < right.x && lw < R.w * 0.9 && free( right, true ) ) {
				ts.top = ( -bw ) + 'px'; ts.bottom = 'auto'; ts.left = 'auto'; ts.right = ( -bw ) + 'px';
				ts.borderRadius = '0 ' + rad + 'px 0 ' + rad + 'px';
				placed.push( right );
			} else {
				ts.top = ( -bw ) + 'px'; ts.bottom = 'auto'; ts.left = ( -bw ) + 'px'; ts.right = 'auto';
				ts.borderRadius = rad + 'px 0 ' + rad + 'px 0';
				placed.push( { x: R.l, y: R.t, w: lw, h: lh } );
			}
		} );
	}

	App.prototype.xrDraw = function () {
		var st = this.xr, d;
		if ( ! st || ! st.ifr ) { return; }
		try { d = st.ifr.contentDocument; } catch ( e ) { d = null; }
		if ( ! d || ! d.body ) { return; }
		var old = d.getElementById( 'sct-xr-layer' );
		if ( old ) { old.remove(); }
		var layer = d.createElement( 'div' );
		layer.id = 'sct-xr-layer';
		layer.setAttribute( 'style', 'position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:visible!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;transform:none!important;opacity:1!important;visibility:visible!important;filter:none!important' );
		var win = d.defaultView, sx = win.scrollX || 0, sy = win.scrollY || 0, k = st.k;
		d.documentElement.appendChild( layer );
		var drawn = [], items = [], counter = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
		Array.prototype.forEach.call( d.body.querySelectorAll( 'h1,h2,h3,h4,h5,h6' ), function ( h, i ) {
			var lvl = +h.tagName.charAt( 1 );
			counter[ lvl ]++;
			var text = ( h.textContent || '' ).replace( /\s+/g, ' ' ).trim();
			var v = xrSeen( h, d );
			var it = { lvl: lvl, i: i, text: text, vis: v.vis, why: v.why, y: v.rc.top + sy, box: null };
			if ( v.vis ) {
				var tr = null;
				try { var rg = d.createRange(); rg.selectNodeContents( h ); tr = rg.getBoundingClientRect(); } catch ( e ) {}
				var o = xrBox( d, layer, v.rc, sx, sy, XR.colors[ lvl ], XR.ink[ lvl ], 'H' + lvl, text ? ( text.length > 60 ? text.slice( 0, 58 ) + '…' : text ) : 'empty heading', ! text, k, tr );
				it.box = o.b;
				if ( st.levels[ lvl ] ) { drawn.push( o ); } else { it.box.style.display = 'none'; }
			}
			items.push( it );
		} );
		var imgs = [];
		if ( st.img ) {
			Array.prototype.slice.call( d.body.querySelectorAll( 'img' ), 0, 200 ).forEach( function ( im ) {
				var v = xrSeen( im, d );
				if ( ! v.vis || v.rc.width < 24 || v.rc.height < 24 ) { return; }
				var has = im.hasAttribute( 'alt' ), alt = ( im.getAttribute( 'alt' ) || '' ).trim();
				var col = ! has ? '#e5484d' : ( alt ? '#0b2545' : '#e09412' );
				var o = xrBox( d, layer, v.rc, sx, sy, col, '#fff', ! has ? 'NO ALT' : ( alt ? 'ALT' : 'ALT=""' ), alt ? ( alt.length > 50 ? alt.slice( 0, 48 ) + '…' : alt ) : ( has ? 'decorative' : 'missing' ), true, k );
				o.inside = true;
				drawn.push( o );
				imgs.push( has ? ( alt ? 'ok' : 'empty' ) : 'missing' );
			} );
		}
		xrLabels( drawn );
		st.items = items;
		st.imgs = imgs;
		this.xrSide();
	};

	App.prototype.xrSide = function () {
		var st = this.xr, card = st.card, items = st.items;
		var sum = card.querySelector( '[data-xsum]' ), list = card.querySelector( '[data-xlist]' );
		var vis = items.filter( function ( x ) { return x.vis; } ).length, hid = items.length - vis;
		var h1 = items.filter( function ( x ) { return 1 === x.lvl; } );
		var h1vis = h1.filter( function ( x ) { return x.vis; } ).length;
		var bits = [ '<b>' + plural( items.length, 'heading' ) + '</b> in the HTML', '<b>' + fmt( vis ) + '</b> boxed on screen' ];
		if ( hid ) { bits.push( '<b class="is-bad">' + fmt( hid ) + ' hidden</b>' ); }
		if ( ! h1.length ) { bits.push( '<b class="is-bad">no H1</b>' ); } else if ( ! h1vis ) { bits.push( '<b class="is-bad">H1 is not visible</b>' ); }
		if ( st.img ) {
			var miss = st.imgs.filter( function ( x ) { return 'missing' === x; } ).length;
			bits.push( plural( st.imgs.length, 'image' ) + ' tagged' + ( miss ? ', <b class="is-bad">' + fmt( miss ) + ' missing alt</b>' : '' ) );
		}
		var d = st.ifr && st.ifr.contentDocument;
		var thin = d && d.body && ( d.body.textContent || '' ).replace( /\s+/g, ' ' ).trim().length < 250;
		card.querySelectorAll( '[data-xl]' ).forEach( function ( c ) {
			var lv = +c.getAttribute( 'data-xl' );
			var cnt = items.filter( function ( x ) { return x.lvl === lv; } ).length;
			c.querySelector( 'i' ).textContent = cnt;
			c.disabled = ! cnt;
		} );
		sum.style.display = '';
		sum.innerHTML = bits.join( '<i>·</i>' ) + ( thin ? '<span class="sct-chip sct-chip--warn">Little or no content without JavaScript</span>' : '' );
		list.innerHTML = items.length ? items.map( function ( x, idx ) {
			return '<li class="' + ( x.vis ? '' : 'is-hid' ) + ( st.levels[ x.lvl ] ? '' : ' is-off' ) + '" style="--c:' + XR.colors[ x.lvl ] + ';--k:' + XR.ink[ x.lvl ] + ';--lvl:' + ( x.lvl - 1 ) + '">' +
				'<button type="button" class="sct-btn" data-xj="' + idx + '"' + ( x.vis ? '' : ' disabled' ) + '><span class="sct-xr-tag">H' + x.lvl + '</span><span class="sct-xr-t">' + ( x.text ? esc( x.text ) : '<em>Empty heading</em>' ) + '</span>' +
				( x.vis ? '' : '<span class="sct-chip sct-chip--warn">' + esc( x.why ) + '</span>' ) + '</button></li>';
		} ).join( '' ) : '<li class="sct-empty">No headings in the HTML.</li>';
	};

	/* ---------------- social ---------------- */

	App.prototype.render_social = function () {
		var s = this.report.social;
		var w = this.report.checks.filter( function ( c ) { return 'social' === c.tab && 'pass' !== c.status; } ).length;
		var img = s.image
			? '<img src="' + esc( s.image ) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=\'<span class=&quot;sct-ph&quot;>Image could not load</span>\'">'
			: '<span class="sct-ph">No share image<br>' + esc( s.domain ) + '</span>';
		var size = s.image && s.size && s.size.w && ! s.big ? '<span class="sct-pv-size">' + s.size.w + '×' + s.size.h + '</span>' : '';
		var meta = function ( domTop ) {
			return '<div class="sct-pv-meta">' + ( domTop ? '<span class="sct-pv-dom">' + esc( s.domain ) + '</span>' : '' ) +
				'<span class="sct-pv-title">' + esc( s.title || 'Untitled page' ) + '</span>' +
				( s.desc ? '<span class="sct-pv-desc">' + esc( s.desc ) + '</span>' : '' ) +
				( domTop ? '' : '<span class="sct-pv-dom">' + esc( s.domain.toLowerCase() ) + '</span>' ) + '</div>';
		};
		var pv = [
			[ 'fb', 'Facebook', 'f', '#1877f2', true ],
			[ 'li', 'LinkedIn', 'in', '#0a66c2', false ],
			[ 'x', 'X', 'X', '#0f1419', false ],
			[ 'slack', 'Slack', 'S', '#4a154b', false ]
		];
		var html = '<section class="sct-sec"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px"><div><h2 class="sct-h2">Social previews</h2><p class="sct-lede">How this link unfurls when someone shares it, on 8 platforms.</p></div>' +
			'<span class="sct-chip sct-chip--' + ( w ? 'warn' : 'pass' ) + '">' + ( w ? plural( w, 'warning' ) : 'All clear' ) + '</span></div><div class="sct-row"><div class="sct-col-main"><div class="sct-pvs">';
		pv.forEach( function ( p, i ) {
			var small = 'x' === p[ 0 ] && s.card && 'summary' === s.card;
			html += '<div class="sct-pv sct-pv--' + p[ 0 ] + ' a-up" ' + d( i, 0.1, 0.1 ) + '><span class="sct-pv-name"><span class="sct-plat" style="background:' + p[ 3 ] + '">' + p[ 2 ] + '</span>' + p[ 1 ] + ( small ? ' <small style="font-weight:500;color:var(--muted)">(small card)</small>' : '' ) + '</span>' +
				'<div class="sct-pv-card"><div class="sct-pv-img"' + ( small ? ' style="aspect-ratio:2.6/1"' : '' ) + '>' + img + size + '</div>' + meta( p[ 4 ] ) + '</div></div>';
		} );
		html += '</div></div><div class="sct-col-side" style="flex-basis:300px"><div class="sct-box"><span class="sct-label">Also checked</span><div class="sct-plats">';
		var colors = { Discord: '#5865f2', WhatsApp: '#128c4b', iMessage: '#1f8a3b', Pinterest: '#bd081c' };
		s.platforms.forEach( function ( p, i ) {
			html += '<div class="sct-plat-row a-up" ' + d( i, 0.08, 0.3 ) + '><span class="sct-plat" style="background:' + colors[ p.name ] + '">' + p.name.charAt( 0 ) + '</span><b>' + esc( p.name ) + '<br><small>' + esc( p.note ) + '</small></b>' + badge( p.ok, p.ok ? 'Renders' : 'Problem' ) + '</div>';
		} );
		html += '</div></div><div class="sct-box" style="gap:0;padding-top:6px;padding-bottom:6px">';
		var map = { ok: [ 'pass', 'OK' ], warn: [ 'warn', 'Warn' ], missing: [ 'fix', 'Missing' ], info: [ 'info', 'Optional' ] };
		s.tags.forEach( function ( t ) {
			var m = map[ t.s ] || map.info;
			html += '<div class="sct-tagrow"><span class="sct-tagrow-top"><code>' + esc( t.k ) + '</code><span class="sct-chip sct-chip--' + m[ 0 ] + '">' + m[ 1 ] + '</span></span><span>' + esc( t.v ) + '</span></div>';
		} );
		return html + '</div></div></div></section>';
	};

	/* ---------------- keywords ---------------- */

	App.prototype.render_keywords = function () {
		var k = this.report.keywords, self = this;
		var html = '<section class="sct-sec"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:14px"><div><h2 class="sct-h2">Keyword density</h2><p class="sct-lede">What this page actually talks about, from single words up to four word phrases.</p></div>' +
			'<div class="sct-kstats">' + [ [ fmt( k.words ), 'words' ], [ fmt( k.unique ), 'unique' ], [ k.read_min + ' min', 'read time' ] ].map( function ( s ) {
				return '<span class="sct-kstat"><b>' + s[ 0 ] + '</b><span>' + s[ 1 ] + '</span></span>';
			} ).join( '' ) + '</div></div>' +
			'<div class="sct-pills" role="group" aria-label="Phrase length">' + [ 1, 2, 3, 4 ].map( function ( n ) {
				return '<button type="button" class="sct-pill" data-n="' + n + '" aria-pressed="' + ( n === self.n ) + '">' + ( 1 === n ? '1 word' : n + ' words' ) + '</button>';
			} ).join( '' ) + '</div>' +
			'<div class="sct-row"><div class="sct-col-main"><div class="sct-bars"></div><p class="sct-hop-note">Analyzed text: ' + esc( k.source ) + '. Density counts every word in a phrase.</p></div>' +
			'<div class="sct-col-side"><div class="sct-box"><span class="sct-label">Placement check</span>';
		if ( k.placement.length ) {
			html += '<div class="sct-place sct-place--head"><span>Phrase</span><span>Title</span><span>H1</span><span>H2</span><span>Alt</span><span>Meta</span></div>';
			k.placement.forEach( function ( p, i ) {
				html += '<div class="sct-place sct-place--row a-up" ' + d( i, 0.08, 0.2 ) + '><span>' + esc( p.t ) + '</span>' +
					[ 'title', 'h1', 'h2', 'alt', 'meta' ].map( function ( f ) { return '<span>' + badge( p[ f ], ( p[ f ] ? 'In ' : 'Not in ' ) + f ) + '</span>'; } ).join( '' ) + '</div>';
			} );
		} else {
			html += '<p class="sct-empty">Not enough text to find repeated phrases.</p>';
		}
		return html + '<p class="sct-note">Placement beats density. A phrase with healthy density that never shows up in a heading or alt text is the quickest win on the page.</p></div></div></div></section>';
	};

	App.prototype.renderKeywordBars = function () {
		var wrap = this.panel.querySelector( '.sct-bars' );
		if ( ! wrap ) { return; }
		var self = this;
		var pills = this.panel.querySelectorAll( '.sct-pill' );
		for ( var i = 0; i < pills.length; i++ ) {
			pills[ i ].setAttribute( 'aria-pressed', +pills[ i ].getAttribute( 'data-n' ) === self.n ? 'true' : 'false' );
		}
		var rows = this.report.keywords.ngrams[ this.n ] || [];
		if ( ! rows.length ) {
			wrap.innerHTML = '<p class="sct-empty">No ' + this.n + ' word phrases repeat on this page.</p>';
			return;
		}
		var max = rows[ 0 ].d || 1;
		var existing = wrap.querySelectorAll( '.sct-kbar' );
		if ( existing.length === rows.length ) {
			// Slide the bars to their new values instead of redrawing.
			rows.forEach( function ( r, i ) {
				var el = existing[ i ];
				el.querySelector( '.sct-kbar-t' ).textContent = r.t;
				el.querySelector( '.sct-kbar-t' ).title = r.t;
				el.querySelector( 'i' ).style.width = Math.max( 4, r.d / max * 100 ).toFixed( 1 ) + '%';
				el.querySelector( '.sct-kbar-v' ).innerHTML = '<b>' + r.d + '%</b> · ' + r.c + '×';
			} );
			return;
		}
		wrap.innerHTML = rows.map( function ( r, i ) {
			var col = 0 === i ? 'var(--c1)' : i < 3 ? 'var(--acc)' : 'color-mix(in srgb, var(--sct-accent) 40%, var(--panel2))';
			return '<div class="sct-kbar a-up" ' + d( i, 0.05, 0.05 ) + '><span class="sct-kbar-t" title="' + esc( r.t ) + '">' + esc( r.t ) + '</span>' +
				'<div class="sct-kbar-track"><i class="a-grow" style="width:' + Math.max( 4, r.d / max * 100 ).toFixed( 1 ) + '%;background:' + col + ';--d:' + ( 0.05 + i * 0.05 ).toFixed( 2 ) + 's"></i></div>' +
				'<span class="sct-kbar-v sct-mono"><b>' + r.d + '%</b> · ' + r.c + '×</span></div>';
		} ).join( '' );
	};

	/* ---------------- word cloud ---------------- */

	var PAL = {
		light: [ '#0b2545', '#2aa0ef', '#1b5083', '#7fa818', '#3a6ea5', '#0f3a68', '#4fb0f2', '#5e86ad' ],
		dark: [ '#ffffff', '#2aa0ef', '#a1c627', '#8ec9f5', '#d6e6f5', '#5fb3ee', '#c3dd6a', '#9fb4cc' ]
	};
	var SHAPES = [ [ 'cloud', 'Cloud' ], [ 'circle', 'Circle' ], [ 'heart', 'Heart' ], [ 'star', 'Star' ], [ 'diamond', 'Diamond' ] ];
	var STAR = ( function () {
		var pts = [];
		for ( var i = 0; i < 10; i++ ) {
			var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.48 : 1;
			pts.push( [ Math.cos( a ) * r, Math.sin( a ) * r + 0.1 ] );
		}
		return pts;
	}() );
	function inShape( s, x, y ) {
		if ( 'circle' === s ) { return x * x + y * y <= 1; }
		if ( 'diamond' === s ) { return Math.abs( x ) + Math.abs( y ) <= 1; }
		if ( 'heart' === s ) {
			var X = x * 1.2, Y = -y * 1.15 + 0.12, a = X * X + Y * Y - 1;
			return a * a * a - X * X * Y * Y * Y <= 0;
		}
		if ( 'star' === s ) {
			var inside = false;
			for ( var i = 0, j = STAR.length - 1; i < STAR.length; j = i++ ) {
				var xi = STAR[ i ][ 0 ], yi = STAR[ i ][ 1 ], xj = STAR[ j ][ 0 ], yj = STAR[ j ][ 1 ];
				if ( ( ( yi > y ) !== ( yj > y ) ) && ( x < ( xj - xi ) * ( y - yi ) / ( yj - yi ) + xi ) ) { inside = ! inside; }
			}
			return inside;
		}
		return true;
	}
	function rng( seed ) {
		return function () {
			seed |= 0; seed = seed + 0x6D2B79F5 | 0;
			var t = Math.imul( seed ^ seed >>> 15, 1 | seed );
			t = t + Math.imul( t ^ t >>> 7, 61 | t ) ^ t;
			return ( ( t ^ t >>> 14 ) >>> 0 ) / 4294967296;
		};
	}

	/* Spiral word cloud: each word is rasterized into a mask and placed where it fits. */
	function layoutCloud( items, W, H, opt ) {
		var g = 2, gw = Math.ceil( W / g ), gh = Math.ceil( H / g );
		var maxV = items[ 0 ].v, minV = items[ items.length - 1 ].v;
		var meas = document.createElement( 'canvas' ).getContext( '2d' );
		var sprite = document.createElement( 'canvas' );
		var sctx = sprite.getContext( '2d', { willReadFrequently: true } );
		var rand = rng( opt.seed );
		var font = opt.font, shape = opt.shape || 'cloud';
		var R = Math.min( gw, gh ) / 2 * 0.98;
		var areaW = 'cloud' === shape ? W : R * 2 * g;
		var blocked = null, lastBoard = null;
		if ( 'cloud' !== shape ) {
			blocked = new Uint8Array( gw * gh );
			for ( var by = 0; by < gh; by++ ) {
				for ( var bx = 0; bx < gw; bx++ ) {
					if ( ! inShape( shape, ( bx + 0.5 - gw / 2 ) / R, ( by + 0.5 - gh / 2 ) / R ) ) { blocked[ by * gw + bx ] = 1; }
				}
			}
		}
		function spriteFor( text, size, weight, rot ) {
			meas.font = weight + ' ' + size + 'px ' + font;
			var m = meas.measureText( text );
			var tw = Math.ceil( m.width );
			var asc = Math.ceil( m.actualBoundingBoxAscent || size * 0.74 );
			var desc = Math.ceil( m.actualBoundingBoxDescent || size * 0.2 );
			var pad = Math.max( 2, Math.round( size * 0.07 ) );
			var bw = rot ? asc + desc : tw, bh = rot ? tw : asc + desc;
			var sw = bw + pad * 2, sh = bh + pad * 2;
			sprite.width = sw; sprite.height = sh;
			sctx.clearRect( 0, 0, sw, sh );
			sctx.save();
			sctx.translate( sw / 2, sh / 2 );
			if ( rot ) { sctx.rotate( -Math.PI / 2 ); }
			sctx.font = weight + ' ' + size + 'px ' + font;
			sctx.textAlign = 'center';
			sctx.textBaseline = 'alphabetic';
			sctx.lineWidth = pad * 1.2;
			sctx.strokeStyle = '#000';
			sctx.lineJoin = 'round';
			sctx.strokeText( text, 0, ( asc - desc ) / 2 );
			sctx.fillText( text, 0, ( asc - desc ) / 2 );
			sctx.restore();
			var mw = Math.ceil( sw / g ), mh = Math.ceil( sh / g ), cells = [];
			var data = sctx.getImageData( 0, 0, sw, sh ).data, mask = new Uint8Array( mw * mh );
			for ( var y = 0; y < sh; y++ ) {
				for ( var x = 0; x < sw; x++ ) {
					if ( data[ ( y * sw + x ) * 4 + 3 ] > 16 ) {
						var idx = ( ( y / g ) | 0 ) * mw + ( ( x / g ) | 0 );
						if ( ! mask[ idx ] ) { mask[ idx ] = 1; cells.push( idx ); }
					}
				}
			}
			return { cells: cells, mw: mw, mh: mh, sw: sw, sh: sh, asc: asc, desc: desc, pad: pad };
		}
		function fits( board, sp, px, py ) {
			if ( px < 0 || py < 0 || px + sp.mw > gw || py + sp.mh > gh ) { return false; }
			for ( var c = 0; c < sp.cells.length; c++ ) {
				var cc = sp.cells[ c ], my = ( cc / sp.mw ) | 0, mx = cc - my * sp.mw;
				if ( board[ ( py + my ) * gw + px + mx ] ) { return false; }
			}
			return true;
		}
		function mark( board, sp, px, py ) {
			for ( var c = 0; c < sp.cells.length; c++ ) {
				var cc = sp.cells[ c ], my = ( cc / sp.mw ) | 0, mx = cc - my * sp.mw;
				board[ ( py + my ) * gw + px + mx ] = 1;
			}
		}
		function rec( it, i, size, weight, rot, t, sp, px, py, fill ) {
			return {
				it: it, i: i, size: size, weight: weight, rot: rot, t: t, fill: !! fill,
				cx: px * g + sp.sw / 2, cy: py * g + sp.sh / 2, base: ( sp.asc - sp.desc ) / 2,
				x0: px * g + sp.pad, y0: py * g + sp.pad, x1: px * g + sp.sw - sp.pad, y1: py * g + sp.sh - sp.pad
			};
		}
		function attempt( scale, lenient ) {
			var board = blocked ? blocked.slice() : new Uint8Array( gw * gh ), placed = [], misses = 0;
			var maxF = Math.min( H * 0.3, areaW * ( 'cloud' !== shape ? 0.13 : areaW < 640 ? 0.21 : 0.15 ) ) * scale, minF = Math.max( 11, maxF * 0.13 );
			for ( var i = 0; i < items.length; i++ ) {
				var it = items[ i ];
				var t = maxV === minV ? 1 : ( it.v - minV ) / ( maxV - minV );
				var size = Math.round( minF + ( maxF - minF ) * Math.pow( t, 0.62 ) );
				var weight = t > 0.55 ? 900 : t > 0.25 ? 800 : t > 0.1 ? 700 : 500;
				meas.font = weight + ' ' + size + 'px ' + font;
				var w0 = meas.measureText( it.text ).width;
				if ( w0 > areaW * 0.9 ) { size = Math.max( minF, Math.floor( size * areaW * 0.9 / w0 ) ); }
				var rot = opt.rotate && i > 2 && it.text.indexOf( ' ' ) < 0 && rand() < 0.3 ? 1 : 0;
				var sp = spriteFor( it.text, size, weight, rot );
				var cx0 = gw / 2 - sp.mw / 2 + ( rand() - 0.5 ) * gw * 0.08;
				var cy0 = gh / 2 - sp.mh / 2 + ( rand() - 0.5 ) * gh * 0.08;
				var dir = rand() < 0.5 ? 1 : -1, e = gw / gh, ok = false, px = 0, py = 0;
				var maxR = Math.max( gw, gh );
				for ( var s = 0; ; s++ ) {
					var tt = s * 0.1 * dir, r = Math.abs( tt );
					if ( r * Math.min( e, 1 ) > maxR ) { break; }
					px = Math.round( cx0 + e * tt * Math.cos( tt ) );
					py = Math.round( cy0 + tt * Math.sin( tt ) );
					if ( px < 0 || py < 0 || px + sp.mw > gw || py + sp.mh > gh ) { if ( r > maxR ) { break; } continue; }
					if ( fits( board, sp, px, py ) ) { ok = true; break; }
				}
				if ( ! ok ) {
					misses++;
					if ( i < 8 && ! lenient ) { return null; }
					continue;
				}
				mark( board, sp, px, py );
				placed.push( rec( it, i, size, weight, rot, t, sp, px, py ) );
			}
			if ( ! lenient && misses > items.length * 0.2 ) { return null; }
			lastBoard = board;
			return placed;
		}
		var scale = 1, out = null;
		for ( var a = 0; a < 6 && ! out; a++ ) { out = attempt( scale ); scale *= 0.84; }
		if ( ! out ) { out = attempt( scale, true ) || []; }

		// Shapes: repeat words in smaller sizes until the outline reads clearly.
		if ( blocked && out.length && lastBoard ) {
			var board = lastBoard, start = Date.now(), pool = out.slice( 0, Math.min( out.length, 60 ) );
			var sizesSorted = out.map( function ( p ) { return p.size; } ).sort( function ( x, y ) { return x - y; } );
			var top = Math.max( 14, sizesSorted[ Math.floor( sizesSorted.length * 0.55 ) ] || 14 );
			var levels = [], sz = top;
			while ( sz > 8 ) { levels.push( Math.round( sz ) ); sz *= 0.82; }
			levels.push( 8 );
			var x0 = Math.max( 0, Math.floor( gw / 2 - R ) ), y0 = Math.max( 0, Math.floor( gh / 2 - R ) );
			var span = Math.ceil( R * 2 ), k = 0, added = 0;
			for ( var L = 0; L < levels.length && added < 2200; L++ ) {
				var fails = 0;
				while ( fails < 70 && added < 2200 ) {
					if ( Date.now() - start > 2200 ) { L = levels.length; break; }
					var src = pool[ k++ % pool.length ];
					var fr = opt.rotate && src.it.text.indexOf( ' ' ) < 0 && rand() < 0.3 ? 1 : 0;
					var fw = levels[ L ] > 16 ? 700 : 500;
					var fsp = spriteFor( src.it.text, levels[ L ], fw, fr );
					var placedIt = false;
					for ( var tries = 0; tries < 90; tries++ ) {
						var fx = x0 + Math.floor( rand() * Math.max( 1, span - fsp.mw ) );
						var fy = y0 + Math.floor( rand() * Math.max( 1, span - fsp.mh ) );
						if ( fits( board, fsp, fx, fy ) ) {
							mark( board, fsp, fx, fy );
							out.push( rec( src.it, src.i, levels[ L ], fw, fr, 0.05, fsp, fx, fy, true ) );
							placedIt = true; added++; break;
						}
					}
					if ( placedIt ) { fails = 0; } else { fails++; }
				}
			}
		}
		return out;
	}

	App.prototype.render_cloud = function () {
		var words = this.report.cloud, self = this;
		this.cl = this.cl || { shape: 'cloud', rotate: true, seed: 11 };
		var html = '<section class="sct-sec"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px"><div><h2 class="sct-h2">Word cloud</h2><p class="sct-lede">The terms this page leans on hardest. Bigger words carry more of the page.</p></div></div>';
		if ( ! words.length ) {
			return html + '<p class="sct-empty">Not enough text on this page to build a cloud.</p></section>';
		}
		html += '<div class="sct-cloud-bar"><div class="sct-seg" role="group" aria-label="Shape">' + SHAPES.map( function ( s ) {
			return '<button type="button" class="sct-btn' + ( self.cl.shape === s[ 0 ] ? ' is-on' : '' ) + '" data-cshape="' + s[ 0 ] + '" aria-pressed="' + ( self.cl.shape === s[ 0 ] ) + '">' + s[ 1 ] + '</button>';
		} ).join( '' ) + '</div>' +
			'<button type="button" class="sct-btn sct-btn--ghost sct-btn--sm' + ( this.cl.rotate ? ' is-on' : '' ) + '" data-crot aria-pressed="' + this.cl.rotate + '">Vertical words</button>' +
			'<button type="button" class="sct-btn sct-btn--ghost sct-btn--sm" data-cshuffle>Shuffle</button></div>' +
			'<div class="sct-cloudbox" data-cloud><div class="sct-empty" style="text-align:center;padding:120px 0">Growing the word cloud…</div></div>' +
			'<div class="sct-actions"><button type="button" class="sct-btn sct-btn--ghost" data-act="png">' + svg( 'download', 18 ) + 'Download PNG</button>' +
			'<button type="button" class="sct-btn sct-btn--ghost" data-act="svg">' + svg( 'download', 18 ) + 'Download SVG</button>' +
			'<span class="sct-hop-note" data-cloud-legend></span></div></section>';
		return html;
	};

	App.prototype.layoutCloud = function () {
		var self = this, box = this.panel.querySelector( '[data-cloud]' );
		if ( ! box ) { return; }
		if ( ! this._cloudBound ) {
			this._cloudBound = true;
			this.panel.addEventListener( 'click', function ( e ) {
				var b = e.target.closest( '[data-cshape],[data-crot],[data-cshuffle]' );
				if ( ! b || 'cloud' !== self.tab ) { return; }
				if ( b.hasAttribute( 'data-cshape' ) ) {
					self.cl.shape = b.getAttribute( 'data-cshape' );
					self.panel.querySelectorAll( '[data-cshape]' ).forEach( function ( x ) { var on = x === b; x.classList.toggle( 'is-on', on ); x.setAttribute( 'aria-pressed', on ); } );
				} else if ( b.hasAttribute( 'data-crot' ) ) {
					self.cl.rotate = ! self.cl.rotate;
					b.classList.toggle( 'is-on', self.cl.rotate );
					b.setAttribute( 'aria-pressed', self.cl.rotate );
				} else {
					self.cl.seed = Math.floor( Math.random() * 100000 );
				}
				self.layoutCloud();
			} );
		}
		var items = this.report.cloud.map( function ( w ) { return { text: w.t, v: w.c }; } ).sort( function ( a, b ) { return b.v - a.v; } );
		var W = Math.max( 280, box.clientWidth );
		var H = 'cloud' !== this.cl.shape ? Math.round( Math.max( 300, Math.min( W, 600 ) ) ) : Math.round( Math.max( 300, Math.min( 560, W * ( W < 640 ? 0.95 : 0.52 ) ) ) );
		var fam = getComputedStyle( this.el ).fontFamily || 'Inter, Arial, sans-serif';
		var dark = this.el.classList.contains( 'otsct--dark' );
		var pal = PAL[ dark ? 'dark' : 'light' ];
		var cl = this.cl;
		var go = function () {
			var placed = layoutCloud( items, W, H, { seed: cl.seed, rotate: cl.rotate, font: fam, shape: cl.shape } );
			if ( ! placed.length ) { box.innerHTML = '<div class="sct-empty">Could not lay out the cloud.</div>'; return; }
			var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
			placed.forEach( function ( p ) { x0 = Math.min( x0, p.x0 ); y0 = Math.min( y0, p.y0 ); x1 = Math.max( x1, p.x1 ); y1 = Math.max( y1, p.y1 ); } );
			var pad = 14, vb = [ x0 - pad, y0 - pad, ( x1 - x0 ) + pad * 2, ( y1 - y0 ) + pad * 2 ];
			var colorFor = function ( k ) { return k < 3 ? pal[ k ] : pal[ ( k * 5 + cl.seed ) % pal.length ]; };
			var out = '<svg class="sct-cloud-svg" viewBox="' + vb.map( function ( v ) { return v.toFixed( 1 ); } ).join( ' ' ) + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Word cloud of the most used words" style="max-height:' + Math.round( H * 1.1 ) + 'px;font-family:' + esc( fam ) + '">';
			placed.forEach( function ( p, k ) {
				out += '<g class="sct-wg" transform="translate(' + p.cx.toFixed( 1 ) + ' ' + p.cy.toFixed( 1 ) + ')' + ( p.rot ? ' rotate(-90)' : '' ) + '"><title>' + esc( p.it.text ) + ': ' + p.it.v + '×</title>' +
					'<text class="sct-w" style="--i:' + Math.min( k, 120 ) + '" y="' + p.base.toFixed( 1 ) + '" text-anchor="middle" font-size="' + p.size + '" font-weight="' + p.weight + '" fill="' + colorFor( k ) + '"' + ( p.t < 0.12 ? ' fill-opacity="0.78"' : '' ) + '>' + esc( p.it.text ) + '</text></g>';
			} );
			box.innerHTML = out + '</svg>';
			self.lastCloud = { placed: placed, vb: vb, fam: fam, colorFor: colorFor, dark: dark };
			var uniq = placed.filter( function ( p ) { return ! p.fill; } ).length;
			var lg = self.panel.querySelector( '[data-cloud-legend]' );
			if ( lg ) { lg.textContent = uniq + ' terms, sized by how often they appear' + ( uniq < placed.length ? ', repeated to fill the shape' : '' ) + '. Hover a word for its count.'; }
		};
		if ( document.fonts && document.fonts.load ) {
			Promise.all( [ document.fonts.load( '900 40px ' + fam ), document.fonts.load( '500 20px ' + fam ) ] ).then( go, go );
		} else { go(); }
	};

	App.prototype.downloadCloud = function ( kind ) {
		var lc = this.lastCloud;
		if ( ! lc ) { return; }
		var vb = lc.vb, label = ( this.cfg.brand ? this.cfg.brand + ' · ' : '' ) + host( this.report.final_url );
		var name = 'word-cloud-' + host( this.report.final_url ).replace( /[^a-z0-9]+/gi, '-' );
		var bg = lc.dark ? '#0b1220' : '#ffffff';
		var a = document.createElement( 'a' );
		if ( 'svg' === kind ) {
			var H2 = vb[ 3 ] + 30;
			var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [ vb[ 0 ], vb[ 1 ], vb[ 2 ], H2 ].map( function ( v ) { return v.toFixed( 1 ); } ).join( ' ' ) + '" width="' + Math.round( vb[ 2 ] * 2 ) + '" height="' + Math.round( H2 * 2 ) + '" font-family="' + esc( lc.fam ) + '">' +
				'<rect x="' + vb[ 0 ] + '" y="' + vb[ 1 ] + '" width="' + vb[ 2 ] + '" height="' + H2 + '" fill="' + bg + '"/>';
			lc.placed.forEach( function ( p, k ) {
				s += '<text transform="translate(' + p.cx.toFixed( 1 ) + ' ' + p.cy.toFixed( 1 ) + ')' + ( p.rot ? ' rotate(-90)' : '' ) + '" y="' + p.base.toFixed( 1 ) + '" text-anchor="middle" font-size="' + p.size + '" font-weight="' + p.weight + '" fill="' + lc.colorFor( k ) + '"' + ( p.t < 0.12 ? ' fill-opacity="0.78"' : '' ) + '>' + esc( p.it.text ) + '</text>';
			} );
			s += '<text x="' + ( vb[ 0 ] + vb[ 2 ] - 10 ) + '" y="' + ( vb[ 1 ] + vb[ 3 ] + 18 ) + '" text-anchor="end" font-size="11" fill="' + ( lc.dark ? 'rgba(255,255,255,.55)' : 'rgba(11,37,69,.45)' ) + '">' + esc( label ) + '</text></svg>';
			a.href = URL.createObjectURL( new Blob( [ s ], { type: 'image/svg+xml' } ) );
			a.download = name + '.svg';
		} else {
			var sc = Math.max( 2, 2400 / vb[ 2 ] );
			var cv = document.createElement( 'canvas' );
			cv.width = Math.round( vb[ 2 ] * sc ); cv.height = Math.round( ( vb[ 3 ] + 30 ) * sc );
			var ctx = cv.getContext( '2d' );
			ctx.fillStyle = bg;
			ctx.fillRect( 0, 0, cv.width, cv.height );
			ctx.scale( sc, sc );
			ctx.translate( -vb[ 0 ], -vb[ 1 ] );
			ctx.textAlign = 'center';
			ctx.textBaseline = 'alphabetic';
			lc.placed.forEach( function ( p, k ) {
				ctx.save();
				ctx.translate( p.cx, p.cy );
				if ( p.rot ) { ctx.rotate( -Math.PI / 2 ); }
				ctx.font = p.weight + ' ' + p.size + 'px ' + lc.fam;
				ctx.fillStyle = lc.colorFor( k );
				ctx.globalAlpha = p.t < 0.12 ? 0.78 : 1;
				ctx.fillText( p.it.text, 0, p.base );
				ctx.restore();
			} );
			ctx.globalAlpha = 1;
			ctx.font = '500 11px ' + lc.fam;
			ctx.fillStyle = lc.dark ? 'rgba(255,255,255,.55)' : 'rgba(11,37,69,.45)';
			ctx.textAlign = 'right';
			ctx.fillText( label, vb[ 0 ] + vb[ 2 ] - 10, vb[ 1 ] + vb[ 3 ] + 18 );
			a.href = cv.toDataURL( 'image/png' );
			a.download = name + '.png';
		}
		document.body.appendChild( a );
		a.click();
		a.remove();
	};

	/* ================================================================ */

	function boot() {
		var els = document.querySelectorAll( '.otsct[data-otsct]' );
		for ( var i = 0; i < els.length; i++ ) {
			if ( ! els[ i ].__otsct ) { els[ i ].__otsct = new App( els[ i ] ); }
		}
	}
	if ( 'loading' === document.readyState ) { document.addEventListener( 'DOMContentLoaded', boot ); } else { boot(); }
}() );
