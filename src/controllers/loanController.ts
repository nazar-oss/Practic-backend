import { Response } from 'express';
import { ILoanService } from '../services/ILoanService';
import { AuthRequest } from '../middlewares/authMiddleware';

export class LoanController {
  constructor(private readonly loanService: ILoanService) {}

  borrowBook = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const bookId = Number(req.body.bookId);

      if (!userId) {
        res.status(401).json({ error: 'Необхідна авторизація.' });
        return;
      }

      if (!bookId) {
        res.status(400).json({ error: 'Необхідно вказати коректний bookId.' });
        return;
      }

      const loan = await this.loanService.borrowBook(userId, bookId);
      res.status(201).json(loan);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка обробки запиту.';
      res.status(400).json({ error: message });
    }
  };

  returnBook = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const loanId = Number(req.params.id);

      if (!userId) {
        res.status(401).json({ error: 'Необхідна авторизація.' });
        return;
      }

      const loan = await this.loanService.returnBook(loanId, userId);
      res.status(200).json(loan);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка повернення книги.';
      res.status(400).json({ error: message });
    }
  };

  getMyLoans = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: 'Необхідна авторизація.' });
        return;
      }

      const loans = await this.loanService.getUserLoans(userId);
      res.status(200).json(loans);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка отримання полиці.';
      res.status(500).json({ error: message });
    }
  };
}