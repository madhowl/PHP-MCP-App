<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use Twig\Environment;
use Twig\Loader\FilesystemLoader;
use Monolog\Logger;
use Monolog\Handler\StreamHandler;

// Инициализация логгера (PSR-3)
$logger = new Logger('app');
$handler = new StreamHandler(__DIR__ . '/../logs/app.log', Logger::DEBUG);
$logger->pushHandler($handler);

// Инициализация Twig
$loader = new FilesystemLoader(__DIR__ . '/../templates');
$twig = new Environment($loader, [
    'cache' => __DIR__ . '/../var/cache/twig',
    'debug' => true,
    'auto_reload' => true,
]);

// Добавление глобальных переменных
$twig->addGlobal('app_name', 'PHP MCP App');
$twig->addGlobal('base_url', '/');
$twig->addGlobal('current_year', date('Y'));

// Простой роутинг
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$method = $_SERVER['REQUEST_METHOD'];

$logger->info('Request', ['method' => $method, 'uri' => $requestUri]);

try {
    switch ($requestUri) {
        case '/':
            $controller = new \App\Controller\HomeController($twig, $logger);
            echo $controller->index();
            break;
        case '/about':
            $controller = new \App\Controller\HomeController($twig, $logger);
            echo $controller->about();
            break;
        case '/docs':
        case '/documentation':
            $controller = new \App\Controller\DocumentationController($twig, $logger);
            echo $controller->index();
            break;
        default:
            http_response_code(404);
            echo $twig->render('pages/404.html.twig', ['uri' => $requestUri]);
    }
} catch (Throwable $e) {
    $logger->error($e->getMessage(), ['exception' => $e]);
    http_response_code(500);
    echo $twig->render('pages/500.html.twig', ['error' => $e->getMessage()]);
}
