import { Request, Response } from 'express';
import { IBookService } from '../services/IBookService';
import { CreateBookDto, UpdateBookDto } from '../dtos/BookDto';

export class BookController {
  constructor(private readonly bookService: IBookService) {}

  getBooks = async (req: Request, res: Response): Promise<void> => {
    try {
      const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const page = req.query.page ? Math.max(1, Number(req.query.page)) : 1;
      const limit = req.query.limit ? Math.min(100, Math.max(1, Number(req.query.limit))) : 20;

      const books = await this.bookService.getAllBooks(categoryId, search, page, limit);
      res.status(200).json(books);
    } catch {
      res.status(500).json({ error: 'Помилка отримання списку книг.' });
    }
  };

  getBookById = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const book = await this.bookService.getBookById(id);
      res.status(200).json(book);
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Книгу не знайдено.' });
        return;
      }
      res.status(500).json({ error: 'Помилка сервера.' });
    }
  };

  createBook = async (req: Request, res: Response): Promise<void> => {
    try {
      const dto: CreateBookDto = req.body;
      console.log('Отримано дані з форми додавання книги:', dto);

      if (!dto.title || !dto.author || !dto.isbn || !dto.categoryId) {
        res.status(400).json({ error: 'Поля title, author, isbn та categoryId є обов’язковими.' });
        return;
      }
      const created = await this.bookService.createBook(dto);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof Error && error.message === 'CATEGORY_NOT_FOUND') {
        res.status(400).json({ error: 'Вказану категорію не знайдено.' });
        return;
      }
      res.status(400).json({ error: error instanceof Error ? error.message : 'Помилка створення книги.' });
    }
  };

  updateBook = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const dto: UpdateBookDto = req.body;
      const updated = await this.bookService.updateBook(id, dto);
      res.status(200).json(updated);
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Книгу не знайдено.' });
        return;
      }
      res.status(400).json({ error: 'Помилка оновлення книги.' });
    }
  };

  deleteBook = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      await this.bookService.deleteBook(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Книгу не знайдено.' });
        return;
      }
      res.status(500).json({ error: 'Помилка видалення книги.' });
    }
  };
}