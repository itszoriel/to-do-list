<?php

namespace Tests\Feature;

use Tests\TestCase;

class HomePageTest extends TestCase
{
    public function test_the_home_page_serves_the_react_app(): void
    {
        // Skip the Vite manifest so the test does not need `npm run build` first.
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('<div id="app"></div>', escape: false);
    }
}
