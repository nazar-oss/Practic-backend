import { PrismaClient, Book, Category } from '@prisma/client';
import { BookResponseDto, CreateBookDto, UpdateBookDto } from '../dtos/BookDto';
import { IBookService } from './IBookService';

type BookWithCategory = Book & { category: Category };

export class BookService implements IBookService {
  constructor(private readonly prisma: PrismaClient) {}

  // Мапінг сутності БД (Entity) у вихідний DTO
  private toResponseDto(entity: BookWithCategory): BookResponseDto {
    return {
      id: entity.id,
      title: entity.title,
      author: entity.author,
      isbn: entity.isbn,
      publishYear: entity.publishYear,
      categoryId: entity.categoryId,
      categoryName: entity.category.name,
    };
  }

  // READ (список із фільтрацією за categoryId та пошуком)
  async getAllBooks(categoryId?: number, search?: string): Promise<BookResponseDto[]> {
    const books = await this.prisma.book.findMany({
      where: {
        isDeleted: false,
        ...(categoryId ? { categoryId } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { author: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: { id: 'asc' },
    });

    return books.map((book) => this.toResponseDto(book));
  }

  // READ (один об'єкт за ID з перевіркою на null)
  async getBookById(id: number): Promise<BookResponseDto> {
    const book = await this.prisma.book.findFirst({
      where: { id, isDeleted: false },
      include: { category: true },
    });

    if (!book) {
      throw new Error('NOT_FOUND');
    }

    return this.toResponseDto(book);
  }

  // CREATE
  async createBook(dto: CreateBookDto): Promise<BookResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { id: Number(dto.categoryId) },
    });

    if (!category) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    const created = await this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        isbn: dto.isbn,
        publishYear: dto.publishYear ?? null,
        categoryId: Number(dto.categoryId),
        internalNotes: dto.internalNotes ?? null,
      },
      include: { category: true },
    });

    return this.toResponseDto(created);
  }

  // UPDATE
  async updateBook(id: number, dto: UpdateBookDto): Promise<BookResponseDto> {
    const existing = await this.prisma.book.findFirst({
      where: { id, isDeleted: false },
    });

    if (!existing) {
      throw new Error('NOT_FOUND');
    }

    const updated = await this.prisma.book.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.author !== undefined ? { author: dto.author } : {}),
        ...(dto.isbn !== undefined ? { isbn: dto.isbn } : {}),
        ...(dto.publishYear !== undefined ? { publishYear: dto.publishYear } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: Number(dto.categoryId) } : {}),
        ...(dto.internalNotes !== undefined ? { internalNotes: dto.internalNotes } : {}),
      },
      include: { category: true },
    });

    return this.toResponseDto(updated);
  }

  // DELETE (логічне видалення — Soft Delete)
  async deleteBook(id: number): Promise<void> {
    const existing = await this.prisma.book.findFirst({
      where: { id, isDeleted: false },
    });

    if (!existing) {
      throw new Error('NOT_FOUND');
    }

    await this.prisma.book.update({
      where: { id },
      data: { isDeleted: true },
    });
  }
}