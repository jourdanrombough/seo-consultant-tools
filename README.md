<p align="center">
  <img src="docs/banner.png" alt="SEO Consultant Tools, a white label SEO audit plugin for WordPress" width="100%">
</p>

<h1 align="center">SEO Consultant Tools</h1>

<p align="center">
  <b>A white label SEO audit tool for WordPress.</b><br>
  One URL. Six report tabs. Your brand on every page of it.
</p>

<p align="center">
  <a href="https://optimizationtheory.com/wp-content/uploads/seo-consultant-tools-1.2.0.zip"><img alt="Download version 1.2.0" src="https://img.shields.io/badge/download-v1.2.0-1a66c2"></a>
  <img alt="WordPress 5.8+" src="https://img.shields.io/badge/WordPress-5.8%2B-0b2545">
  <img alt="PHP 7.4+" src="https://img.shields.io/badge/PHP-7.4%2B-777bb4">
  <img alt="License GPL-2.0-or-later" src="https://img.shields.io/badge/license-GPL--2.0--or--later-21a366">
  <img alt="Plugin Check passing" src="https://img.shields.io/badge/Plugin%20Check-passing-21a366">
</p>

<p align="center">
  <a href="https://optimizationtheory.com/wp-content/uploads/seo-consultant-tools-1.2.0.zip"><b>Download the plugin</b></a> ·
  <a href="https://optimizationtheory.com/seo-consultant-tools/"><b>Try the live demo</b></a> ·
  <a href="https://optimizationtheory.com/white-label-seo-audit-tool/">Plugin page</a> ·
  <a href="#quick-start-in-5-minutes">Quick start</a>
</p>

<p align="center">
  <img src="docs/demo.gif" alt="Animated demo: entering a URL, running a scan and clicking through the Page X-ray, Social Previews, Keywords and Word Cloud tabs" width="100%">
</p>

---

## Contents

- [What it is](#what-it-is)
- [Why SEO consultants use it](#why-seo-consultants-use-it)
- [Tour of the report](#tour-of-the-report)
- [Install](#install)
- [Quick start in 5 minutes](#quick-start-in-5-minutes)
- [Settings reference](#settings-reference)
- [Shortcode reference](#shortcode-reference)
- [The Intelligence Center](#the-intelligence-center)
- [Playbook: turning scans into clients](#playbook-turning-scans-into-clients)
- [How the score works](#how-the-score-works)
- [Privacy, security and performance](#privacy-security-and-performance)
- [FAQ](#faq)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)
- [License and credits](#license-and-credits)

---

## What it is

SEO Consultant Tools is a WordPress plugin that puts a full, branded SEO audit on your own website. A visitor pastes any URL and gets an animated, six-tab report in a few seconds:

| Tab | What it checks |
|---|---|
| **Overview** | A 0 to 100 page health score, a card for every module and a "fix these first" list |
| **Redirects** | Every hop between the link and the page, status codes, timing, response headers and a plain-English verdict |
| **Page X-Ray** | The real page with every H1 to H6 boxed and labelled, an image layer for alt text, desktop and mobile views, a heading outline and a Google preview |
| **Social Previews** | Facebook, LinkedIn, X and Slack cards built from the page's Open Graph tags, plus checks for Discord, WhatsApp, iMessage and Pinterest |
| **Keywords** | Density for 1, 2, 3 and 4 word phrases and a placement check across title, H1, H2s, image alt text and meta description |
| **Word Cloud** | A spiral word cloud in five shapes, downloadable as PNG or SVG |

Everything runs on your own server. No API keys, no accounts, no per-scan fees.

## Why SEO consultants use it

- **A lead magnet that actually helps.** Prospects get a real audit and a clear fix list, then see your call to action under every report.
- **Fully white label.** Your brand name, accent color, headline, intro and call to action. Light or dark theme. The "Powered by" credit is off unless you turn it on.
- **Nothing to subscribe to.** Scans use WordPress's built-in HTTP functions. There is no vendor, dashboard or credit balance to manage.
- **Shareable report links.** Every scan updates the address to `?scan=clientsite.com`, so you can send a prospect a link that opens their own results.
- **An intelligence center in wp-admin.** Run the same report privately during discovery calls and client check-ins.
- **Explains itself.** Each finding says why it matters in plain English, which makes the case for your services before you say a word.

## Tour of the report

### Overview

A page health score, a card for each module with its status, and the most important fixes ranked by severity. Click any card or fix to jump to its tab.

![Overview tab with a page health score of 89, module cards and a fix these first list](docs/screenshots/01-overview.webp)

### Page X-Ray

The page is loaded with JavaScript switched off, which is what Google reads on its first pass. Every heading is boxed and labelled where it actually sits on screen.

- Switch between **Desktop** (1280px) and **Mobile** (390px) views
- Toggle each heading level, H1 to H6, on or off
- Click any heading in the outline to scroll the page to it
- Open **Full screen** for client presentations (press Esc to exit)
- Below the page: heading and image counts, a **Google preview** with title width (in pixels) and description length meters, plus canonical, robots and structured data

![Page X-ray with H1, H2 and H3 headings boxed on the live page and the heading outline beside it](docs/screenshots/02-page-xray.webp)

Switch on the **IMG** layer to tag every image: alt text present, decorative (`alt=""`) or missing.

![X-ray image layer showing which images have alt text](docs/screenshots/03-xray-image-alt-text.webp)

### Redirects

Every hop from the address the visitor typed to the page that finally loads: 301, 302, 307, 308, meta refresh and JavaScript redirects, loops and chains. A timing waterfall shows where the time goes, and the final response headers (status, content type, cache, HSTS, X-Robots-Tag, server) sit beside a plain verdict on what to fix.

![Redirect trail with two 301 hops, a timing waterfall and response headers](docs/screenshots/04-redirects.webp)

### Social Previews

How the link unfurls on Facebook, LinkedIn, X and Slack, drawn from the page's real `og:` and `twitter:` tags and share image. Discord, WhatsApp, iMessage and Pinterest get pass or fail checks, and a tag table shows every Open Graph value with its status. Share images smaller than 1200×630 are flagged with their actual size, and images over 600 KB get a WhatsApp warning.

![Social previews for Facebook, LinkedIn, X and Slack with an Open Graph tag table](docs/screenshots/05-social-previews.webp)

### Keywords

The main content of the page (the `<main>` element, the largest `<article>`, or the body with menus and footers stripped) broken into 1, 2, 3 and 4 word phrases. Bars slide between lengths. The **placement check** shows whether the top phrases appear in the title, H1, H2s, image alt text and meta description, because placement beats density.

![Keyword density bars and the placement check](docs/screenshots/06-keyword-density.webp)

### Word Cloud

Up to 70 of the page's strongest terms in a real spiral layout. Pick **Cloud, Circle, Heart, Star** or **Diamond**, switch vertical words on or off, shuffle the layout and download a branded **PNG** or **SVG**.

![Spiral word cloud with shape and download controls](docs/screenshots/07-word-cloud.webp)

### Light and dark themes

Light is the default. Switch the whole site to dark in Settings, or a single page with `theme="dark"`. Your accent color carries through both.

| Dark overview | Dark word cloud |
|---|---|
| ![Dark theme overview](docs/screenshots/08-dark-theme.webp) | ![Dark theme word cloud](docs/screenshots/09-dark-word-cloud.webp) |

### On a phone

Tabs wrap to two columns, charts stack and every control stays tappable.

<p align="center"><img src="docs/screenshots/12-mobile.webp" alt="The report on a phone screen" width="320"></p>

## Install

**Requirements:** WordPress 5.8 or newer and PHP 7.4 or newer, with the DOM and mbstring extensions (standard on almost every host).

### Option 1: upload the zip (recommended)

1. Download the plugin zip from [optimizationtheory.com](https://optimizationtheory.com/wp-content/uploads/seo-consultant-tools-1.2.0.zip) or from the [latest release](https://github.com/jourdanrombough/seo-consultant-tools/releases/latest). Use the zip attached to the release, not GitHub's "Source code" link.
2. In WordPress go to **Plugins → Add New Plugin → Upload Plugin**.
3. Choose the zip, click **Install Now**, then **Activate**.

### Option 2: upload by FTP or SFTP

1. Unzip the file.
2. Upload the `seo-consultant-tools` folder to `wp-content/plugins/`.
3. Activate it under **Plugins**.

### Option 3: WP-CLI

```bash
wp plugin install https://github.com/jourdanrombough/seo-consultant-tools/releases/latest/download/seo-consultant-tools.zip --activate
```

### Updating

Download the new zip and upload it the same way. WordPress will ask whether to replace the current version: choose **Replace current with uploaded**. Your settings are kept.

## Quick start in 5 minutes

1. **Activate** the plugin. A new **SEO Consultant Tools** menu appears in wp-admin.
2. Go to **SEO Consultant Tools → Settings** and set:
   - **Brand name** (shows as a badge on the report and on downloaded word clouds)
   - **Theme** (light or dark) and **accent color**
   - The **call to action** title, text, button label and link (usually your contact or booking page)
3. **Create a page**, for example "Free SEO Audit", and add the shortcode:

   ```
   [seo_consultant_tools]
   ```

   In the block editor use a **Shortcode** block. In the classic editor, paste it on its own line.
4. **Publish** the page and link it from your menu, footer or blog posts.
5. **Test it** with one of your own pages, then share a `?scan=` link with a prospect.

## Settings reference

**SEO Consultant Tools → Settings**

![Settings screen with theme, accent color, branding and call to action options](docs/screenshots/11-settings.webp)

| Setting | Default | What it does |
|---|---|---|
| **Theme** | Light | Light or dark report. Override per page with the shortcode. |
| **Accent color** | `#1a66c2` | Buttons, highlights, the score ring and the active tab. |
| **Brand name** | Your site title | Badge on the report and the label on downloaded word clouds. |
| **Eyebrow** | Free SEO report | The small label above the headline. |
| **Headline** | One URL. Five checks. One report. | The main heading of the tool. |
| **Intro line** | Paste any page to see... | The sentence under the headline. |
| **URL box placeholder** | example.com/page | The grey hint inside the address box. |
| **Show these tabs** | All five | Hide any module you don't want. Overview is always on. |
| **Call to action** | On | The box under every report. Set its title, text, button label and link. |
| **Scans per visitor** | 20 | Fresh scans each visitor can run per 10 minutes. 0 turns the limit off. Administrators are never limited. |
| **Credit link** | Off | Shows a small "Powered by SEO Consultant Tools" line. |

## Shortcode reference

```
[seo_consultant_tools]
```

| Attribute | Example | What it does |
|---|---|---|
| `theme` | `theme="dark"` | Light or dark on this page only |
| `accent` | `accent="#7c3aed"` | Accent color on this page only |
| `headline` | `headline="Free SEO audit"` | Replaces the headline |
| `eyebrow` | `eyebrow="For local businesses"` | Replaces the small label above the headline |
| `subhead` | `subhead="See what Google sees."` | Replaces the intro line |
| `url` | `url="example.com"` | Pre-fills the box and runs a scan as soon as the page loads |
| `width` | `width="content"` | `wide` (default) breaks out to 1240px; `content` stays inside your theme's column |

**Examples**

A dark, purple audit page for a niche landing page:

```
[seo_consultant_tools theme="dark" accent="#7c3aed" headline="Free SEO audit for dentists" eyebrow="Dental SEO"]
```

A case study that shows a live report of one page:

```
[seo_consultant_tools url="example.com/services" width="content"]
```

**Shareable links:** after any scan, the page address becomes `yourpage/?scan=example.com`. Opening that link runs the same scan for anyone. Results are cached for 10 minutes, so repeat opens are instant.

## The Intelligence Center

**SEO Consultant Tools → Intelligence Center** runs the same report inside wp-admin, so you can audit a prospect's page during a call without touching your public site. It respects your theme and accent settings and is available to anyone who can edit posts.

![The Intelligence Center running a scan inside wp-admin](docs/screenshots/10-intelligence-center.webp)

## Playbook: turning scans into clients

1. **Give the page a job.** Name it after what your prospects search for ("Free SEO Audit", "Website SEO Checker") and add a sentence about who you help above the tool.
2. **Point the call to action at a booking page**, not a generic contact form. "Book a free 15 minute review" converts better than "Contact us".
3. **Send scans before discovery calls.** Run the prospect's homepage, copy the `?scan=` link and include it in your email: "I ran a quick check of your site. Here's what I found."
4. **Use the X-ray on screen shares.** Full screen mode with the heading boxes makes structure problems obvious to non-technical owners.
5. **Download the word cloud** for proposals and social posts. It's branded with your name.
6. **Link the tool from blog posts** about redirects, Open Graph, headings and keyword density, so readers can check their own site.

## How the score works

Every scan runs about 20 checks. Each has a weight from 1 to 3 and a status of **pass** (full points), **warn** (half) or **fix** (none). The score is the weighted percentage. Highlights:

| Area | Checks |
|---|---|
| Redirects | No loop, at most one hop, final status 200, HTTPS, server response time |
| Page X-Ray | Title present and under about 580px, meta description length, exactly one H1, H2s present, heading levels in order, image alt text, noindex, canonical, viewport, language, structured data |
| Social | `og:title`, `og:description`, share image present and at least 1200×630, `twitter:card` |
| Keywords | Main content length, top phrase in title or H1, top phrases in H2s or alt text, over-repeated words |

## Privacy, security and performance

- **No data leaves your site** except the request to the page being scanned. Nothing is sent to the plugin author or any analytics, API or tracking service.
- **Safe fetching.** Scans use `wp_safe_remote_get`, which refuses private and local network addresses, so the scanner can't be pointed at your internal network.
- **Rate limited.** Each visitor gets a configurable number of fresh scans per 10 minutes. The counter is keyed to a hash of the IP address and expires on its own.
- **Cached.** Results and X-ray HTML are cached for 10 minutes per URL.
- **Light on your pages.** The script and styles only load on pages that use the shortcode, and a scan only runs when someone asks for one.
- **Sandboxed X-ray.** The scanned page is shown in a sandboxed frame with every script and event handler removed.
- **Clean uninstall.** Deleting the plugin removes its settings and cached scans.

## FAQ

<details>
<summary><b>Is it really white label?</b></summary>

Yes. You control the brand name, colors, headline, intro, placeholder and call to action. The credit line is off by default.
</details>

<details>
<summary><b>Do I need an API key or an SEO data subscription?</b></summary>

No. All checks run from your own WordPress server.
</details>

<details>
<summary><b>Can it scan any website?</b></summary>

Any public web page. Sites behind strong bot protection (some Cloudflare and Akamai setups) may turn the scanner away, and the report says so.
</details>

<details>
<summary><b>Why does the X-ray look different from the live site?</b></summary>

The X-ray renders the raw HTML with JavaScript switched off, which is what Google reads on its first pass. Anything that only appears after scripts run will be missing, and that is useful to know.
</details>

<details>
<summary><b>Can I use it on client sites?</b></summary>

Yes. It's GPL licensed, so you can install it on as many sites as you like.
</details>

<details>
<summary><b>Does it work with page builders?</b></summary>

Yes. Use a shortcode element or widget in Elementor, Divi, Beaver Builder, Live Composer, WPBakery or any builder that renders shortcodes.
</details>

<details>
<summary><b>Will it slow down my site?</b></summary>

No. Assets load only on pages with the shortcode, and scans run on demand.
</details>

## Troubleshooting

| Problem | Fix |
|---|---|
| **"The scan did not finish"** | Your host may block outgoing requests or have a short PHP timeout. Ask your host to allow outgoing HTTPS requests, or raise `max_execution_time` to 30 seconds or more. |
| **"That site's bot protection turned our scanner away"** | The scanned site is blocking automated requests. Try another page, or ask the site owner to allow it. |
| **"You have run a lot of scans in a short time"** | The visitor hit the rate limit. Raise **Scans per visitor** in Settings, or set it to 0. Administrators are never limited. |
| **Scans fail only for logged-in users** | A page cache may be serving an old security nonce. The plugin retries automatically; if it persists, exclude the tool page from caching. |
| **X-ray is blank or shows a loading screen** | Some themes hide the page until their scripts run. The X-ray switches off most known loading screens; if yours is new, open an issue with the URL. |
| **The tool is too wide or too narrow** | Add `width="content"` to stay inside your theme's column, or use a full-width page template for the wide layout. |
| **Fonts look different from the screenshots** | The plugin uses your theme's fonts and system fonts. It never loads fonts from a third party. |
| **Shortcode shows as plain text** | Use a Shortcode block, or make sure your builder element renders shortcodes. |

Still stuck? [Open an issue](https://github.com/jourdanrombough/seo-consultant-tools/issues) with your WordPress version, PHP version and the URL you scanned.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License and credits

GPL-2.0-or-later. See [LICENSE](LICENSE).

Built by [Jourdan Rombough](https://www.linkedin.com/in/jourdanrombough/) at [Optimization Theory](https://optimizationtheory.com/), an SEO and web visibility consultancy.
