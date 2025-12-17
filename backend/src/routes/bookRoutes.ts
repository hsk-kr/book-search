import { Router } from 'express';
import { searchBooksController } from '../controllers/bookController';

const router = Router();

router.get('/', searchBooksController);

export default router;
