import { Router } from 'express';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../controllers/roomController';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

router.get('/api/v1/rooms', authMiddleware, getRooms);
router.post('/api/v1/rooms', authMiddleware, requireRole('SUPERGOD'), createRoom);
router.put('/api/v1/rooms/:id', authMiddleware, requireRole('SUPERGOD'), updateRoom);
router.delete('/api/v1/rooms/:id', authMiddleware, requireRole('SUPERGOD'), deleteRoom);

export default router;