// src/controllers/loanController.ts
import { Request, Response } from 'express';
import { ILoanService } from '../services/ILoanService';

export class LoanController {
  constructor(private readonly loanService: ILoanService) {}

  borrowBook = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = Number(req.body.userId);
      const bookId = Number(req.body.bookId);

      if (!userId || !bookId) {
        res.status(400).json({ error: 'Необхідно вказати коректні userId та bookId.' });
        return;
      }

      const loan = await this.loanService.borrowBook(userId, bookId);
      res.status(201).json(loan);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка обробки запиту.';
      res.status(400).json({ error: message });
    }
  };

  returnBook = async (req: Request, res: Response): Promise<void> => {
    try {
      const loanId = Number(req.params.id);
      const loan = await this.loanService.returnBook(loanId);
      res.status(200).json(loan);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка повернення книги.';
      res.status(400).json({ error: message });
    }
  };
}