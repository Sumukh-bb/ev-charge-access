import { Router } from 'express';
import { calculateChargingCost } from '../controllers/costController.js';

const router = Router();

router.post('/calculate', calculateChargingCost);

export default router;
