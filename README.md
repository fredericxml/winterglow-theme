# Winter Glow

Winter Glow is a modular WordPress theme for company profile websites, developed by FD Code Studio in 2022. It combines a responsive homepage, dashboard-managed content sections, automated demo content setup, and a client for commercial software licensing.

![Winter Glow homepage preview](screenshot.jpg)

## Features

- Ten configurable homepage sections: banner, about us, services, products, fact numbers, frequently asked questions, team, clients, testimonials, and contact.
- Configuration-driven content management using WordPress custom post types, section settings, and post metadata.
- Automatic demo content setup with a homepage, blog, navigation, images, and sample section content.
- Manual demo import that reuses recognized content and restores missing demo items.
- WordPress Customizer controls for the color scheme, navigation bar, call-to-action button, and copyright text.
- Configurable WhatsApp contact and scroll-to-top buttons, responsive navigation, and image sliders.
- Native WordPress pages, posts, featured images, and comments.
- License activation, a 30-day trial, license status and domain checks, and REST callbacks for remote license synchronization.

## Requirements

| Component | Requirement |
| --- | --- |
| WordPress | A working WordPress installation with its database and REST API; the original theme metadata lists WordPress 5.7 as the tested version. |
| PHP | 7.3 or later, as specified in the theme metadata. Use a supported PHP release and verify compatibility before deployment. |
| Media | Writable WordPress uploads directory and image processing support for demo import. |
| Licensing | A compatible external HTTPS licensing service for activation and synchronization. |

The original compatibility declarations are historical; they do not establish compatibility with every newer WordPress or PHP release. Use a staging installation before deploying to a live website.

## Installation

1. Download or clone the repository and place its contents in `wp-content/themes/winterglow/`. The theme's `style.css` and `functions.php` must be directly inside that directory. Alternatively, upload a ZIP containing the `winterglow` theme directory through **Appearance → Themes → Add New → Upload Theme**.
2. Activate **Winter Glow** under **Appearance → Themes**.
3. Open the WordPress dashboard as an administrator. On the first eligible admin request, the theme imports its demo content automatically.
4. Visit the homepage and check the menu, logo, and section content. Use the relevant dashboard content menus to customize the sample data.
5. Open **Winter Glow → Settings** to enable or disable sections and configure footer controls. Use **Appearance → Customize** to adjust the navigation, colors, and copyright text.

No separate licensing-server plugin is installed on the theme's WordPress instance as part of this repository. A frontend build step is not required. The theme bundles Bootstrap and Splide and loads Google Fonts and Font Awesome from external CDNs.

### Demo content

Use **Winter Glow → Starter Contents** for manual import. The importer creates missing recognized demo objects and preserves edits to existing recognized content, but may reset homepage, navigation, theme, and section settings. Older demo items without identifying metadata may not be recognized, and existing duplicates are not automatically deleted.

Use a fresh installation for the demo or back up the database and uploads first. A partial import can be retried; it is not automatically rolled back. If the first import fails, review the admin notice and retry through **Starter Contents** after resolving the cause. An abruptly terminated PHP process can leave the import lock in place. If an import remains blocked, have the site administrator verify that no import is running before clearing the `wing_starter_import_lock` option.

### Licensing configuration

The theme includes a licensing client, not a license-issuing service. For licensed deployments, configure the following constants in the site's `wp-config.php`, before WordPress loads:

```php
define( 'WING_LICENSE_SERVER_URL', 'https://licenses.example.com/' );
define( 'WING_SPECIAL_SECRET_KEY', 'replace-with-your-configured-secret' );
```

The values above are illustrative. Use an HTTPS endpoint and the secret supplied by the operator of the compatible licensing service. Keep the actual secret outside the theme repository. The configuration must match the server's API and callback authentication settings. Without valid configuration, remote activation requests cannot proceed.

Activate a valid license through **Winter Glow → License**. The client retrieves and stores license status, expiration, key, email, and registered domains in the local WordPress database. The theme uses those values to determine whether a license is active for the current site. Installations without local license data follow the built-in 30-day trial; the Theme Guard applies visual restrictions when the trial expires or a license is not valid.

The external service must support the legacy `slm_activate` and `slm_check` actions. The client also exposes two authenticated WordPress REST callbacks for updates from the server:

| Method | Route (under the site's REST API base) | Purpose |
| --- | --- | --- |
| POST | `flm/v1/update-license` | Synchronize license status, expiry, email, and registered domains. |
| POST | `flm/v1/remove-domain` | Clear the local license when the corresponding domain is removed. |

The routes use the configured shared secret. The legacy outbound API includes credentials in query parameters, so the service and its proxies must avoid recording sensitive query strings. Use verified HTTPS on both sites. Do not commit actual keys, database exports, or site configuration files.

## User documentation

[Winter Glow user guide (Indonesian, PDF)](docs/user-guide-id.pdf) — the original v1.0 manual from 5 May 2022, covering dashboard settings, the ten homepage sections, customization, navigation, and demo content import. Historical contact values in screenshots have been omitted. The manual predates licensing integration and the current importer; follow the installation, demo content, and licensing instructions above for the current implementation.

## Project structure

```text
winterglow/
├── assets/                # CSS, JavaScript, and theme images
├── custom-templates/      # Company profile homepage template
├── docs/                 # Original Indonesian user guide
├── inc/
│   ├── custom-sections/   # Section configuration, content types, and admin forms
│   ├── customizer/        # WordPress Customizer controls and generated CSS
│   ├── theme-core/        # Dashboard, settings, licensing client, and Theme Guard
│   ├── functions.php     # Module loader
│   └── helper-functions.php
├── starter-contents/      # Demo content importer and sample images
├── template-parts/        # Reusable template fragments
├── functions.php          # Theme initialization and asset registration
├── style.css              # WordPress theme metadata
└── screenshot.jpg         # Homepage preview
```

The root also contains the standard WordPress templates for pages, posts, the blog index, comments, and 404 responses.

## Technology

PHP, WordPress APIs, JavaScript, jQuery (provided by WordPress), CSS, Bootstrap 5.1.3, Splide 4.0.1, and Font Awesome 6.1.1. The application uses the WordPress data model rather than a separate database schema. See [third-party notices](THIRD_PARTY_NOTICES.md) for dependency and asset information.

## Project status and rights

Winter Glow is a historical software project from 2022. Its original interface includes Indonesian dashboard text. The screenshot shows the bundled demo design, not a guarantee of a currently hosted service. The original support and licensing contact details may no longer be operational.

FD Code Studio is credited as the original theme author. Third-party components retain their respective licenses; their notices do not grant a license to the theme as a whole. No general redistribution license is declared for the theme here. Obtain the applicable permission before redistributing the theme or its demo assets.
