
// khởi động backend server, thiết lập cổng kết nối (Port), lắng nghe HTTP request

import 'dotenv/config';
import app from './app.js';

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT phải là số nguyên từ 1 đến 65535.');
}

const server = app.listen(port, () => {
    console.log(`Mini Trip Booking API: http://localhost:${port}/api`);
});

server.on('error', (error) => {
    console.error(`Không thể khởi động máy chủ (${error.code}).`);
    process.exitCode = 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close());
}
