import { Router } from 'express';
import { estimateTrip, getUserTrips } from '../controllers/tripController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/estimate', optionalAuth, estimateTrip);
router.get('/my-trips', requireAuth, getUserTrips);

export default router;
