<?php

return [
    /*
    | Disk used for uploaded media. "public" stores under storage/app/public
    | (run `php artisan storage:link`). Use "s3" in production with any
    | S3-compatible object storage (AWS S3, Cloudflare R2, DigitalOcean Spaces, MinIO).
    */
    'media_disk' => env('MEDIA_DISK', 'public'),

    /* Maximum upload sizes in kilobytes. */
    'max_image_kb' => (int) env('MAX_IMAGE_KB', 5120),
    'max_document_kb' => (int) env('MAX_DOCUMENT_KB', 10240),

    /* Longest edge, in pixels, that uploaded raster images are reduced to. */
    'image_max_edge' => (int) env('IMAGE_MAX_EDGE', 2000),

    /* Extra inboxes that receive new-enquiry alerts (comma-separated). */
    'enquiry_notify_emails' => array_values(array_filter(array_map('trim', explode(',', (string) env('ENQUIRY_NOTIFY_EMAILS', ''))))),

    /* Public enquiry form throttle: attempts per minute per IP. */
    'enquiry_rate_limit' => (int) env('ENQUIRY_RATE_LIMIT', 5),

    /*
    | Where the company is based. Used for the local-time clock, structured data
    | for search engines and the "Based in" line on the About page.
    */
    'timezone' => 'Asia/Hong_Kong',
    'timezone_label' => 'HKT',
    'utc_offset' => 'UTC+8',
    'locality' => 'Sheung Wan',
    'region' => 'Hong Kong',
    'country_code' => 'HK',
];
