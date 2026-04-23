import { Router } from 'express';
import { getSchools, createSchool, updateSchool, deleteSchool } from '../controllers/schoolController';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

router.get('/api/v1/schools', authMiddleware, getSchools);
router.post('/api/v1/schools', authMiddleware, requireRole('SUPERGOD'), createSchool);
router.put('/api/v1/schools/:id', authMiddleware, requireRole('SUPERGOD'), updateSchool);
router.delete('/api/v1/schools/:id', authMiddleware, requireRole('SUPERGOD'), deleteSchool);

export default router;