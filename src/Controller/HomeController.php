<?php

declare(strict_types=1);

namespace App\Controller;

use Twig\Environment;
use Psr\Log\LoggerInterface;

/**
 * Домашний контроллер
 */
class HomeController
{
    public function __construct(
        private Environment $twig,
        private LoggerInterface $logger
    ) {
    }

    /**
     * Главная страница
     */
    public function index(): string
    {
        $this->logger->info('HomeController::index() вызван');
        
        return $this->twig->render('pages/home.html.twig', [
            'title' => 'Главная',
            'page' => 'home',
            'features' => [
                ['name' => 'MCP Server', 'icon' => '⚡', 'desc' => 'Model Context Protocol поддержка'],
                ['name' => 'Twig Templates', 'icon' => '🌿', 'desc' => 'Шаблоны Twig'],
                ['name' => 'PSR Standards', 'icon' => '📦', 'desc' => 'PSR-4, PSR-3, PSR-7'],
                ['name' => 'Bootstrap 5', 'icon' => '🎨', 'desc' => 'UI фреймворк'],
            ]
        ]);
    }

    /**
     * Страница "О проекте"
     */
    public function about(): string
    {
        $this->logger->info('HomeController::about() вызван');
        
        return $this->twig->render('pages/about.html.twig', [
            'title' => 'О проекте',
            'page' => 'about'
        ]);
    }
}
