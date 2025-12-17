# Hackathon Platform

Полнофункциональная платформа для управления хакатонами, командами и заданиями.

## Архитектура

- **Backend**: Spring Boot + PostgreSQL
- **Frontend**: React 18
- **Database**: PostgreSQL 15
- **Admin Panel**: pgAdmin 4

## Быстрый старт с Docker Compose

### Предварительные требования

- Docker
- Docker Compose

### Запуск всех сервисов

```bash
# Клонируйте репозиторий и перейдите в директорию проекта
cd hackathon

# Запустите все сервисы
docker-compose up -d

# Или с пересборкой образов
docker-compose up -d --build
```

### Доступ к сервисам

После запуска сервисы будут доступны по следующим адресам:

- **Frontend (React)**: http://localhost:3000
- **Backend (Spring Boot)**: http://localhost:8080
- **PostgreSQL**: localhost:5432
  - Database: `hackathon_db`
  - User: `postgres`
  - Password: `postgres`
- **pgAdmin**: http://localhost:5050
  - Email: `admin@hackathon.com`
  - Password: `admin`

### Остановка сервисов

```bash
# Остановить все сервисы
docker-compose down

# Остановить и удалить volumes (БД будет очищена)
docker-compose down -v
```

### Просмотр логов

```bash
# Все сервисы
docker-compose logs -f

# Конкретный сервис
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
docker-compose logs -f pgadmin
```

## Структура проекта

```
hackathon/
├── hackathon-backend/       # Spring Boot приложение
│   ├── src/
│   ├── Dockerfile
│   └── pom.xml
├── hackathon-frontend/      # React приложение
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml       # Конфигурация Docker Compose
└── README.md
```

## Разработка без Docker

### Backend

```bash
cd hackathon-backend

# Убедитесь, что PostgreSQL запущен локально
# Настройте application.yaml при необходимости

./mvnw spring-boot:run
```

### Frontend

```bash
cd hackathon-frontend

npm install
npm start
```

## Настройка pgAdmin

1. Откройте http://localhost:5050
2. Войдите с учетными данными:
   - Email: `admin@hackathon.com`
   - Password: `admin`
3. Добавьте новый сервер:
   - **General > Name**: Hackathon DB
   - **Connection > Host**: `postgres` (имя сервиса в docker-compose)
   - **Connection > Port**: `5432`
   - **Connection > Database**: `hackathon_db`
   - **Connection > Username**: `postgres`
   - **Connection > Password**: `postgres`

## Основные функции

### Аутентификация
- Регистрация пользователей
- Вход в систему
- JWT токены

### Хакатоны
- Просмотр списка хакатонов
- Детальная информация о хакатоне
- Просмотр заданий и команд

### Команды
- Создание команды
- Управление участниками
- Просмотр информации о команде

### Задания
- Просмотр заданий хакатона
- Отправка решений

## API Документация

Backend API доступен по адресу: http://localhost:8080/api

### Основные endpoints:

- `POST /api/auth/signin` - Вход
- `POST /api/auth/signup` - Регистрация
- `GET /api/hackathons` - Список хакатонов
- `GET /api/hackathons/{id}` - Детали хакатона
- `GET /api/teams` - Список команд
- `POST /api/teams` - Создание команды
- `GET /api/tasks/hackathon/{id}` - Задания хакатона

## Troubleshooting

### Порты заняты

Если порты 3000, 8080, 5432 или 5050 уже используются, измените их в `docker-compose.yml`:

```yaml
ports:
  - "НОВЫЙ_ПОРТ:ВНУТРЕННИЙ_ПОРТ"
```

### Проблемы с подключением к БД

Убедитесь, что контейнер PostgreSQL запущен и здоров:

```bash
docker-compose ps
docker-compose logs postgres
```

### Frontend не может подключиться к Backend

Проверьте переменную окружения `REACT_APP_API_URL` в `hackathon-frontend/.env`

### Пересборка образов

Если внесли изменения в код:

```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## Переменные окружения

### Backend (docker-compose.yml)

- `SPRING_DATASOURCE_URL` - URL подключения к БД
- `SPRING_DATASOURCE_USERNAME` - Пользователь БД
- `SPRING_DATASOURCE_PASSWORD` - Пароль БД
- `JWT_SECRET` - Секретный ключ для JWT
- `JWT_EXPIRATION` - Время жизни токена (мс)

### Frontend (.env)

- `REACT_APP_API_URL` - URL Backend API

## Лицензия

MIT