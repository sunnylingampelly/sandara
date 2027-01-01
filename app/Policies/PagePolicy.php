<?php

namespace App\Policies;

/**
 * Any page can be deleted. When a page the site links to (about, legal, brand guidelines)
 * is deleted or unpublished, HandleInertiaRequests hides its links and its address
 * returns 404, so nothing on the public site breaks.
 */
class PagePolicy extends ContentPolicy {}
