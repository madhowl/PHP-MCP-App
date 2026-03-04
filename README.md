# PHP MCP Server & Agent Skills

MCP сервер и набор Agent Skills для локальной PHP-разработки с **Bootstrap 5**, **Twig**, **PSR** стандартами.

## 📦 Установка

### 1. Установка Node.js зависимостей

```bash
npm install
```

### 2. Установка PHP зависимостей (Composer)

```bash
composer install
```

### 3. Проверка требований

Убедитесь, что установлены:
- **Node.js** >= 18
- **PHP** >= 8.1
- **Composer**

Проверка:
```bash
node --version
php --version
composer --version
```

## 🚀 Запуск

### MCP сервер
```bash
npm start
```

### PHP приложение
```bash
composer dev
# или
php -S localhost:8000 -t public
```

### Тесты
```bash
composer test
```

## 🛠️ Инструменты (19)

### PHP (7 инструментов)

| Инструмент | Описание | Пример |
|------------|----------|--------|
| `php_lint` | Проверка синтаксиса | `php_lint(file: "src/App.php")` |
| `php_run` | Запуск PHP скрипта | `php_run(file: "script.php")` |
| `php_cs_fixer` | Форматирование (PSR-12) | `php_cs_fixer(file: "src/", fix: true)` |
| `phpunit` | Запуск тестов | `phpunit(file: "tests/")` |
| `phpstan` | Статический анализ | `phpstan(path: "src/", level: "7")` |
| `composer` | Composer команды | `composer(command: "install")` |
| `php_info` | Информация о PHP | `php_info()` |

### Twig (3 инструмента)

| Инструмент | Описание | Пример |
|------------|----------|--------|
| `twig_render` | Рендеринг шаблона | `twig_render(template: "pages/home.html.twig", data: {...})` |
| `twig_lint` | Проверка синтаксиса | `twig_lint(template: "layouts/base.html.twig")` |
| `twig_create` | Создание шаблона | `twig_create(name: "contact", type: "page")` |

### Bootstrap 5 (2 инструмента)

| Инструмент | Описание | Компоненты |
|------------|----------|------------|
| `bootstrap_component` | Генерация компонента | navbar, card, modal, alert, table, form, pagination, tabs, accordion, carousel |
| `bootstrap_layout` | Создание layout | light, dark, custom |

**Пример:**
```
Сгенерируй bootstrap_component: component=modal, id=userModal, title=Редактирование
```

### PSR (3 инструмента)

| Инструмент | Описание | Стандарт |
|------------|----------|----------|
| `psr_logger` | PSR-3 логгер | Monolog |
| `psr_http_client` | HTTP клиент | PSR-7/PSR-18 (Guzzle) |
| `psr_container` | DI контейнер | PSR-11 |

### Файлы (4 инструмента)

| Инструмент | Описание |
|------------|----------|
| `file_read` | Чтение файла |
| `file_write` | Запись файла |
| `file_list` | Список файлов |
| `generate_class` | Генерация PSR-12 класса |

## 📁 Структура проекта

```
php-mcp/
├── index.js                  # MCP сервер (19 инструментов)
├── package.json              # Node.js зависимости
├── composer.json             # PHP зависимости (PSR-4 autoload)
├── README.md                 # Документация
├── SKILL.md                  # Справка для Qwen Code
├── .php-cs-fixer.php         # PSR-12 конфиг
├── phpunit.xml               # Конфигурация PHPUnit
├── src/
│   ├── Controller/
│   │   └── HomeController.php    # Пример контроллера
│   ├── Service/                  # Сервисы
│   ├── Model/                    # Модели
│   └── Repository/               # Репозитории
├── templates/
│   ├── layouts/
│   │   └── base.html.twig        # Базовый layout (Bootstrap 5)
│   ├── pages/
│   │   ├── home.html.twig        # Главная страница
│   │   ├── about.html.twig       # О проекте
│   │   ├── 404.html.twig         # 404 ошибка
│   │   └── 500.html.twig         # 500 ошибка
│   ├── components/           # Компоненты
│   └── partials/             # Частичные шаблоны
├── public/
│   ├── index.php             # Точка входа (Twig + Monolog)
│   ├── css/                  # CSS файлы
│   ├── js/                   # JS файлы
│   └── img/                  # Изображения
├── tests/
│   └── Unit/
│       └── ExampleTest.php       # Пример теста
├── config/                   # Конфигурация
├── logs/                     # Логи (Monolog)
└── var/
    └── cache/                # Кэш Twig
```

## 📝 Примеры использования

### Генерация классов
```
Сгенерируй generate_class: name=UserService, namespace=App\Service
```

### Bootstrap компоненты
```
Сгенерируй bootstrap_component: component=navbar, brand=My App
Сгенерируй bootstrap_component: component=card, title=Продукт, button=Купить
Сгенерируй bootstrap_component: component=modal, id=userModal, title=Редактирование
```

### Twig шаблоны
```
Создай twig_create: name=contact, type=page, extends=layouts/base.html.twig
Отрендерь twig_render: template=pages/home.html.twig, data={title: "Главная"}
```

### PSR логгер
```
Создай psr_logger: name=api, level=debug, file=logs/api.log
```

### HTTP запрос
```
Создай psr_http_client: method=GET, url=https://api.example.com/users
```

### Проверка кода
```
Проверь php_lint: file=src/Service/FrontService.php
Запусти phpstan: path=src/, level=7
Запусти phpunit: file=tests/Unit/
```

## 🔧 Composer зависимости

### Основные (require)

| Пакет | Версия | Описание |
|-------|--------|----------|
| `twig/twig` | ^3.0 | Шаблонизатор |
| `monolog/monolog` | ^3.0 | Логгер (PSR-3) |
| `psr/log` | ^3.0 | PSR-3 интерфейс |
| `psr/http-message` | ^2.0 | PSR-7 сообщения |
| `psr/http-factory` | ^1.0 | PSR-17 фабрики |
| `psr/http-client` | ^1.0 | PSR-18 клиент |
| `guzzlehttp/guzzle` | ^7.0 | HTTP клиент |
| `symfony/var-dumper` | ^6.0 | Отладка переменных |

### Для разработки (require-dev)

| Пакет | Версия | Описание |
|-------|--------|----------|
| `phpunit/phpunit` | ^10.0 | Тестирование |
| `phpstan/phpstan` | ^1.10 | Статический анализ |
| `friendsofphp/php-cs-fixer` | ^3.0 | Автоформатирование (PSR-12) |
| `squizlabs/php_codesniffer` | ^3.7 | Проверка стандартов |

## 📋 Composer скрипты

```bash
composer test          # Запуск PHPUnit
composer phpstan       # Статический анализ (level 5)
composer cs-fix        # Форматирование кода
composer cs-check      # Проверка стиля (dry-run)
composer dev           # Запуск встроенного сервера
```

## 🔌 PSR-4 Autoload

```json
{
  "autoload": {
    "psr-4": {
      "App\\": "src/"
    }
  }
}
```

**Пример использования:**
```php
use App\Controller\HomeController;
use App\Service\FrontService;
use App\Repository\UserRepository;
```

## 🎨 Bootstrap 5 + Twig

### Базовый шаблон
```twig
{% extends 'layouts/base.html.twig' %}

{% block content %}
<div class="container">
    <h1>{{ title }}</h1>
</div>
{% endblock %}
```

### Глобальные переменные Twig
- `app_name` — имя приложения
- `base_url` — базовый URL
- `current_year` — текущий год

## 🐛 Решение проблем

| Проблема | Решение |
|----------|---------|
| `php: command not found` | `php --version` → установите PHP 8.1+ |
| `vendor/autoload.php not found` | `composer install` |
| `Module not found` (Node.js) | `npm install` |
| Twig кэш не обновляется | `rm -rf var/cache/twig/*` |
| Ошибка PSR-12 | `composer cs-fix` |

## 📚 Ресурсы

- [MCP Protocol](https://modelcontextprotocol.io/)
- [PHP Documentation](https://www.php.net/)
- [Twig Documentation](https://twig.symfony.com/doc/)
- [Bootstrap 5](https://getbootstrap.com/docs/5.3/)
- [PSR Standards](https://www.php-fig.org/psr/)
- [Monolog](https://github.com/Seldaek/monolog)
- [Guzzle](https://docs.guzzlephp.org/)
- [PHPStan](https://phpstan.org/)

## 📄 Лицензия

MIT

---

**Версия:** 2.0.0  
**Дата:** Март 2026  
**Стек:** PHP 8.1+ | Twig 3 | Bootstrap 5 | Monolog | Guzzle | PHPUnit | PHPStan
