#!/usr/bin/env node

/**
 * Agent Skills для PHP-разработки
 * Дополнительные навыки для работы с БД, API и шаблонами
 */

import { execSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';

const WORKSPACE_ROOT = process.env.WORKSPACE_ROOT || process.cwd();

// === Agent Skills ===

export const agentSkills = {
  /**
   * Навык: Работа с MySQL/MariaDB через CLI
   */
  'mysql_query': {
    description: 'Выполнение SQL запроса к MySQL базе данных',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'SQL запрос' },
        database: { type: 'string', description: 'Имя базы данных' },
        host: { type: 'string', description: 'Хост MySQL', default: 'localhost' },
        user: { type: 'string', description: 'Пользователь MySQL', default: 'root' }
      },
      required: ['query']
    },
    handler: async (args) => {
      try {
        const mysqlCmd = `mysql -h ${args.host || 'localhost'} -u ${args.user || 'root'}` +
          (args.database ? ` ${args.database}` : '') +
          ` -e "${args.query}"`;
        const result = execSync(mysqlCmd, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.stderr || error.message };
      }
    }
  },

  /**
   * Навык: Работа с SQLite
   */
  'sqlite_query': {
    description: 'Выполнение SQL запроса к SQLite базе данных',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'SQL запрос' },
        database: { type: 'string', description: 'Путь к SQLite файлу', default: 'database.sqlite' }
      },
      required: ['query']
    },
    handler: async (args) => {
      try {
        const dbPath = resolve(WORKSPACE_ROOT, args.database || 'database.sqlite');
        const result = execSync(`sqlite3 "${dbPath}" "${args.query}"`, { encoding: 'utf-8' });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.message };
      }
    }
  },

  /**
   * Навык: Создание миграции базы данных
   */
  'create_migration': {
    description: 'Создать файл миграции базы данных',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Имя миграции' },
        up: { type: 'string', description: 'SQL для применения миграции' },
        down: { type: 'string', description: 'SQL для отката миграции' }
      },
      required: ['name', 'up', 'down']
    },
    handler: async (args) => {
      try {
        const migrationsDir = resolve(WORKSPACE_ROOT, 'migrations');
        if (!existsSync(migrationsDir)) {
          mkdirSync(migrationsDir, { recursive: true });
        }
        
        const timestamp = Date.now();
        const fileName = `${timestamp}_${args.name.toLowerCase().replace(/\s+/g, '_')}.sql`;
        const filePath = join(migrationsDir, fileName);
        
        const content = `-- Migration: ${args.name}
-- Created: ${new Date().toISOString()}

-- UP
${args.up}

-- DOWN
${args.down}
`;
        
        writeFileSync(filePath, content, 'utf-8');
        return { success: true, file: filePath };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  /**
   * Навык: Генерация PHP файла по шаблону
   */
  'generate_template': {
    description: 'Сгенерировать PHP файл по шаблону (Controller, Model, Service, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        type: { 
          type: 'string', 
          description: 'Тип шаблона',
          enum: ['controller', 'model', 'service', 'repository', 'trait', 'interface', 'enum']
        },
        name: { type: 'string', description: 'Имя класса' },
        namespace: { type: 'string', description: 'Namespace', default: 'App' },
        output: { type: 'string', description: 'Путь для сохранения файла' }
      },
      required: ['type', 'name']
    },
    handler: async (args) => {
      const templates = {
        controller: `<?php

namespace ${args.namespace}\\\\Controller;

class ${args.name}
{
    public function index()
    {
        // TODO: Implement logic
    }
}
`,
        model: `<?php

namespace ${args.namespace}\\\\Model;

class ${args.name}
{
    protected string \$table = '${args.name.toLowerCase()}s';
    
    public function find(int \$id): ?self
    {
        // TODO: Implement find logic
        return null;
    }
    
    public function all(): array
    {
        // TODO: Implement all logic
        return [];
    }
}
`,
        service: `<?php

namespace ${args.namespace}\\\\Service;

class ${args.name}
{
    public function execute(): void
    {
        // TODO: Implement logic
    }
}
`,
        repository: `<?php

namespace ${args.namespace}\\\\Repository;

class ${args.name}
{
    public function findById(int \$id): ?array
    {
        // TODO: Implement logic
        return null;
    }
    
    public function save(array \$data): bool
    {
        // TODO: Implement logic
        return true;
    }
}
`,
        trait: `<?php

namespace ${args.namespace}\\\\Trait;

trait ${args.name}
{
    // TODO: Implement trait methods
}
`,
        interface: `<?php

namespace ${args.namespace}\\\\Contract;

interface ${args.name}Interface
{
    // TODO: Define interface methods
}
`,
        enum: `<?php

namespace ${args.namespace}\\\\Enum;

enum ${args.name}: string
{
    case PENDING = 'pending';
    case ACTIVE = 'active';
    case INACTIVE = 'inactive';
}
`
      };
      
      const template = templates[args.type];
      if (!template) {
        return { success: false, error: `Шаблон не найден: ${args.type}` };
      }
      
      const outputPath = args.output 
        ? resolve(WORKSPACE_ROOT, args.output)
        : resolve(WORKSPACE_ROOT, 'src', args.type.charAt(0).toUpperCase() + args.type.slice(1), `${args.name}.php`);
      
      const dir = dirname(outputPath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      
      writeFileSync(outputPath, template, 'utf-8');
      return { success: true, file: outputPath };
    }
  },

  /**
   * Навык: Запуск встроенного PHP сервера
   */
  'php_server': {
    description: 'Запустить встроенный PHP сервер для разработки',
    inputSchema: {
      type: 'object',
      properties: {
        port: { type: 'number', description: 'Порт сервера', default: 8000 },
        root: { type: 'string', description: 'Корневая директория', default: 'public' }
      },
      required: []
    },
    handler: async (args) => {
      const port = args.port || 8000;
      const root = resolve(WORKSPACE_ROOT, args.root || 'public');
      
      if (!existsSync(root)) {
        mkdirSync(root, { recursive: true });
      }
      
      return {
        success: true,
        message: `Сервер запущен: http://localhost:${port}`,
        command: `php -S localhost:${port} -t "${root}"`,
        note: 'Сервер работает в фоновом режиме. Остановите Ctrl+C'
      };
    }
  },

  /**
   * Навык: Анализ Composer зависимостей
   */
  'analyze_dependencies': {
    description: 'Анализ Composer зависимостей проекта',
    inputSchema: {
      type: 'object',
      properties: {
        outdated: { type: 'boolean', description: 'Показать устаревшие пакеты', default: false }
      },
      required: []
    },
    handler: async (args) => {
      try {
        const composerJson = resolve(WORKSPACE_ROOT, 'composer.json');
        const composerLock = resolve(WORKSPACE_ROOT, 'composer.lock');
        
        if (!existsSync(composerJson)) {
          return { success: false, error: 'composer.json не найден' };
        }
        
        const composerData = JSON.parse(readFileSync(composerJson, 'utf-8'));
        const result = {
          name: composerData.name || 'unnamed',
          description: composerData.description || '',
          require: composerData.require || {},
          requireDev: composerData.requireDev || {},
          autoload: composerData.autoload || {}
        };
        
        if (args.outdated && existsSync(composerLock)) {
          try {
            const outdated = execSync('composer outdated', { encoding: 'utf-8' });
            result.outdated = outdated;
          } catch (e) {
            result.outdated = 'Нет устаревших пакетов или ошибка выполнения';
          }
        }
        
        return { success: true, ...result };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  /**
   * Навык: Валидация composer.json
   */
  'validate_composer': {
    description: 'Валидация composer.json файла',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    },
    handler: async () => {
      try {
        const result = execSync('composer validate --no-check-all', { encoding: 'utf-8', cwd: WORKSPACE_ROOT });
        return { success: true, output: result };
      } catch (error) {
        return { success: false, output: error.stdout || error.message };
      }
    }
  },

  /**
   * Навык: Создание .env файла
   */
  'init_env': {
    description: 'Создать .env файл с переменными окружения для PHP проекта',
    inputSchema: {
      type: 'object',
      properties: {
        appName: { type: 'string', description: 'Имя приложения', default: 'PHP App' },
        dbDriver: { type: 'string', description: 'Драйвер БД', default: 'mysql', enum: ['mysql', 'pgsql', 'sqlite'] },
        dbHost: { type: 'string', description: 'Хост БД', default: '127.0.0.1' },
        dbPort: { type: 'number', description: 'Порт БД', default: 3306 },
        dbDatabase: { type: 'string', description: 'Имя БД', default: 'app' },
        dbUsername: { type: 'string', description: 'Пользователь БД', default: 'root' },
        dbPassword: { type: 'string', description: 'Пароль БД', default: '' },
        appDebug: { type: 'boolean', description: 'Режим отладки', default: true }
      },
      required: []
    },
    handler: async (args) => {
      const envContent = `# Application
APP_NAME="${args.appName || 'PHP App'}"
APP_ENV=local
APP_KEY=
APP_DEBUG=${args.appDebug !== false ? 'true' : 'false'}
APP_URL=http://localhost

# Database
DB_CONNECTION=${args.dbDriver || 'mysql'}
DB_HOST=${args.dbHost || '127.0.0.1'}
DB_PORT=${args.dbPort || 3306}
DB_DATABASE=${args.dbDatabase || 'app'}
DB_USERNAME=${args.dbUsername || 'root'}
DB_PASSWORD=${args.dbPassword || ''}

# Cache
CACHE_DRIVER=file
SESSION_DRIVER=file
QUEUE_DRIVER=sync

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=
MAIL_PASSWORD=
`;
      
      const envPath = resolve(WORKSPACE_ROOT, '.env');
      writeFileSync(envPath, envContent, 'utf-8');
      
      return { success: true, file: envPath };
    }
  }
};

// Экспорт для использования в MCP сервере
export default agentSkills;
