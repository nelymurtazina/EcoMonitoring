import { Router } from 'express';
import {
  getUserPortfolio,
  addToPortfolio,
  removeFromPortfolio
} from '../controllers/portfolio.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validateAddToPortfolio, validateId } from '../middleware/validation.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', getUserPortfolio);
router.post('/', validateAddToPortfolio, addToPortfolio);
router.delete('/:id', validateId, removeFromPortfolio);

export default router;



