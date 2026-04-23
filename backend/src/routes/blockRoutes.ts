import { Router } from 'express';
import { getBlocks, createBlock, updateBlock, deleteBlock } from '../controllers/blockController';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

router.get('/api/v1/blocks', authMiddleware, getBlocks);
router.post('/api/v1/blocks', authMiddleware, requireRole('SUPERGOD'), createBlock);
router.put('/api/v1/blocks/:id', authMiddleware, requireRole('SUPERGOD'), updateBlock);
router.delete('/api/v1/blocks/:id', authMiddleware, requireRole('SUPERGOD'), deleteBlock);

export default router;