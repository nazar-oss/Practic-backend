import { BookResponseDto, CreateBookDto, UpdateBookDto } from '../dtos/BookDto';

export interface IBookService {
  getAllBooks(categoryId?: number, search?: string, page?: number, limit?: number): Promise<BookResponseDto[]>;
  getBookById(id: number): Promise<BookResponseDto>;
  createBook(dto: CreateBookDto): Promise<BookResponseDto>;
  updateBook(id: number, dto: UpdateBookDto): Promise<BookResponseDto>;
  deleteBook(id: number): Promise<void>;
}