import { Router } from 'express';
import { searchTeachers, getTeacherById } from '../controllers/searchController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/api/v1/search/teachers', authMiddleware, searchTeachers);
router.get('/api/v1/search/teachers/:id', authMiddleware, getTeacherById);

export default router;