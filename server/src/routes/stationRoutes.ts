import { Router } from 'express';
import {
  getStations,
  getStationById,
  createStation,
  updateStation,
  deleteStation,
} from '../controllers/stationController.js';
import { getReviewsForStation, createReview } from '../controllers/reviewController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getStations);
router.get('/:id', getStationById);
router.post('/', requireAuth, requireAdmin, createStation);
router.put('/:id', requireAuth, requireAdmin, updateStation);
router.delete('/:id', requireAuth, requireAdmin, deleteStation);

// Nested reviews endpoints: /api/stations/:id/reviews
router.get('/:id/reviews', getReviewsForStation);
router.post('/:id/reviews', requireAuth, createReview);

export default router;
