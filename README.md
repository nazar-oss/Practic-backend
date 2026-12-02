# eКнигосвіт — Backend API

Серверна частина інформаційної системи управління електронною бібліотекою та каталогом книг (наскрізний проєкт з дисципліни «WEB-технології та WEB-дизайн», тема №24).

## Посилання на розгорнуте середовище
* **Клієнтська частина (Frontend):** [https://practic-lake.vercel.app](https://practic-lake.vercel.app)
* **Серверне API (Backend):** [https://eknygosvit-backend.onrender.com](https://eknygosvit-backend.onrender.com)
* **Документація Swagger UI:** [https://eknygosvit-backend.onrender.com/api-docs](https://eknygosvit-backend.onrender.com/api-docs)

## Технологічний стек
* **Платформа та фреймворк:** Node.js, Express, TypeScript
* **База даних та ORM:** PostgreSQL (Neon), Prisma ORM
* **Безпека та оптимізація:** JWT (`jsonwebtoken`), хешування паролів (`bcryptjs`), стиснення відповідей (`compression`), in-memory кешування категорій

## Архітектура проєкту
Сервер побудований за тришаровою архітектурою:
* `src/routes/` — маршрутизація HTTP-запитів та підключення middleware
* `src/controllers/` — обробка вхідних запитів, валідація параметрів і формування HTTP-статусів
* `src/services/` — бізнес-логіка (аутентифікація, робота з каталогом, контроль ліміту видач)
* `src/dtos/` — об'єкти передачі даних (приховування службових полів БД)
* `src/middlewares/` — перевірка JWT-токенів для захищених маршрутів
* `prisma/` — схема бази даних (`schema.prisma`) та історія SQL-міграцій

## Основні ендпоінти API
* `POST /api/auth/register` — реєстрація нового користувача
* `POST /api/auth/login` — вхід у систему та отримання JWT-токена
* `GET /api/auth/me` — отримання даних поточного авторизованого користувача
* `GET /api/books` — перегляд каталогу книг (підтримує `?search=`, `?categoryId=`, `?page=`, `?limit=`)
* `POST /api/books` — додавання нової книги до каталогу
* `PUT /api/books/:id` — редагування інформації про книгу
* `DELETE /api/books/:id` — логічне видалення книги (soft delete)
* `GET /api/categories` — отримання списку жанрів/категорій
* `GET /api/loans/my` — перегляд активних книг на полиці користувача
* `POST /api/loans` — оформлення видачі книги (ліміт: до 3 активних книг на читача)
* `PATCH /api/loans/:id/return` — повернення книги до бібліотеки

## Локальний запуск
1. Встановити залежності:
   ```bash
   npm install