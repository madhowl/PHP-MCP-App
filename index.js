#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { execSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';

// Конфигурация
const WORKSPACE_ROOT = process.env.WORKSPACE_ROOT || process.cwd();

// === PHP Инструменты ===

const phpTools = {
  'php_lint': {
    description: 'Проверка синтаксиса PHP файла (php -l)',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к PHP файлу' }
      },
      required: ['file']
    },
    handler: async (args) => {
      const filePath = resolve(WORKSPACE_ROOT, args.file);
      if (!existsSync(filePath)) {
        return { error: `Файл не найден: ${filePath}` };
      }
      try {
        const result = execSync(`php -l "${filePath}"`, { encoding: 'utf-8' });
        return { success: true, output: result.trim() };
      } catch (error) {
        return { success: false, output: error.stdout || error.message };
      }
    }
  },

  'php_run': {
    description: 'Запуск PHP скрипта',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к PHP файлу' },
        args: { type: 'array', items: { type: 'string' }, description: 'Аргументы командной строки' }
      },
      required: ['file']
    },
    handler: async (args) => {
      const filePath = resolve(WORKSPACE_ROOT, args.file);
      if (!existsSync(filePath)) {
        return { error: `Файл не найден: ${filePath}` };
      }
      try {
        const cmdArgs = args.args ? args.args.map(a => `"${a}"`).join(' ') : '';
        const result = execSync(`php "${filePath}" ${cmdArgs}`, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  'php_cs_fixer': {
    description: 'Форматирование PHP кода через PHP CS Fixer',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к PHP файлу' },
        fix: { type: 'boolean', description: 'true для исправления, false для проверки', default: false }
      },
      required: ['file']
    },
    handler: async (args) => {
      const filePath = resolve(WORKSPACE_ROOT, args.file);
      if (!existsSync(filePath)) {
        return { error: `Файл не найден: ${filePath}` };
      }
      const mode = args.fix ? 'fix' : 'check';
      try {
        const result = execSync(`php vendor/bin/php-cs-fixer ${mode} "${filePath}" --diff`, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  'phpunit': {
    description: 'Запуск PHPUnit тестов',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к тесту или директории' },
        filter: { type: 'string', description: 'Фильтр по имени теста' },
        options: { type: 'string', description: 'Дополнительные опции' }
      },
      required: []
    },
    handler: async (args) => {
      try {
        let cmd = 'php vendor/bin/phpunit';
        if (args.file) cmd += ` "${resolve(WORKSPACE_ROOT, args.file)}"`;
        if (args.filter) cmd += ` --filter "${args.filter}"`;
        if (args.options) cmd += ` ${args.options}`;
        const result = execSync(cmd, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  'phpstan': {
    description: 'Статический анализ PHP кода через PHPStan',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Путь для анализа (по умолчанию src)' },
        level: { type: 'string', description: 'Уровень строгости (0-9)', default: '5' }
      },
      required: []
    },
    handler: async (args) => {
      try {
        const path = args.path ? resolve(WORKSPACE_ROOT, args.path) : WORKSPACE_ROOT;
        const level = args.level || '5';
        const result = execSync(`php vendor/bin/phpstan analyze "${path}" --level ${level}`, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  'composer': {
    description: 'Выполнение Composer команд',
    inputSchema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Composer команда (install, require, update, etc.)' },
        args: { type: 'array', items: { type: 'string' }, description: 'Аргументы команды' }
      },
      required: ['command']
    },
    handler: async (args) => {
      try {
        const cmdArgs = args.args ? args.args.join(' ') : '';
        const result = execSync(`composer ${args.command} ${cmdArgs}`, { encoding: 'utf-8', cwd: WORKSPACE_ROOT });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  'php_info': {
    description: 'Получить информацию о PHP окружении',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    },
    handler: async () => {
      try {
        const version = execSync('php -v', { encoding: 'utf-8' }).split('\n')[0];
        const extensions = execSync('php -m', { encoding: 'utf-8' }).split('\n').filter(e => e.trim());
        return {
          success: true,
          version,
          extensions
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  // === Twig Инструменты ===

  'twig_render': {
    description: 'Рендеринг Twig шаблона с данными',
    inputSchema: {
      type: 'object',
      properties: {
        template: { type: 'string', description: 'Путь к Twig шаблону относительно templates/' },
        data: { type: 'object', description: 'Данные для передачи в шаблон' }
      },
      required: ['template']
    },
    handler: async (args) => {
      const templatePath = resolve(WORKSPACE_ROOT, 'templates', args.template);
      if (!existsSync(templatePath)) {
        return { error: `Шаблон не найден: ${templatePath}` };
      }
      try {
        // Создаем временный PHP скрипт для рендеринга
        const tempScript = resolve(WORKSPACE_ROOT, 'var', 'render_temp.php');
        const varDir = dirname(tempScript);
        if (!existsSync(varDir)) {
          mkdirSync(varDir, { recursive: true });
        }
        
        const dataJson = JSON.stringify(args.data || {});
        const script = `<?php
require_once '${WORKSPACE_ROOT}/vendor/autoload.php';
use Twig\\Loader\\FilesystemLoader;
use Twig\\Environment;

\$loader = new FilesystemLoader('${WORKSPACE_ROOT}/templates');
\$twig = new Environment(\$loader, ['cache' => false, 'debug' => true]);
\$data = json_decode('${dataJson}', true);
echo \$twig->render('${args.template}', \$data ?? []);
`;
        writeFileSync(tempScript, script);
        const result = execSync(`php "${tempScript}"`, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.message };
      }
    }
  },

  'twig_lint': {
    description: 'Проверка синтаксиса Twig шаблона',
    inputSchema: {
      type: 'object',
      properties: {
        template: { type: 'string', description: 'Путь к Twig шаблону' }
      },
      required: ['template']
    },
    handler: async (args) => {
      const templatePath = resolve(WORKSPACE_ROOT, 'templates', args.template);
      if (!existsSync(templatePath)) {
        return { error: `Шаблон не найден: ${templatePath}` };
      }
      try {
        const content = readFileSync(templatePath, 'utf-8');
        // Простая проверка на базовый синтаксис
        const errors = [];
        
        // Проверка парных тегов
        const openBlocks = (content.match(/{%\s*block\s+(\w+)/g) || []).length;
        const closeBlocks = (content.match(/{%\s*endblock/g) || []).length;
        if (openBlocks !== closeBlocks) {
          errors.push(`Несовпадение block тегов: открыто ${openBlocks}, закрыто ${closeBlocks}`);
        }
        
        const openIf = (content.match(/{%\s*if/g) || []).length;
        const closeIf = (content.match(/{%\s*endif/g) || []).length;
        if (openIf !== closeIf) {
          errors.push(`Несовпадение if тегов: открыто ${openIf}, закрыто ${closeIf}`);
        }
        
        const openFor = (content.match(/{%\s*for/g) || []).length;
        const closeFor = (content.match(/{%\s*endfor/g) || []).length;
        if (openFor !== closeFor) {
          errors.push(`Несовпадение for тегов: открыто ${openFor}, закрыто ${closeFor}`);
        }
        
        if (errors.length > 0) {
          return { success: false, errors };
        }
        return { success: true, message: 'Синтаксис корректен' };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  'twig_create': {
    description: 'Создать Twig шаблон по типу',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Имя шаблона' },
        type: { type: 'string', description: 'Тип шаблона', enum: ['page', 'component', 'layout', 'partial'] },
        extends: { type: 'string', description: 'Шаблон для наследования' },
        blocks: { type: 'array', items: { type: 'string' }, description: 'Блоки для создания' }
      },
      required: ['name', 'type']
    },
    handler: async (args) => {
      const typeDirs = {
        page: 'pages',
        component: 'components',
        layout: 'layouts',
        partial: 'partials'
      };
      
      const dir = resolve(WORKSPACE_ROOT, 'templates', typeDirs[args.type] || 'pages');
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      
      const filePath = join(dir, `${args.name}.html.twig`);
      
      let content = '';
      if (args.extends) {
        content += `{% extends '${args.extends}' %}\n\n`;
      }
      
      if (args.blocks && args.blocks.length > 0) {
        for (const block of args.blocks) {
          content += `{% block ${block} %}\n    {# TODO: Implement ${block} #}\n{% endblock %}\n\n`;
        }
      } else {
        content += `{% block content %}\n    {# TODO: Implement content #}\n{% endblock %}\n`;
      }
      
      writeFileSync(filePath, content, 'utf-8');
      return { success: true, file: filePath };
    }
  },

  // === Bootstrap 5 Инструменты ===

  'bootstrap_component': {
    description: 'Сгенерировать Bootstrap 5 компонент',
    inputSchema: {
      type: 'object',
      properties: {
        component: { 
          type: 'string', 
          description: 'Тип компонента',
          enum: ['navbar', 'card', 'modal', 'alert', 'table', 'form', 'pagination', 'tabs', 'accordion', 'carousel']
        },
        options: { type: 'object', description: 'Опции компонента' }
      },
      required: ['component']
    },
    handler: async (args) => {
      const components = {
        navbar: `<!-- Navbar -->
<nav class="navbar navbar-expand-lg navbar-dark bg-primary">
  <div class="container">
    <a class="navbar-brand" href="#">${args.options?.brand || 'Brand'}</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link active" href="#">Главная</a></li>
        <li class="nav-item"><a class="nav-link" href="#">О проекте</a></li>
      </ul>
    </div>
  </div>
</nav>`,

        card: `<!-- Card -->
<div class="card" style="width: 18rem;">
  <img src="${args.options?.image || '...'}" class="card-img-top" alt="...">
  <div class="card-body">
    <h5 class="card-title">${args.options?.title || 'Card Title'}</h5>
    <p class="card-text">${args.options?.text || 'Some quick example text.'}</p>
    <a href="#" class="btn btn-primary">${args.options?.button || 'Go somewhere'}</a>
  </div>
</div>`,

        modal: `<!-- Modal -->
<div class="modal fade" id="${args.options?.id || 'exampleModal'}" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">${args.options?.title || 'Modal Title'}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">
        ${args.options?.body || 'Modal body text goes here.'}
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Закрыть</button>
        <button type="button" class="btn btn-primary">Сохранить</button>
      </div>
    </div>
  </div>
</div>`,

        alert: `<!-- Alert -->
<div class="alert alert-${args.options?.type || 'info'} alert-dismissible fade show" role="alert">
  ${args.options?.message || 'Alert message goes here.'}
  <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>`,

        table: `<!-- Table -->
<table class="table table-${args.options?.style || 'striped'} table-hover">
  <thead class="table-${args.options?.header || 'dark'}">
    <tr>
      <th scope="col">#</th>
      <th scope="col">${args.options?.columns?.[0] || 'First'}</th>
      <th scope="col">${args.options?.columns?.[1] || 'Last'}</th>
      <th scope="col">${args.options?.columns?.[2] || 'Handle'}</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">1</th>
      <td>Mark</td>
      <td>Otto</td>
      <td>@mdo</td>
    </tr>
  </tbody>
</table>`,

        form: `<!-- Form -->
<form>
  <div class="mb-3">
    <label for="${args.options?.inputId || 'exampleInputEmail1'}" class="form-label">${args.options?.label || 'Email address'}</label>
    <input type="${args.options?.type || 'email'}" class="form-control" id="${args.options?.inputId || 'exampleInputEmail1'}">
  </div>
  <div class="mb-3 form-check">
    <input type="checkbox" class="form-check-input" id="exampleCheck1">
    <label class="form-check-label" for="exampleCheck1">Check me out</label>
  </div>
  <button type="submit" class="btn btn-${args.options?.buttonStyle || 'primary'}">${args.options?.buttonText || 'Submit'}</button>
</form>`,

        pagination: `<!-- Pagination -->
<nav aria-label="Page navigation">
  <ul class="pagination pagination-${args.options?.size || 'md'}">
    <li class="page-item disabled"><a class="page-link" href="#">Previous</a></li>
    <li class="page-item active"><a class="page-link" href="#">1</a></li>
    <li class="page-item"><a class="page-link" href="#">2</a></li>
    <li class="page-item"><a class="page-link" href="#">3</a></li>
    <li class="page-item"><a class="page-link" href="#">Next</a></li>
  </ul>
</nav>`,

        tabs: `<!-- Tabs -->
<ul class="nav nav-tabs" id="myTab" role="tablist">
  <li class="nav-item" role="presentation">
    <button class="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home" type="button">Home</button>
  </li>
  <li class="nav-item" role="presentation">
    <button class="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile" type="button">Profile</button>
  </li>
</ul>
<div class="tab-content p-3 border border-top-0">
  <div class="tab-pane fade show active" id="home" role="tabpanel">Home content</div>
  <div class="tab-pane fade" id="profile" role="tabpanel">Profile content</div>
</div>`,

        accordion: `<!-- Accordion -->
<div class="accordion" id="accordionExample">
  <div class="accordion-item">
    <h2 class="accordion-header" id="headingOne">
      <button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne">
        ${args.options?.title1 || 'Accordion Item #1'}
      </button>
    </h2>
    <div id="collapseOne" class="accordion-collapse collapse show" data-bs-parent="#accordionExample">
      <div class="accordion-body">
        ${args.options?.body1 || 'Content for item 1'}
      </div>
    </div>
  </div>
  <div class="accordion-item">
    <h2 class="accordion-header" id="headingTwo">
      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo">
        ${args.options?.title2 || 'Accordion Item #2'}
      </button>
    </h2>
    <div id="collapseTwo" class="accordion-collapse collapse" data-bs-parent="#accordionExample">
      <div class="accordion-body">
        ${args.options?.body2 || 'Content for item 2'}
      </div>
    </div>
  </div>
</div>`,

        carousel: `<!-- Carousel -->
<div id="carouselExample" class="carousel slide" data-bs-ride="carousel">
  <div class="carousel-inner">
    <div class="carousel-item active">
      <img src="${args.options?.image1 || '...'}" class="d-block w-100" alt="...">
      <div class="carousel-caption d-none d-md-block">
        <h5>${args.options?.caption1 || 'First Slide'}</h5>
      </div>
    </div>
    <div class="carousel-item">
      <img src="${args.options?.image2 || '...'}" class="d-block w-100" alt="...">
      <div class="carousel-caption d-none d-md-block">
        <h5>${args.options?.caption2 || 'Second Slide'}</h5>
      </div>
    </div>
  </div>
  <button class="carousel-control-prev" type="button" data-bs-target="#carouselExample" data-bs-slide="prev">
    <span class="carousel-control-prev-icon"></span>
  </button>
  <button class="carousel-control-next" type="button" data-bs-target="#carouselExample" data-bs-slide="next">
    <span class="carousel-control-next-icon"></span>
  </button>
</div>`
      };

      const html = components[args.component];
      if (!html) {
        return { success: false, error: `Компонент не найден: ${args.component}` };
      }
      
      return { success: true, html, component: args.component };
    }
  },

  'bootstrap_layout': {
    description: 'Создать базовый HTML layout с Bootstrap 5',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Имя layout файла' },
        theme: { type: 'string', description: 'Тема', enum: ['light', 'dark', 'custom'], default: 'light' },
        includeIcons: { type: 'boolean', description: 'Включить Bootstrap Icons', default: true }
      },
      required: ['name']
    },
    handler: async (args) => {
      const isDark = args.theme === 'dark';
      const icons = args.includeIcons !== false;
      
      const layout = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}${args.name || 'App'}{% endblock %}</title>
    
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    ${icons ? '<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">' : ''}
    
    {% block styles %}{% endblock %}
</head>
<body class="${isDark ? 'bg-dark text-light' : ''}">
    {% block navbar %}{% endblock %}
    
    <main class="{% block mainClass %}container py-4{% endblock %}">
        {% block content %}{% endblock %}
    </main>
    
    {% block footer %}{% endblock %}
    
    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    
    {% block scripts %}{% endblock %}
</body>
</html>`;

      const filePath = resolve(WORKSPACE_ROOT, 'templates', 'layouts', `${args.name}.html.twig`);
      writeFileSync(filePath, layout, 'utf-8');
      
      return { success: true, file: filePath };
    }
  },

  // === PSR Инструменты ===

  'psr_logger': {
    description: 'Создать PSR-3 логгер с Monolog',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Имя логгера', default: 'app' },
        level: { type: 'string', description: 'Уровень логирования', enum: ['debug', 'info', 'notice', 'warning', 'error', 'critical', 'alert', 'emergency'], default: 'debug' },
        file: { type: 'string', description: 'Путь к файлу лога', default: 'logs/app.log' }
      },
      required: []
    },
    handler: async (args) => {
      const code = `<?php

declare(strict_types=1);

use Monolog\\Logger;
use Monolog\\Handler\\StreamHandler;
use Monolog\\Formatter\\LineFormatter;

// Создание PSR-3 логгера
$logger = new Logger('${args.name || 'app'}');

// Обработчик для файла
$fileHandler = new StreamHandler('${WORKSPACE_ROOT}/${args.file || 'logs/app.log'}', Logger::${(args.level || 'debug').toUpperCase()});
$fileHandler->setFormatter(new LineFormatter(
    "[%datetime%] %channel%.%level_name%: %message% %context%\n",
    'Y-m-d H:i:s'
));
$logger->pushHandler($fileHandler);

// Использование:
// $logger->debug('Debug message', ['key' => 'value']);
// $logger->info('Info message');
// $logger->warning('Warning message');
// $logger->error('Error message', ['exception' => $e]);

return $logger;`;

      return { success: true, code, note: 'Требуется composer install для monolog/monolog' };
    }
  },

  'psr_http_client': {
    description: 'Создать PSR-7/PSR-18 HTTP клиент запрос',
    inputSchema: {
      type: 'object',
      properties: {
        method: { type: 'string', description: 'HTTP метод', enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], default: 'GET' },
        url: { type: 'string', description: 'URL запроса' },
        headers: { type: 'object', description: 'HTTP заголовки' },
        body: { type: 'string', description: 'Тело запроса (для POST/PUT)' }
      },
      required: ['url']
    },
    handler: async (args) => {
      const method = args.method || 'GET';
      const headers = args.headers || {};
      
      const code = `<?php

declare(strict_types=1);

use GuzzleHttp\\Client;
use GuzzleHttp\\Exception\\RequestException;
use Psr\\Http\\Message\\ResponseInterface;

$client = new Client([
    'base_uri' => '${args.url}',
    'timeout' => 10.0,
    'headers' => ${JSON.stringify(headers, null, 8).split('\n').map((l, i) => i === 0 ? l : '    ' + l).join('\n')}
]);

try {
    $response = $client->${method.toLowerCase()}('${args.url}', [
        ${args.body ? `'body' => ${JSON.stringify(args.body)},` : ''}
        'json' => ${JSON.stringify(args.body || {})}
    ]);
    
    // Получение ответа
    $statusCode = $response->getStatusCode(); // 200
    $body = $response->getBody()->getContents();
    $data = json_decode($body, true);
    
    echo "Status: {$statusCode}\\n";
    print_r($data);
    
} catch (RequestException $e) {
    // Обработка ошибок
    if ($e->hasResponse()) {
        $errorResponse = $e->getResponse();
        echo "Error: " . $errorResponse->getStatusCode() . "\\n";
        echo $errorResponse->getBody()->getContents();
    } else {
        echo "Request failed: " . $e->getMessage();
    }
}`;

      return { success: true, code, note: 'Требуется composer install для guzzlehttp/guzzle' };
    }
  },

  'psr_container': {
    description: 'Создать простой PSR-11 DI контейнер',
    inputSchema: {
      type: 'object',
      properties: {
        services: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, class: { type: 'string' } } }, description: 'Сервисы для регистрации' }
      },
      required: []
    },
    handler: async (args) => {
      const code = `<?php

declare(strict_types=1);

namespace App\\Container;

use Psr\\Container\\ContainerInterface;
use Psr\\Container\\NotFoundExceptionInterface;

class NotFoundException extends \\Exception implements NotFoundExceptionInterface {}

class SimpleContainer implements ContainerInterface
{
    private array $services = [];
    private array $instances = [];
    
    public function set(string $id, callable $factory): void
    {
        $this->services[$id] = $factory;
    }
    
    public function get(string $id): mixed
    {
        if (!isset($this->services[$id])) {
            throw new NotFoundException("Service '{$id}' not found");
        }
        
        if (!isset($this->instances[$id])) {
            $this->instances[$id] = ($this->services[$id])($this);
        }
        
        return $this->instances[$id];
    }
    
    public function has(string $id): bool
    {
        return isset($this->services[$id]);
    }
}

// Использование:
$container = new SimpleContainer();

// Регистрация сервисов
$container->set('logger', function($c) {
    return new \Monolog\Logger('app');
});

$container->set('db', function($c) {
    return new \PDO('mysql:host=localhost;dbname=app', 'root', '');
});

// Получение сервисов
$logger = $container->get('logger');
$db = $container->get('db');`;

      return { success: true, code };
    }
  },

  // === Базовые инструменты ===

  'file_read': {
    description: 'Чтение содержимого файла',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к файлу' },
        limit: { type: 'number', description: 'Максимум строк для чтения', default: 100 }
      },
      required: ['file']
    },
    handler: async (args) => {
      const filePath = resolve(WORKSPACE_ROOT, args.file);
      if (!existsSync(filePath)) {
        return { error: `Файл не найден: ${filePath}` };
      }
      try {
        const content = readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');
        const limitedLines = lines.slice(0, args.limit || 100);
        return {
          success: true,
          content: limitedLines.join('\n'),
          totalLines: lines.length,
          truncated: lines.length > (args.limit || 100)
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  'file_write': {
    description: 'Запись содержимого в файл',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'Путь к файлу' },
        content: { type: 'string', description: 'Содержимое для записи' },
        append: { type: 'boolean', description: 'Добавлять в конец файла', default: false }
      },
      required: ['file', 'content']
    },
    handler: async (args) => {
      try {
        const filePath = resolve(WORKSPACE_ROOT, args.file);
        const dir = dirname(filePath);
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true });
        }
        const flag = args.append ? 'a' : 'w';
        writeFileSync(filePath, args.content, { flag, encoding: 'utf-8' });
        return { success: true, message: `Файл записан: ${filePath}` };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  'file_list': {
    description: 'Список файлов в директории',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Путь к директории', default: '.' },
        pattern: { type: 'string', description: 'Glob паттерн (например, *.php)' }
      },
      required: []
    },
    handler: async (args) => {
      try {
        const dirPath = resolve(WORKSPACE_ROOT, args.path || '.');
        if (!existsSync(dirPath)) {
          return { error: `Директория не найдена: ${dirPath}` };
        }
        let files = readdirSync(dirPath, { withFileTypes: true });
        if (args.pattern) {
          const regex = new RegExp(args.pattern.replace(/\*/g, '.*').replace(/\?/g, '.'));
          files = files.filter(f => regex.test(f.name));
        }
        return {
          success: true,
          files: files.map(f => ({ name: f.name, isDirectory: f.isDirectory() }))
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  'generate_class': {
    description: 'Сгенерировать шаблон PHP класса с PSR-12',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Имя класса' },
        namespace: { type: 'string', description: 'Namespace', default: 'App' },
        extends: { type: 'string', description: 'Родительский класс' },
        implements: { type: 'array', items: { type: 'string' }, description: 'Интерфейсы' },
        type: { type: 'string', description: 'Тип', enum: ['class', 'abstract', 'final'], default: 'class' },
        properties: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, type: { type: 'string' }, visibility: { type: 'string', enum: ['public', 'protected', 'private'] } } }, description: 'Свойства класса' }
      },
      required: ['name']
    },
    handler: async (args) => {
      let code = '<?php\n\n';
      code += `declare(strict_types=1);\n\n`;
      
      if (args.namespace) {
        code += `namespace ${args.namespace};\n\n`;
      }
      
      if (args.extends === 'Controller' && args.namespace !== 'App\\Controller') {
        code += `use Psr\\Log\\LoggerInterface;\n`;
        code += `use Twig\\Environment;\n\n`;
      }
      
      const classKeyword = args.type === 'abstract' ? 'abstract class' : (args.type === 'final' ? 'final class' : 'class');
      code += `${classKeyword} ${args.name}`;
      
      if (args.extends) {
        code += ` extends ${args.extends}`;
      }
      if (args.implements && args.implements.length > 0) {
        code += ` implements ${args.implements.join(', ')}`;
      }
      code += `\n{\n`;
      
      if (args.properties && args.properties.length > 0) {
        for (const prop of args.properties) {
          const visibility = prop.visibility || 'private';
          const type = prop.type ? `${prop.type} ` : '';
          code += `    ${visibility} ${type}$${prop.name};\n`;
        }
        code += '\n';
      }
      
      // Конструктор для контроллера
      if (args.extends === 'Controller' || args.name.endsWith('Controller')) {
        code += `    public function __construct(\n`;
        code += `        private Environment $twig,\n`;
        code += `        private LoggerInterface $logger\n`;
        code += `    ) {\n    }\n\n`;
      }
      
      code += `    // TODO: Implement methods\n`;
      code += `}\n`;
      
      return { success: true, code };
    }
  }
};

// === Создание MCP сервера ===

const server = new Server(
  {
    name: 'php-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Обработчик списка инструментов
server.setRequestHandler(ListToolsRequestSchema, async () => {
  const tools = Object.entries(phpTools).map(([name, tool]) => ({
    name,
    description: tool.description,
    inputSchema: tool.inputSchema,
  }));
  return { tools };
});

// Обработчик вызова инструментов
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;
  
  const tool = phpTools[name];
  if (!tool) {
    return {
      content: [{ type: 'text', text: `Инструмент не найден: ${name}` }],
      isError: true,
    };
  }
  
  try {
    const result = await tool.handler(args);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Ошибка: ${error.message}` }],
      isError: true,
    };
  }
});

// === Запуск сервера ===

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('PHP MCP Server запущен');
}

main().catch((error) => {
  console.error('Ошибка запуска:', error);
  process.exit(1);
});
