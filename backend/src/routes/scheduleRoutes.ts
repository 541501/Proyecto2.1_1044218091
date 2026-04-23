import { Router } from 'express';
import { getSchedulesByRoom, createSchedule, deleteSchedule } from '../controllers/scheduleController';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

router.get('/api/v1/schedules/room/:roomId', authMiddleware, getSchedulesByRoom);
router.post('/api/v1/schedules', authMiddleware, requireRole('SUPERGOD', 'SCHOOL'), createSchedule);
router.delete('/api/v1/schedules/:id', authMiddleware, requireRole('SUPERGOD', 'SCHOOL'), deleteSchedule);

export default router;