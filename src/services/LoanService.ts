import { PrismaClient, Loan } from '@prisma/client';
import { ILoanService } from './ILoanService';

export class LoanService implements ILoanService {
  private readonly MAX_ACTIVE_LOANS = 3;

  constructor(private readonly prisma: PrismaClient) {}

  async borrowBook(userId: number, bookId: number): Promise<Loan> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('Користувача не знайдено.');
    }

    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book || book.isDeleted) {
      throw new Error('Книгу не знайдено в базі даних бібліотеки.');
    }

    const activeBookLoan = await this.prisma.loan.findFirst({
      where: { bookId, returnedAt: null },
    });
    if (activeBookLoan) {
      throw new Error('Ця книга зараз уже видана і тимчасово недоступна.');
    }

    const userActiveLoansCount = await this.prisma.loan.count({
      where: { userId, returnedAt: null },
    });
    if (userActiveLoansCount >= this.MAX_ACTIVE_LOANS) {
      throw new Error(`Перевищено ліміт активних видач (максимум ${this.MAX_ACTIVE_LOANS} книги).`);
    }

    return this.prisma.loan.create({
      data: { userId, bookId },
      include: {
        book: {
          include: { category: true },
        },
      },
    });
  }

  async returnBook(loanId: number, userId: number): Promise<Loan> {
    const loan = await this.prisma.loan.findUnique({ where: { id: loanId } });
    if (!loan) {
      throw new Error('Запис про видачу книги не знайдено.');
    }
    if (loan.userId !== userId) {
      throw new Error('Ви не можете повернути книгу іншого користувача.');
    }
    if (loan.returnedAt !== null) {
      throw new Error('Цю книгу вже було повернуто раніше.');
    }

    return this.prisma.loan.update({
      where: { id: loanId },
      data: { returnedAt: new Date() },
    });
  }

  async getUserLoans(userId: number): Promise<Loan[]> {
    return this.prisma.loan.findMany({
      where: {
        userId,
        returnedAt: null,
      },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { borrowedAt: 'desc' },
    });
  }
}