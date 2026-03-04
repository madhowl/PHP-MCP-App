# PHP MCP Skill v2.0

## Описание
Набор инструментов для PHP-разработки с **Bootstrap 5**, **Twig**, **PSR** стандартами через MCP (Model Context Protocol).

## Установка

```bash
npm install
composer install
```

## Запуск MCP сервера

```bash
npm start
```

## Инструменты

### PHP (7 инструментов)
| Инструмент | Описание |
|------------|----------|
| `php_lint` | Проверка синтаксиса PHP |
| `php_run` | Запуск PHP скрипта |
| `php_cs_fixer` | Форматирование (PSR-12) |
| `phpunit` | Запуск тестов |
| `phpstan` | Статический анализ |
| `composer` | Управление зависимостями |
| `php_info` | Информация о PHP |

### Twig (3 инструмента)
| Инструмент | Описание |
|------------|----------|
| `twig_render` | Рендеринг шаблона |
| `twig_lint` | Проверка синтаксиса |
| `twig_create` | Создание шаблона (page/component/layout/partial) |

### Bootstrap 5 (2 инструмента)
| Инструмент | Описание |
|------------|----------|
| `bootstrap_component` | navbar, card, modal, alert, table, form, pagination, tabs, accordion, carousel |
| `bootstrap_layout` | Создание layout (light/dark/custom) |

### PSR (3 инструмента)
| Инструмент | Описание |
|------------|----------|
| `psr_logger` | PSR-3 логгер (Monolog) |
| `psr_http_client` | PSR-7/PSR-18 HTTP клиент (Guzzle) |
| `psr_container` | PSR-11 DI контейнер |

### Файлы (4 инструмента)
| Инструмент | Описание |
|------------|----------|
| `file_read` | Чтение файла |
| `file_write` | Запись файла |
| `file_list` | Список файлов |
| `generate_class` | Генерация PSR-12 класса |

## Примеры

### Bootstrap компонент
```
Сгенерируй bootstrap_component: component=modal, id=userModal, title=Редактирование
```

### Twig шаблон
```
Создай twig_create: name=contact, type=page, extends=layouts/base.html.twig
```

### PSR логгер
```
Создай psr_logger: name=api, level=error, file=logs/api.log
```

### PHP класс
```
Сгенерируй generate_class: name=UserService, namespace=App\Service, implements=UserServiceInterface
```

## Требования
- Node.js >= 18
- PHP >= 8.1
- Composer
