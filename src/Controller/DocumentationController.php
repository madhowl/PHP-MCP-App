<?php

declare(strict_types=1);

namespace App\Controller;

use Twig\Environment;
use Psr\Log\LoggerInterface;

/**
 * Контроллер документации
 */
class DocumentationController
{
    public function __construct(
        private Environment $twig,
        private LoggerInterface $logger
    ) {
    }

    /**
     * Страница документации
     */
    public function index(): string
    {
        $this->logger->info('DocumentationController::index() вызван');
        
        return $this->twig->render('pages/documentation.html.twig', [
            'title' => 'Документация',
            'page' => 'documentation',
            'tools' => $this->getToolsList(),
            'dependencies' => $this->getDependencies(),
            'examples' => $this->getExamples()
        ]);
    }

    /**
     * Список инструментов MCP
     */
    private function getToolsList(): array
    {
        return [
            'PHP' => [
                ['name' => 'php_lint', 'desc' => 'Проверка синтаксиса PHP'],
                ['name' => 'php_run', 'desc' => 'Запуск PHP скрипта'],
                ['name' => 'php_cs_fixer', 'desc' => 'Форматирование (PSR-12)'],
                ['name' => 'phpunit', 'desc' => 'Запуск тестов'],
                ['name' => 'phpstan', 'desc' => 'Статический анализ'],
                ['name' => 'composer', 'desc' => 'Composer команды'],
                ['name' => 'php_info', 'desc' => 'Информация о PHP'],
            ],
            'Twig' => [
                ['name' => 'twig_render', 'desc' => 'Рендеринг шаблона'],
                ['name' => 'twig_lint', 'desc' => 'Проверка синтаксиса'],
                ['name' => 'twig_create', 'desc' => 'Создание шаблона'],
            ],
            'Bootstrap 5' => [
                ['name' => 'bootstrap_component', 'desc' => '10 компонентов: navbar, card, modal, alert, table, form, pagination, tabs, accordion, carousel'],
                ['name' => 'bootstrap_layout', 'desc' => 'Создание layout (light/dark/custom)'],
            ],
            'PSR' => [
                ['name' => 'psr_logger', 'desc' => 'PSR-3 логгер (Monolog)'],
                ['name' => 'psr_http_client', 'desc' => 'PSR-7/PSR-18 HTTP клиент (Guzzle)'],
                ['name' => 'psr_container', 'desc' => 'PSR-11 DI контейнер'],
            ],
            'Файлы' => [
                ['name' => 'file_read', 'desc' => 'Чтение файла'],
                ['name' => 'file_write', 'desc' => 'Запись файла'],
                ['name' => 'file_list', 'desc' => 'Список файлов'],
                ['name' => 'generate_class', 'desc' => 'Генерация PSR-12 класса'],
            ],
        ];
    }

    /**
     * Composer зависимости
     */
    private function getDependencies(): array
    {
        return [
            'Основные' => [
                ['name' => 'twig/twig', 'version' => '^3.0', 'desc' => 'Шаблонизатор'],
                ['name' => 'monolog/monolog', 'version' => '^3.0', 'desc' => 'Логгер (PSR-3)'],
                ['name' => 'psr/log', 'version' => '^3.0', 'desc' => 'PSR-3 интерфейс'],
                ['name' => 'psr/http-message', 'version' => '^2.0', 'desc' => 'PSR-7 сообщения'],
                ['name' => 'psr/http-client', 'version' => '^1.0', 'desc' => 'PSR-18 клиент'],
                ['name' => 'guzzlehttp/guzzle', 'version' => '^7.0', 'desc' => 'HTTP клиент'],
                ['name' => 'symfony/var-dumper', 'version' => '^6.0', 'desc' => 'Отладка переменных'],
            ],
            'Разработка' => [
                ['name' => 'phpunit/phpunit', 'version' => '^10.0', 'desc' => 'Тестирование'],
                ['name' => 'phpstan/phpstan', 'version' => '^1.10', 'desc' => 'Статический анализ'],
                ['name' => 'friendsofphp/php-cs-fixer', 'version' => '^3.0', 'desc' => 'Автоформатирование (PSR-12)'],
                ['name' => 'squizlabs/php_codesniffer', 'version' => '^3.7', 'desc' => 'Проверка стандартов'],
            ],
        ];
    }

    /**
     * Примеры использования
     */
    private function getExamples(): array
    {
        return [
            [
                'title' => 'Генерация класса',
                'category' => 'PHP',
                'code' => 'generate_class: name=UserService, namespace=App\\Service'
            ],
            [
                'title' => 'Bootstrap компонент',
                'category' => 'Bootstrap 5',
                'code' => 'bootstrap_component: component=modal, id=userModal, title=Редактирование'
            ],
            [
                'title' => 'Twig шаблон',
                'category' => 'Twig',
                'code' => 'twig_create: name=contact, type=page, extends=layouts/base.html.twig'
            ],
            [
                'title' => 'PSR логгер',
                'category' => 'PSR',
                'code' => 'psr_logger: name=api, level=debug, file=logs/api.log'
            ],
            [
                'title' => 'HTTP запрос',
                'category' => 'PSR',
                'code' => 'psr_http_client: method=GET, url=https://api.example.com/users'
            ],
            [
                'title' => 'Проверка синтаксиса',
                'category' => 'PHP',
                'code' => 'php_lint: file=src/Service/FrontService.php'
            ],
        ];
    }
}
