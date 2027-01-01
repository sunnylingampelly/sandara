<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

/**
 * Editable page content. The About page is a neutral starting draft for Sandara to rewrite,
 * and the legal pages must be reviewed by the company's legal adviser before launch.
 */
class PageSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            'about' => [
                'title' => 'About SANDARA Aung Co., Limited',
                'summary' => 'SANDARA Aung Co., Limited is a Hong Kong agricultural trading and food supply company serving wholesale buyers, distributors and food businesses around the world.',
                'body' => <<<'MD'
## Who we are

SANDARA Aung Co., Limited is a trading company registered in Hong Kong, with its office in Sheung Wan. We connect growers, processors and food businesses with the buyers who need reliable supply, and work with importers, wholesalers, distributors and manufacturers who value consistent quality and clear communication.

## What we do

- **Sourcing** of agricultural commodities, spices, seafood and packaged foods
- **Quality control**: grading, cleaning and packing to agreed specifications
- **Trade support**: quotations, documentation and shipping coordination
- **Long-term supply** partnerships with importers, distributors and retailers

## How we work

Every order starts with a conversation. Tell us the product, grade, quantity and destination, and our team will confirm availability, packaging, price and lead time in a written quotation.

## Our values

- **Integrity**: honest dealings with suppliers and buyers
- **Quality**: careful sourcing, grading and packing
- **Reliability**: realistic commitments, delivered on time
- **Partnership**: relationships built for the long term
MD,
            ],
            'brand-guidelines' => [
                'title' => 'Brand guidelines',
                'summary' => 'How to use the SANDARA Aung Co., Limited name, logo and colours in partner materials, packaging and media.',
                'body' => <<<'MD'
## Using our brand

Partners, distributors and media may use the SANDARA Aung Co., Limited name and logo to refer to our company and products. Please follow these guidelines.

- Use the official logo files supplied by SANDARA Aung Co., Limited. Do not redraw, stretch, recolour or add effects to the logo.
- Leave clear space around the logo equal to at least the height of the letter "S" in the wordmark.
- Write the company name as **SANDARA Aung Co., Limited**.
- Do not use our brand in a way that suggests endorsement without written approval.

## Colours

| Colour | Hex |
| --- | --- |
| Forest green | #1B4332 |
| Leaf green | #40916C |
| Harvest gold | #D4A843 |
| Cream | #F8F7F2 |

## Requests

For high-resolution logo files, packaging artwork or media enquiries, please contact us.
MD,
            ],
            'privacy-policy' => [
                'title' => 'Privacy policy',
                'summary' => 'How SANDARA Aung Co., Limited collects, uses and protects personal information submitted through sandara.hk.',
                'body' => <<<'MD'
## Information we collect

When you send an enquiry, quotation request or callback request, we collect the details you enter, such as your name, company, email address, phone number, country and message. We also record basic technical information (IP address, browser type and the page you submitted from) to protect the website against abuse.

## How we use it

We use your information only to reply to your request, prepare quotations, arrange callbacks and keep a record of our business communication with you. We do not sell your information.

## Who can see it

Your request is seen by authorised SANDARA Aung Co., Limited staff. Our email and hosting providers process data on our behalf.

## How long we keep it

We keep enquiry records for as long as needed for business and legal purposes, and then delete them.

## Your rights

You can ask us to see, correct or delete the personal information we hold about you by contacting us using the details on the Contact page.

## Cookies

See our cookie policy for information about cookies used on this website.
MD,
            ],
            'terms-and-conditions' => [
                'title' => 'Terms and conditions',
                'summary' => 'Terms for using sandara.hk.',
                'body' => <<<'MD'
## Website content

Product information on this website is provided for general guidance. Specifications, grades, packaging, availability and prices are confirmed only in a written quotation or contract from SANDARA Aung Co., Limited.

## No online sales

This website does not sell products online or take payments. Orders are agreed directly with our sales team.

## Intellectual property

The SANDARA Aung Co., Limited name, logos, photographs and text on this website belong to SANDARA Aung Co., Limited or its licensors. Do not reuse them without permission, except as described in our brand guidelines.

## Links

Links to other websites are provided for convenience. We are not responsible for their content.

## Changes

We may update these terms from time to time. The latest version is always published on this page.
MD,
            ],
            'cookie-policy' => [
                'title' => 'Cookie policy',
                'summary' => 'Which cookies this website uses and why.',
                'body' => <<<'MD'
## Essential cookies

This website uses a small number of essential cookies to keep the site secure, remember your session while you complete a form and protect against spam. These cookies do not track you across other websites.

| Cookie | Purpose |
| --- | --- |
| `sandara-session` | Keeps your session while you browse and submit forms |
| `XSRF-TOKEN` | Protects forms against cross-site request forgery |

## Analytics

If we add analytics in the future, we will update this page and ask for your consent where the law requires it.

## Managing cookies

You can delete or block cookies in your browser settings. Blocking essential cookies may stop the enquiry forms from working.
MD,
            ],
        ];

        foreach ($pages as $slug => $page) {
            Page::query()->firstOrCreate(['slug' => $slug], [...$page, 'is_published' => true]);
        }
    }
}
