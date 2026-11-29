import { Loan } from '@prisma/client';

export interface ILoanService {
  borrowBook(userId: number, bookId: number): Promise<Loan>;
  returnBook(loanId: number): Promise<Loan>;
}