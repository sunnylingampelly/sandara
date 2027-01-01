# Sandara website (sandara.hk)

Public website and admin for Sandara. It is a product catalogue for an agricultural trading and food supply business. Visitors send product enquiries, quotation requests and callback requests. There is no cart or checkout.

**Stack:** Laravel 12 (PHP 8.3) · MySQL 8 · Inertia 2 with server-side rendering · React 19 · TypeScript · Tailwind CSS 4 · Vite 6.

## Local setup

```bash
composer install
npm ci
cp .env.example .env
php artisan key:generate
```

Create the database and a user, then enter them in `.env`:

```sql
CREATE DATABASE sandara_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sandara'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL ON sandara_db.* TO 'sandara'@'localhost';
```

Then load the data and build:

```bash
php artisan migrate --seed   # admin user, sample catalogue, pages, demo enquiries (local only)
php artisan storage:link
npm run build                # client and SSR bundles
```

To run locally, start these three processes, each in its own terminal:

```bash
php artisan serve
php artisan queue:work       # sends enquiry e-mails (QUEUE_CONNECTION=database)
php artisan inertia:start-ssr
```

For hot reload, run `npm run dev` instead of `npm run build`. Stop it before testing the production build: while `public/hot` exists, Laravel loads assets from the dev server.

### Admin accounts

The admin is at `/admin`. Seeding creates one super admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. If no password is set, a random one is generated and printed once; change it after first sign-in. In `local` the defaults are:

| Role | Email | Password |
|---|---|---|
| Super admin | admin@sandara.test | Sandara2027 |
| Editor (content only, local only) | editor@sandara.test | Sandara2027 |
| Sales (enquiries only, local only) | sales@sandara.test | Sandara2027 |

## Roles

| Ability | super_admin | admin | editor | sales |
|---|---|---|---|---|
| Content (products, brands, pages, team…) | ✓ | ✓ | ✓ | |
| Enquiries | ✓ | ✓ | | ✓ |
| Site settings | ✓ | ✓ | | |
| Users | ✓ | | | |

## Configuration

| Variable | Purpose |
|---|---|
| `MEDIA_DISK` | `public` (local) or `s3` (production; any S3-compatible store) |
| `AWS_*`, `AWS_ENDPOINT`, `AWS_URL` | Bucket credentials when `MEDIA_DISK=s3` |
| `ENQUIRY_NOTIFY_EMAILS` | Comma-separated addresses copied on every new enquiry |
| `MAIL_*` | Outgoing mail. The default `log` writes mail to `storage/logs` |
| `INERTIA_SSR_ENABLED`, `INERTIA_SSR_URL` | Server-side rendering (default port 13714) |

Phone numbers, WhatsApp, e-mail, social links, homepage text and SEO defaults are edited in **Admin → Settings**. The WhatsApp button appears only after a number is entered there.

## Production checklist

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://sandara.hk`, `MAIL_FROM_ADDRESS` on a sandara.hk mailbox.
- `composer install --no-dev -o`, `npm ci && npm run build`, `php artisan migrate --force`, `php artisan optimize`.
- Keep `queue:work` and `inertia:start-ssr` running under a process supervisor.
- `robots.txt` blocks all crawlers unless `APP_ENV=production`. The sitemap is at `/sitemap.xml`.

## Tests

The tests run against a separate MySQL database, `sandara_test` (see `phpunit.xml`):

```bash
php artisan test
npx tsc --noEmit
```

## Content Sandara still needs to supply

The site runs with neutral placeholders so nothing unconfirmed is published. Empty sections stay out of the menus until they have content.

- **Logo:** `public/images/sandara-mark.svg` is a placeholder.
- **Contact details:** phone, email, WhatsApp, hours and social links. Enter them in Admin → Settings; each one appears only once it is filled in.
- **Company identity:** the registered name (San Dara Aung Company Limited) and the Hong Kong registered office (No. 5, 17/F, Strand 50, 50 Bonham Strand, Sheung Wan) come from the business registration certificate and are preset in Settings. The time zone and the location used for structured data are in `config/sandara.php`.
- **Products:** the 28 seeded products in 5 categories are generic sample data (`CatalogSeeder`). Replace them with the real catalogue.
- **Company content:** brands, team, certificates, achievements, offices, gallery photos and press releases all start empty.
- **Copy:** the About page and homepage text are neutral drafts. Rewrite them in the admin.
- **Legal pages:** privacy, terms and cookies need a legal review.
