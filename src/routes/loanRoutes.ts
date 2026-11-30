import { Router } from 'express';
import { LoanController } from '../controllers/loanController';
import { authMiddleware } from '../middlewares/authMiddleware';

export const createLoanRoutes = (loanController: LoanController): Router => {
  const router = Router();
  router.get('/my', authMiddleware, loanController.getMyLoans);
  router.post('/', authMiddleware, loanController.borrowBook);
  router.patch('/:id/return', authMiddleware, loanController.returnBook);
  return router;
};