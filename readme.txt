=== SEO Consultant Tools ===
Contributors: jourdanrombough
Tags: seo, seo audit, white label, redirect checker, open graph
Requires at least: 5.8
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

White label SEO audit tool for consultants. One URL, six report tabs: redirects, heading X-ray, social previews, keywords and a word cloud.

== Description ==

SEO Consultant Tools turns your WordPress site into the place prospects run their first SEO audit. Visitors paste a URL and get a branded, animated report in seconds. Every report ends with your call to action.

It is built for solo SEO consultants and small agencies who want a lead magnet on their own site, and for anyone who wants a quick SEO intelligence center inside wp-admin.

One scan fetches the page once and fills six tabs:

* **Overview** with a 0 to 100 page health score, a card for every check and a "fix these first" list.
* **Redirects** with every hop, status codes, timing, the final response headers and a plain-English verdict.
* **Page X-Ray** showing the real page with every H1 to H6 boxed and labelled where it sits, an optional image layer that flags missing alt text, desktop and mobile views, a heading outline and a Google preview with title width and description length meters.
* **Social Previews** for Facebook, LinkedIn, X and Slack built from the page's Open Graph tags, plus checks for Discord, WhatsApp, iMessage and Pinterest.
* **Keywords** with 1 to 4 word phrase density and a placement check across the title, H1, H2s, image alt text and meta description.
* **Word Cloud** with a spiral layout, five shapes and PNG or SVG download.

= White label =

Set the brand name, accent color, headline, intro, placeholder, which tabs show and the call to action box. Choose a light or dark theme. Nothing on the report names this plugin unless you switch on the optional credit line.

= No API keys =

Scans run from your own server with WordPress's built-in HTTP functions. There is no account to create, no API key and no per-scan fee.

= Shareable reports =

After a scan the page address updates to `?scan=example.com`. Anyone who opens that link sees the same report.

= Intelligence Center =

The plugin adds an admin menu with the same report inside wp-admin, so you can audit a page during a sales call without putting anything on your public site.

== External services ==

This plugin does not send data to the plugin author or to any analytics, API or tracking service.

When someone runs a scan, your server requests the web address they entered, follows its redirects and reads the returned HTML. It also requests the page's share image (og:image) to measure its size. These requests go only to the site being scanned, using WordPress's safe HTTP functions, which refuse private and local network addresses. Results are cached on your site for 10 minutes. No personal data is sent with these requests.

The Page X-Ray view shows the scanned page inside a sandboxed frame in the visitor's browser with scripts switched off. The visitor's browser loads that page's own stylesheets and images from the scanned site, the same way it would if the visitor opened the page directly. Favicons and share images in the report are also loaded from the scanned site.

== Installation ==

1. Upload the plugin through Plugins, Add New, Upload Plugin, or install it from the plugin directory.
2. Activate it.
3. Open SEO Consultant Tools, Settings to set your brand, theme, accent color and call to action.
4. Add `[seo_consultant_tools]` to any page or post.

Shortcode options:

* `theme="dark"` or `theme="light"` overrides the default theme on that page.
* `accent="#7c3aed"` sets the accent color on that page.
* `headline="..."`, `eyebrow="..."` and `subhead="..."` change the copy.
* `url="example.com"` pre-fills the box and runs a scan when the page loads.
* `width="content"` keeps the tool inside your theme's content column. The default, `wide`, lets it break out to 1240px.

== Frequently Asked Questions ==

= Does it need an API key? =

No. Every check runs from your own WordPress server.

= Will it slow my site down? =

The script and styles load only on pages that use the shortcode, and a scan only runs when a visitor asks for one. Results are cached for 10 minutes.

= Can visitors abuse the scanner? =

Each visitor gets a number of fresh scans per 10 minutes that you control in the settings (20 by default). Administrators are never limited. Scans refuse private and local network addresses.

= Why does the X-ray look different from the live page? =

The X-ray renders the raw HTML with JavaScript switched off, which is what Google reads on its first pass. Content that only appears after scripts run will be missing, and that is worth knowing too.

= Does it store anything about visitors? =

Only a short-lived counter for rate limiting, keyed to a hash of the visitor's IP address and removed after 10 minutes.

== Screenshots ==

1. The overview tab with the page health score, module cards and the fix list.
2. Page X-Ray: the real page with every heading boxed and labelled.
3. The X-ray image layer flagging missing alt text.
4. The redirect trail with timing and response headers.
5. Social previews for Facebook, LinkedIn, X and Slack.
6. Keyword density with the placement check.
7. The spiral word cloud.
8. The dark theme.
9. The Intelligence Center inside wp-admin.
10. The settings screen.

== Changelog ==

= 1.2.0 =
* Uses your theme's fonts and system fonts instead of loading web fonts from a third party.
* The "Powered by" credit line is now off by default.
* The call to action box and footer stay hidden until a scan finishes.
* Code standards fixes.

= 1.1.1 =
* The X-ray now works on themes that hide the page behind a loading screen until their scripts run.

= 1.1.0 =
* Page X-Ray shows the real page with headings and images boxed in place.
* Spiral word cloud with shapes, shuffle and PNG or SVG download.

= 1.0.0 =
* First release.

== Upgrade Notice ==

= 1.2.0 =
No more third-party font requests, and the credit line is off by default.
