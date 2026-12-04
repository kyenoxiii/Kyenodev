<?php

namespace Tests\Feature;

use Tests\TestCase;

class IntroVideoTest extends TestCase
{
    public function test_video_endpoint_supports_byte_range_requests(): void
    {
        $size = filesize(public_path('Images/1.mp4'));

        $response = $this->withHeader('Range', 'bytes=100-199')
            ->get(route('intro-video'));

        $response->assertStatus(206)
            ->assertHeader('Accept-Ranges', 'bytes')
            ->assertHeader('Content-Range', "bytes 100-199/{$size}")
            ->assertHeader('Content-Length', '100');
    }
}
