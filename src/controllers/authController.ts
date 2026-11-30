import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { AuthRequest } from '../middlewares/authMiddleware';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password, fullName } = req.body;

      if (!email || !password || !fullName) {
        res.status(400).json({ error: 'Заповніть усі поля: email, password та fullName.' });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({ error: 'Пароль має містити щонайменше 6 символів.' });
        return;
      }

      const result = await this.authService.register(email.trim(), password, fullName.trim());
      res.status(201).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка реєстрації.';
      res.status(400).json({ error: message });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Введіть email та пароль.' });
        return;
      }

      const result = await this.authService.login(email.trim(), password);
      res.status(200).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Помилка входу.';
      res.status(401).json({ error: message });
    }
  };

  me = async (req: AuthRequest, res: Response): Promise<void> => {
    res.status(200).json({ user: req.user });
  };
}