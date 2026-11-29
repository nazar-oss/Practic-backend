// src/routes/loanRoutes.ts
import { Router } from 'express';
import { LoanController } from '../controllers/loanController';

export const createLoanRoutes = (loanController: LoanController): Router => {
  const router = Router();
  router.post('/', loanController.borrowBook);
  router.patch('/:id/return', loanController.returnBook);
  return router;
};