import { Router } from 'express';
import { getAdminStats, resetDataSeed, importOSMStations } from '../controllers/adminController.js';
import { getReports, updateReport } from '../controllers/reportController.js';
import { getAllReviews, updateReviewStatus } from '../controllers/reviewController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Protect all admin routes
router.use(requireAuth, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/reports', getReports);
router.patch('/reports/:id', updateReport);
router.get('/reviews', getAllReviews);
router.patch('/reviews/:id', updateReviewStatus);
router.post('/reset-seed', resetDataSeed);
router.post('/import-osm', importOSMStations);

export default router;
