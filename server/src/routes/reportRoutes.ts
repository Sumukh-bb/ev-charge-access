import { Router } from 'express';
import { createReport, getReports, updateReport } from '../controllers/reportController.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, createReport);
router.get('/', requireAuth, requireAdmin, getReports);
router.patch('/:id', requireAuth, requireAdmin, updateReport);

export default router;
