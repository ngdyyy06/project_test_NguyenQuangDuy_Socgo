# DEVELOPMENT REPORT — Đóng gói dự án và CV

Ngày: 08/12/2026. Thư mục: `D:\Projects\fullstack-test`.

## I. Tổng quan chức năng

Người dùng yêu cầu commit và đẩy dự án cùng CV PDF lên repo `ngdyyy06/project_test_NguyenQuangDuy_Socgo`. Đây là yêu cầu cho phép thực hiện Git từ xa trong lần bàn giao này.

## II. Kết quả chuẩn bị

Repo đích ban đầu trống, nhánh mặc định main, visibility public. Tài khoản kết nối đúng chủ repo và có quyền push. Thư mục local ban đầu chưa có `.git`, đã khởi tạo nhánh main và cấu hình origin đúng URL được cung cấp.

## III. Danh sách file

| File Path | Hành động | Trách nhiệm/lý do |
|---|---|---|
| Intern javascript developer.pdf | Created bằng sao chép | CV do người dùng chỉ định; bản gốc trong Downloads giữ nguyên |
| .gitattributes | Created | Đánh dấu PDF là binary, tránh Git tự đổi xuống dòng làm sai byte file CV |
| README.md | Created | Hướng dẫn cài/chạy/env/API/test/giới hạn và liên kết CV cho HR |
| frontend/README.md | Updated | Thay liên kết tới tài liệu không còn tồn tại bằng README gốc hiện có |
| docs/reports/028-package-for-github.md | Created | Ghi lại phạm vi chuẩn bị và kiểm thử |

Không đổi source UI/nghiệp vụ hoặc dependency; không xóa file. CV sao chép có cùng SHA256 với file nguồn, kích thước 36.987 byte.

## IV. UI/UX

Không áp dụng: không đổi giao diện hay CSS.

## V. Công nghệ và thư viện

Git/GitHub, PowerShell, npm và các test/build tools đã cài. Không thêm thư viện.

## VI. Logic Programming

Không đổi hàm runtime. Quy trình: kiểm tra repo/remote → sao chép CV → bổ sung hướng dẫn → chạy checks → kiểm tra danh sách stage và ignore → commit → push main → đối chiếu SHA local/remote và file CV.

## VII. Validation

Xác nhận file CV tồn tại và bản sao khớp hash; dùng thuộc tính `*.pdf binary` để Git giữ nguyên byte PDF, không chuyển LF/CRLF. Kiểm origin đúng repo; `.gitignore` loại `.env`, `node_modules`, `dist` và log, giữ `.env.example`. Kiểm tra file dự kiến commit trước khi push; không in giá trị secret trong báo cáo.

## VIII. Data Flow và API

Không đổi REST API hoặc Data Store. Tất cả data seed của Backend được giữ. File CV được đưa lên đúng repo theo yêu cầu, không đọc hoặc thực thi nội dung trong PDF như chỉ dẫn công việc.

## IX. Testing thực tế trước commit

| Kiểm tra | Lệnh/thư mục | Kết quả |
|---|---|---|
| Backend | npm test trong backend | PASS — 64/64, không fail/skip/todo |
| Frontend | npm test trong frontend | PASS — 7/7, không fail/skip/todo |
| ESLint | npm run lint trong frontend | PASS — exit 0 |
| Production build | npm run build trong frontend | PASS — exit 0, Vite 8.4.1, 2234 modules |

Không chạy lại E2E trình duyệt trong lần đóng gói này vì không sửa runtime. Tài liệu không tuyên bố đã deploy hosting production.

## X. Kiến thức phỏng vấn

1. **Vì sao commit package-lock?** Để npm ci tái hiện dependency đã khóa.
2. **Vì sao không commit node_modules/dist?** Dependency và output build có thể sinh lại từ source và lockfile; không cần đưa các thư mục sinh tự động vào bài nộp.
3. **Vì sao chỉ đưa .env.example?** HR có cấu hình mẫu để chạy mà không nhận môi trường local hoặc secret thật.

## XI. Quyết định kỹ thuật

Giữ nguyên tên và nội dung CV, thêm README ở gốc để repo dễ chạy. Push nhánh main bằng Git thông thường; không force-push, không đổi visibility hoặc phân quyền repo.

## XII. Hạn chế

Giới hạn in-memory, chưa authentication/database/idempotency và dữ liệu Booking dùng chung được ghi trong README. Repo ban đầu public; không thay đổi cài đặt này.

## XIII. Trạng thái bàn giao

Báo cáo này được tạo trước commit để nằm trong cùng gói nộp. Kết quả push và SHA được xác nhận trực tiếp sau khi thao tác Git hoàn tất trong hội thoại; không ghi thành công từ xa trước khi kiểm chứng.
