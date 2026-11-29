export interface CreateBookDto {
  title: string;
  author: string;
  isbn: string;
  publishYear?: number | null;
  categoryId: number;
  internalNotes?: string | null;
}

export interface UpdateBookDto {
  title?: string;
  author?: string;
  isbn?: string;
  publishYear?: number | null;
  categoryId?: number;
  internalNotes?: string | null;
}

export interface BookResponseDto {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publishYear: number | null;
  categoryId: number;
  categoryName: string;
}