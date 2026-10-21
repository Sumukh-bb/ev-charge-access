import { Router } from 'express';
import { getFavourites, addFavourite, removeFavourite } from '../controllers/favouriteController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', getFavourites);
router.post('/:stationId', addFavourite);
router.delete('/:stationId', removeFavourite);

export default router;
