<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Пример Unit теста
 */
class ExampleTest extends TestCase
{
    public function testExample(): void
    {
        $this->assertTrue(true);
    }
    
    public function testStringConcatenation(): void
    {
        $this->assertSame('Hello, World!', 'Hello' . ', ' . 'World!');
    }
}
