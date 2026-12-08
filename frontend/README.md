# Mini Trip Booking — Frontend

React/JSX + Vite, JavaScript và CSS thuần. Dùng Fetch để kết nối Backend, tối đa **4 ghế mỗi đơn**. Không còn dùng Mock Data cho nghiệp vụ chạy thật.

Hướng dẫn cài đặt, cấu hình `.env`, khởi động hai ứng dụng, API và giới hạn: [README dự án](../README.md).

Trong thư mục frontend:

```powershell
npm ci
npm run dev -- --port 5173 --strictPort
```

Backend phải chạy cổng3000, `.env` Frontend đặt `VITE_API_URL=http://localhost:3000/api`. Mở `http://localhost:5173` để khớp CLIENT_URL.

```powershell
npm test
npm run lint
npm run build
```

Chi tiết kiến trúc, API, kiểm thử và giới hạn: [README dự án](../README.md).
