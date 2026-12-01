# Winter Glow — Interactive Theme Demo

A browser-based demonstration of the Winter Glow WordPress theme by FD Code Studio. It includes the original company profile design, sample content, responsive navigation, and a locally interactive administration interface.

## Explore the demo

Open `index.html` on a static web server, or deploy this directory to GitHub Pages. Select **Admin demo** on the public site to explore the administration interface.

| Demo sign-in | Value |
| --- | --- |
| Username | `admin` |
| Password | `smile` |

These credentials are for the browser demonstration only; they are not a security boundary or a real WordPress account.

## Features

- Ten configurable homepage sections, responsive navigation, banner and testimonial sliders, FAQs, footer buttons, and blog and post views.
- Section visibility and settings, custom content creation and editing, draft and publication states, and trash management.
- Media selection and local image uploads, icon selection, navigation menu editing, and a Customizer with live preview.
- Demo content import, local license status simulation, and comment moderation.

Uploaded images are resized to a maximum edge of 1200 pixels and encoded as lossless PNG. Repeated identical uploads reuse a bounded in-memory processing cache. Changes are saved in this browser using local storage. Clear the site's browser storage to restore the initial demo data. No changes are sent to a server or shared with other visitors.

### Licensing demonstration

Use `DEMO-WINTERGLOW` to simulate an active license or `DEMO-EXPIRED` to preview the inactive display. No actual license is issued or validated. WhatsApp and feedback interactions are local demonstrations rather than messages sent to historical contact addresses.

## Deploy

Publish the contents of this directory as a static GitHub Pages site. There is no build step, PHP runtime, database, or backend to configure. All application routes and assets use relative paths so the demo can be hosted under a repository subdirectory.

For local use, run a static web server in this directory, for example `python -m http.server 8000`, and open `http://localhost:8000/`.

## Scope

The public-facing layout uses the theme's original Bootstrap, Splide, CSS, and interaction script. The administration screens reproduce the theme's principal content and customization workflows using browser-side state; they are not the WordPress core dashboard, block editor, media service, or licensing backend. Google Fonts and Font Awesome retain their original CDN references. Image assets are resized and encoded as WebP for this demonstration. See [third-party notices](THIRD_PARTY_NOTICES.md) for asset rights and dependencies.
