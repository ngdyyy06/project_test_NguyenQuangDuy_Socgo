# Mini Trip Booking

Bài thực hành Fullstack JavaScript: tìm chuyến đi, đặt ghế, xem và hủy đơn. Frontend React lấy dữ liệu từ REST API Express; Backend kiểm tra số ghế và tính tổng tiền.

**Tác giả:** Nguyễn Quang Duy.

**CV:** [Intern JavaScript Developer](<Intern javascript developer.pdf>).

## Chức năng

- Tìm theo mã hoặc tên chuyến, không phân biệt chữ hoa/thường và dấu tiếng Việt.
- Mỗi đơn đặt từ **1 đến 4 ghế**, đồng thời không vượt quá số ghế còn trống.
- Backend sinh mã đơn, thời gian đặt và tổng tiền từ giá vé của chuyến đi.
- Tạo đơn giảm đúng ghế; hủy đơn có xác nhận và hoàn lại đúng số ghế. Hủy lại cùng đơn không hoàn thêm ghế.
- Hiển thị trạng thái tải, lỗi, thử lại, thành công và danh sách rỗng; giao diện responsive.
- Frontend không sử dụng thư mục dữ liệu mock; dữ liệu Trip và Booking lấy từ Backend.

## Công nghệ

- Frontend: React, JavaScript/JSX, Vite, CSS thuần, Lucide React, Fetch API, Be Vietnam Pro.
- Backend: Node.js, Express, ES Modules, cors, dotenv, nodemon.
- Kiểm thử: Node.js Test Runner (`node:test`), `node:assert/strict`; ESLint và Vite build.
- Lưu trữ: in-memory trong một Node process, chưa có database.

## Cấu trúc

```text
.
├── frontend/
│   ├── src/
│   │   ├── components/       # Header, Footer, form và danh sách
│   │   ├── pages/            # HomePage điều phối dữ liệu API
│   │   ├── services/         # Fetch client, Trip/Booking services
│   │   ├── styles/           # CSS và design tokens
│   │   └── utils/            # Validation và định dạng tiền
│   ├── tests/
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── routes/           # HTTP method/path
│   │   ├── controllers/      # Request/response
│   │   ├── services/         # Nghiệp vụ tìm kiếm, tiền và ghế
│   │   ├── data/             # Seed và in-memory store
│   │   ├── middlewares/      # 404 và xử lý lỗi tập trung
│   │   └── utils/            # Validation, normalizeText, AppError
│   ├── tests/
│   └── .env.example
├── docs/reports/
└── Intern javascript developer.pdf
```

## Cài đặt và chạy

Yêu cầu Node.js và npm. Dự án đã được kiểm tra với Node **26.14.0**, npm **11.21.3** trên Windows. Dùng `npm ci` để cài đúng phiên bản từ package-lock.

```powershell
git clone https://github.com/ngdyyy06/project_test_NguyenQuangDuy_Socgo.git
cd project_test_NguyenQuangDuy_Socgo
```

Terminal Backend:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run dev
```

Terminal Frontend, bắt đầu từ thư mục gốc repo:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev -- --port 5173 --strictPort
```

Mở [http://localhost:5173](http://localhost:5173). Kiểm tra Backend tại [http://localhost:3000/api/health](http://localhost:3000/api/health). Backend cũng có `npm start` để chạy Node trực tiếp.

Nếu đã có `.env`, kiểm tra cấu hình trước khi sao chép mẫu. Trên macOS/Linux dùng `cp .env.example .env` thay cho `Copy-Item`.

## Biến môi trường

Backend:

```dotenv
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Frontend:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

Vite cần khởi động lại sau khi đổi `.env`. Origin Frontend phải khớp CLIENT_URL; `localhost` và `127.0.0.1` là hai origin khác nhau. Biến `VITE_` công khai trong bundle nên không dùng để lưu secret.

Repo chỉ chứa `.env.example`; `.env`, `node_modules`, `dist` và log được loại bằng `.gitignore`.

## Kiến trúc và nghiệp vụ

```text
React UI → Frontend Service → Fetch → Router → Controller → Service → Data Store
```

Backend là nguồn dữ liệu có thẩm quyền. Frontend chỉ quản lý form và bản dữ liệu API đã tải; sau khi tạo/hủy đơn sẽ tải lại danh sách từ server. GET có cleanup với AbortController, mutation có khóa gửi lặp tại UI.

Backend validation độc lập với Frontend: body Object không rỗng, tripId String có tồn tại, tên trim dài 2–100 ký tự với chữ cái/dấu/khoảng trắng, quantity phải là JSON Number nguyên an toàn từ 1 đến 4 và đủ ghế. Giá và tổng tiền do Backend quyết định; không tin giá client gửi.

Service thao tác trên các bản sao rồi cập nhật cả trips/bookings trong một luồng đồng bộ, không có await giữa kiểm tra và ghi ghế. Cách này dành cho in-memory trong một process, không phải transaction database nhiều tiến trình.

## REST API

Base URL: `http://localhost:3000/api`.

| Method | Endpoint | Kết quả |
|---|---|---|
| GET | /health | Trạng thái máy chủ |
| GET | /trips | Tất cả chuyến |
| GET | /trips?keyword=hai%20phong | Tìm theo tên/mã |
| GET | /trips/:id | Chi tiết chuyến |
| GET | /bookings | Danh sách đơn hoạt động |
| GET | /bookings/:id | Chi tiết đơn |
| POST | /bookings | Tạo đơn và giảm ghế |
| DELETE | /bookings/:id | Hủy đơn và hoàn ghế |

POST dùng `Content-Type: application/json`, ví dụ:

```json
{
  "tripId": "R01",
  "customerName": "Nguyễn Văn An",
  "quantity": 2
}
```

Thành công: `{ "success": true, "data": ... }`. Booking chứa `id`, `tripId`, `tripName`, `customerName`, `quantity`, `totalPrice`, `createdAt`. Lỗi: `{ "success": false, "message": "..." }`.

HTTP status: 200 khi đọc/hủy, 201 khi tạo; 400 khi input/JSON không hợp lệ, 404 khi không tìm thấy, 409 khi thiếu ghế hoặc xung đột trạng thái, 500 khi lỗi nội bộ. Tìm kiếm không có kết quả trả 200 với Array rỗng. GET `/` cũng là health check.

## Kiểm thử và build

Trong `backend`:

```powershell
npm test
```

Trong `frontend`:

```powershell
npm test
npm run lint
npm run build
```

Backend tests kiểm tra API, validation, tiền, giảm/hoàn ghế, hủy lặp và nhiều request tranh ghế cuối. Frontend tests kiểm tra API client, encode URL, lỗi HTTP/mạng/JSON/abort và validation giới hạn 4 ghế. Test runner tự quản lý server cổng động và reset dữ liệu, không cần server dev đang chạy.

Build tạo `frontend/dist`. Sau khi dừng Vite dev, có thể xem thử bằng `npm run preview -- --port 5173 --strictPort` trong frontend; Backend vẫn cần chạy. Chưa triển khai hosting production.

## Giới hạn hiện tại

- Booking tồn tại khi refresh Frontend nếu Backend còn hoạt động; dữ liệu phát sinh mất khi Backend restart, seed được khôi phục.
- Chưa có database, lưu trữ vĩnh viễn, authentication hoặc phân quyền. BookingList là dữ liệu chung của ứng dụng mẫu.
- Chỉ dùng một Node process; chưa bảo đảm nhất quán giữa nhiều máy chủ.
- Chưa có realtime/polling và idempotency key; tab khác tải lại dữ liệu khi có request tiếp theo.
- Regex tên giữ quy tắc hiện tại, chưa hỗ trợ dấu nháy/gạch nối trong tên quốc tế.

Hướng phát triển khi có yêu cầu: database với transaction/cập nhật có điều kiện, tài khoản và quyền riêng tư, idempotency, CI và E2E nhiều trình duyệt.
