import { Router } from 'express';
import {
  bookmarkController,
  getBookmarksController,
  unbookmarkController
} from '../controllers/bookmarkController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);
router.post('/', bookmarkController);
router.delete('/:bookId', unbookmarkController);
router.get('/', getBookmarksController);

export default router;
