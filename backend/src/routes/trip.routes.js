import { Router } from 'express';
import { getTrips, getTripById } from '../controllers/trip.controller.js';

const router = Router();
router.get('/', getTrips);
router.get('/:id', getTripById);

export default router;
