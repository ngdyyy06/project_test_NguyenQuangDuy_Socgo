// định tuyến các HTTP request liên quan đến chức năng đặt vé

import { Router } from 'express';
import { getBookings, getBookingById, createBooking, cancelBooking } from '../controllers/booking.controller.js';

const router = Router();
router.get('/', getBookings);
router.get('/:id', getBookingById);
router.post('/', createBooking);
router.delete('/:id', cancelBooking);

export default router;
