import compression from 'compression';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { PrismaClient } from '@prisma/client';
import { connectDB } from './config/db';
import { BookService } from './services/BookService';
import { BookController } from './controllers/bookController';
import { createBookRoutes } from './routes/bookRoutes';
import { LoanService } from './services/LoanService';
import { LoanController } from './controllers/loanController';
import { createLoanRoutes } from './routes/loanRoutes';
import { AuthService } from './services/AuthService';
import { AuthController } from './controllers/authController';
import { createAuthRoutes } from './routes/authRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(compression());
app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => {
    const duration = (performance.now() - start).toFixed(2);
    console.log(`[PERF] ${req.method} ${req.originalUrl} -> ${duration} мс`);
  });
  next();
});

connectDB();

const prisma = new PrismaClient();
const bookService = new BookService(prisma);
const bookController = new BookController(bookService);
const authService = new AuthService(prisma);
const authController = new AuthController(authService);
const loanService = new LoanService(prisma);
const loanController = new LoanController(loanService);

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'eКнигосвіт API — Система управління електронною бібліотекою',
    version: '1.0.0',
    description: 'REST API електронної бібліотеки та каталогу книг (Node.js + Express + Prisma + PostgreSQL)',
  },
  paths: {
    '/api/books': {
      get: {
        summary: 'Отримати список книг (з пагінацією та фільтрацією)',
        parameters: [
          { name: 'categoryId', in: 'query', schema: { type: 'integer' }, description: 'ID категорії' },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Пошук за назвою або автором' },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Номер сторінки' },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Кількість записів на сторінку' },
        ],
        responses: { '200': { description: 'Масив BookResponseDto' } },
      },
      post: {
        summary: 'Додати нову книгу (CreateBookDto -> BookResponseDto)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'author', 'isbn', 'categoryId'],
                properties: {
                  title: { type: 'string', example: 'Захар Беркут' },
                  author: { type: 'string', example: 'Іван Франко' },
                  isbn: { type: 'string', example: '978-966-03-8912-0' },
                  publishYear: { type: 'integer', example: 1883 },
                  categoryId: { type: 'integer', example: 1 },
                  internalNotes: { type: 'string', example: 'Інвентарний №402 (приховано у DTO)' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Створена книга (BookResponseDto)' } },
      },
    },
    '/api/books/{id}': {
      get: {
        summary: 'Отримати книгу за ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'BookResponseDto' }, '404': { description: 'Книгу не знайдено' } },
      },
      put: {
        summary: 'Оновити дані книги',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string', example: 'Захар Беркут (нове видання)' },
                  publishYear: { type: 'integer', example: 1883 },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Оновлена книга' }, '404': { description: 'Не знайдено' } },
      },
      delete: {
        summary: 'Логічне видалення книги (Soft Delete)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '204': { description: 'Видалено' }, '404': { description: 'Не знайдено' } },
      },
    },
  },
};

const seedCategories = async () => {
  try {
    const defaultCategories = [
      'Історичний роман',
      'Наукова фантастика',
      'Програмування та ІТ',
      'Класична література',
      'Детектив та трилер',
    ];

    for (const name of defaultCategories) {
      const exists = await prisma.category.findFirst({ where: { name } });
      if (!exists) {
        await prisma.category.create({ data: { name } });
      }
    }
  } catch (error) {
    console.error('Помилка ініціалізації категорій:', error);
  }
};
seedCategories();

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/books', createBookRoutes(bookController));
app.use('/api/loans', createLoanRoutes(loanController));
app.use('/api/auth', createAuthRoutes(authController));

let categoriesCache: { data: unknown[]; expiresAt: number } | null = null;
const CATEGORIES_CACHE_TTL_MS = 60_000;

export const invalidateCategoriesCache = () => {
  categoriesCache = null;
};

app.get('/api/categories', async (_req, res) => {
  try {
    if (categoriesCache && Date.now() < categoriesCache.expiresAt) {
      res.setHeader('X-Cache', 'HIT');
      res.status(200).json(categoriesCache.data);
      return;
    }

    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
    });

    categoriesCache = {
      data: categories,
      expiresAt: Date.now() + CATEGORIES_CACHE_TTL_MS,
    };

    res.setHeader('X-Cache', 'MISS');
    res.status(200).json(categories);
  } catch {
    res.status(500).json({ error: 'Помилка отримання категорій.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📘 Swagger UI: http://localhost:${PORT}/api-docs`);
});