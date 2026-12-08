
// khởi tạo ứng dụng express, cấu hình middleware, đăng kí các routes, thiết lập cơ chế xử lí lỗi và kết nối tới backend

import express from 'express';
import cors from 'cors';
import tripRoutes from './routes/trip.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();
app.disable('x-powered-by');
// Extended parser cho phép phát hiện và từ chối keyword dạng Object/Array.
app.set('query parser', 'extended');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

function healthCheck(req, res) {
    res.json({ success: true, data: { status: 'ok' } });
}

app.get('/', healthCheck);
app.get('/api/health', healthCheck);
app.use('/api/trips', tripRoutes);
app.use('/api/bookings', bookingRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
