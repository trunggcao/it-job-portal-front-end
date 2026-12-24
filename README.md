# IT Job Portal — Tài liệu Hệ thống (Frontend & Backend)

**IT Job Portal** là nền tảng tuyển dụng việc làm ngành Công nghệ Thông tin tập trung vào nhóm ứng viên mới vào nghề (**Intern, Fresher, Junior**), hỗ trợ kết nối ba vai trò trên cùng một hệ thống:

- **Ứng viên (`ROLE_CANDIDATE`):** Quản lý hồ sơ năng lực, kỹ năng, trạng thái sẵn sàng nhận việc (`isOpenToWork`), danh sách dự án cá nhân kèm liên kết mã nguồn/demo, tìm kiếm/lọc tin tuyển dụng, nộp CV PDF và theo dõi trạng thái hồ sơ.
- **Nhà tuyển dụng (`ROLE_EMPLOYER`):** Tạo hồ sơ công ty, gửi yêu cầu xác thực doanh nghiệp kèm giấy phép kinh doanh, nạp điểm thanh toán trực tuyến qua Stripe, đăng/gia hạn/đóng tin tuyển dụng, duyệt CV và mở khóa/liên hệ hồ sơ ứng viên.
- **Quản trị viên (`ROLE_ADMIN`):** Duyệt/từ chối xác thực công ty, kiểm duyệt tin tuyển dụng và chuẩn hóa kỹ năng mới, quản lý gói điểm thanh toán, lịch sử giao dịch, kỹ năng, người dùng và nội dung Blog.

---

## 1. Kiến trúc công nghệ 

| Tầng | Công nghệ / Phiên bản | Vai trò chính |
|---|---|---|
| **Frontend** | React `19.2.6`, Vite `8.0.12`, React Router DOM `7.17.0`, Axios `1.17.0`, Bootstrap `5.3.8`, React Toastify `11.1.0`, `@stomp/stompjs` `7.5.0`, `sockjs-client` `1.6.1` | Giao diện SPA responsive (triển khai trên **Vercel**), phân quyền tuyến, gọi REST API (JWT) và nhận thông báo thời gian thực (`/ws`) |
| **Backend** | Java `21`, Spring Boot `4.0.6` (WebMVC, Spring Security + OAuth2 Resource Server JWT `HS512`, Spring Data JPA/Hibernate, Validation, WebSocket STOMP + SockJS, Spring Mail) | Xử lý nghiệp vụ REST API (`/api/v1.0/*`), bảo mật JWT stateless, phân quyền RBAC và đẩy thông báo WebSocket (triển khai trên **Render**) |
| **Cơ sở dữ liệu** | MySQL `8` (**Aiven Cloud**, kết nối TLS `sslMode=REQUIRED`) | Lưu trữ người dùng, hồ sơ ứng viên, công ty, xác thực, tin tuyển dụng, hồ sơ ứng tuyển, giao dịch thanh toán và thông báo |
| **Dịch vụ tích hợp** | **Cloudinary**, **Stripe** (Checkout + Webhook), **Brevo** HTTPS API / Gmail SMTP | Lưu trữ CV PDF & ảnh, thanh toán gói điểm, gửi email kích hoạt và thông báo nghiệp vụ |
| **Kiểm thử & CI/CD** | GitHub Actions, **Vitest** `5.1.2`, **ESLint** `10.3.0`, `jscpd`, **Gitleaks**, **Trivy**, **SonarQube**, Maven (`mvnw`) | Tự động lint, chạy unit test, đo tỷ lệ lặp mã, quét secret lịch sử Git, quét lỗ hổng và kích hoạt deploy lên Render / Vercel |

---

## 2. Hướng dẫn cài đặt và vận hành

### 2.1. Yêu cầu môi trường (Local)
- **Backend:** **JDK 21** (bắt buộc theo `<java.version>21</java.version>` trong `itjobportal/pom.xml`), **MySQL 8+** (cục bộ hoặc Aiven Managed MySQL), tùy chọn **Docker**.
- **Frontend:** **Node.js `>= 20.x`** và **npm `>= 10.x`**.
- **Công cụ chung:** Git.

### 2.2. Cài đặt & chạy Backend (`itjobportal/`)

1. **Cấu hình biến môi trường (`.env`):
   ```env
   # Server & URLs
   PORT=5454
   FRONTEND_URL=http://localhost:3000
   APP_BACKEND_URL=http://localhost:5454

   # Database MySQL (Aiven hoặc local)
   DB_HOST=your-mysql-host
   DB_PORT=3306
   DB_NAME=defaultdb
   DB_USERNAME=your-db-username
   DB_PASSWORD=your-db-password

   # Bảo mật JWT (chuỗi bí mật đủ dài cho HS512)
   SECRETKEY=your-hs512-secret-key

   # Email (SMTP Gmail cho local; bổ sung BREVO_API_KEY khi chạy trên Render)
   GMAIL_USERNAME=your-email@gmail.com
   GMAIL_PASSWORD=your-gmail-app-password
   GMAIL_FROM_EMAIL=your-email@gmail.com
   BREVO_API_KEY=

   # Cloudinary
   CLOUD_NAME=your-cloudinary-cloud-name
   API_KEY=your-cloudinary-api-key
   API_SECRET=your-cloudinary-api-secret

   # Stripe
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK=whsec_...
   ```

   > **Lưu ý khi dùng Aiven MySQL:** Aiven mặc định bật `mysql.sql_require_primary_key = Enabled`. Để Hibernate `ddl-auto=update` tạo được 5 bảng phụ (`tbl_company_verification_files`, `tbl_profile_skills`, `job_skill`, `tbl_job_other_skills`, `tbl_project_links`), cần tạm tắt `mysql.sql_require_primary_key` trong *Aiven Console → Service settings → Advanced configuration* (hoặc bổ sung khóa chính cho các bảng phụ).

2. **Biên dịch, kiểm thử và khởi chạy Backend:**
   ```powershell
   cd itjobportal
   .\mvnw.cmd validate test-compile
   .\mvnw.cmd test
   .\mvnw.cmd spring-boot:run
   ```
   Hoặc chạy bằng Docker:
   ```powershell
   docker build -t itjobportal-backend ./itjobportal
   docker run -p 5454:5454 --env-file ./itjobportal/.env itjobportal-backend
   ```

### 2.3. Cài đặt & chạy Frontend (`it-job-portal-frontend/`)

1. **Clone và cài dependencies:**
   ```bash
   git clone https://github.com/trunggcao/it-job-portal-front-end.git
   cd it-job-portal-front-end
   npm ci
   ```

2. **Cấu hình biến môi trường:** Tạo file `.env.local` từ `.env.example`:
   ```env
   VITE_API_BASE_URL=http://localhost:5454/api/v1.0
   ```
   *(Mặc định fallback về `http://localhost:5454/api/v1.0` nếu không khai báo.)*

3. **Chạy dev server (cổng `3000`):**
   ```bash
   npm run dev
   ```

4. **Các lệnh kiểm tra chất lượng Frontend:**

   | Lệnh | Mục đích |
   |---|---|
   | `npm run lint` | Chạy ESLint kiểm tra cú pháp, Hooks và React Compiler rules (`0` lỗi) |
   | `npm test` | Chạy toàn bộ unit test bằng Vitest (`11/11` tests pass) |
   | `npm run build` | Đóng gói bản production tối ưu vào thư mục `dist/` |
   | `npm run preview` | Xem trước bản build production trong `dist/` |
   | `npx jscpd src --threshold 3 --ignore "**/*.html,**/__tests__/**"` | Kiểm tra tỷ lệ mã trùng lặp (`≤ 3%`) |

### 2.4. Triển khai Production (Aiven + Render + Vercel + GitHub Actions)

1. **Aiven MySQL:** Tạo database `defaultdb`, tắt `mysql.sql_require_primary_key` (nếu dùng schema hiện tại) và lấy thông số `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`.
2. **Render (Backend):** Tạo Web Service từ repo Backend với **Root Directory** `itjobportal/`, runtime **Docker**, điền toàn bộ biến môi trường ở mục 2.2 (với `FRONTEND_URL=https://it-job-portal-front-end.vercel.app`, `APP_BACKEND_URL=https://it-job-portal-t3f6.onrender.com`, kèm `BREVO_API_KEY` gửi mail qua HTTPS `443`). Tắt `Auto-Deploy = Off` trên Render và lưu **Deploy Hook** vào GitHub Secret `RENDER_DEPLOY_HOOK_URL`.
3. **Vercel (Frontend):** Import repo `trunggcao/it-job-portal-front-end` (nhánh `main`), đặt `VITE_API_BASE_URL=https://it-job-portal-t3f6.onrender.com/api/v1.0` *(không có `/` ở cuối)*; tạo **Deploy Hook** lưu vào GitHub Secret `VERCEL_DEPLOY_HOOK_URL`. Nhờ `vercel.json` (`"deploymentEnabled": { "main": false }`), Vercel chỉ triển khai sau khi 5 chặng CI trước đó của GitHub Actions đều pass.

---

## 3. Sơ đồ triển khai hệ thống (Deployment Diagram)

```mermaid
flowchart TB
    subgraph Client["Thiết bị người dùng (Desktop / Mobile)"]
        Browser["Trình duyệt Web<br/>(Ứng viên / Nhà tuyển dụng / Quản trị viên)"]
    end

    subgraph Vercel["Vercel Platform"]
        VercelCDN["Vercel Edge / Static Hosting"]
        FrontendApp["ReactJS SPA (dist/)<br/>https://it-job-portal-front-end.vercel.app<br/>Env: VITE_API_BASE_URL"]
        VercelCDN --- FrontendApp
    end

    subgraph Render["Render Cloud (Web Service)"]
        RenderProxy["Render HTTPS Reverse Proxy<br/>(Port 443 -> Internal Port 10000)"]
        DockerEnv["Docker Container<br/>(eclipse-temurin:21-jre-alpine)"]
        BackendApp["app.jar (Spring Boot 4.0.6 / Java 21)<br/>REST API (/api/v1.0) + JWT + STOMP WebSocket"]
        RenderProxy --> DockerEnv
        DockerEnv --- BackendApp
    end

    subgraph Aiven["Aiven Cloud"]
        MySQLEnv["Managed MySQL 8"]
        AivenDB[("defaultdb<br/>(tbl_users, tbl_jobs, tbl_companies,<br/>tbl_resumes, tbl_notifications...)")]
        MySQLEnv --- AivenDB
    end

    subgraph External["Dịch vụ bên ngoài (HTTPS 443)"]
        Cloudinary["Cloudinary<br/>Lưu trữ CV PDF, Logo, Ảnh"]
        Stripe["Stripe<br/>Checkout + Webhook"]
        Brevo["Brevo Email API<br/>Gửi email xác thực & thông báo"]
    end

    subgraph CICD["GitHub & GitHub Actions"]
        PipelineFE["Frontend CI/CD (.github/workflows/ci.yml)<br/>1. Lint -> 2. Test -> 3. Build & jscpd -> 4. Gitleaks/Trivy -> 5. SonarQube -> 6. Vercel Hook"]
        PipelineBE["Backend CI/CD (.github/workflows/ci-cd.yml)<br/>1. Lint -> 2. Test -> 3. Build JAR/Docker -> 4. Trivy Scan -> 5. Render Hook"]
    end

    Browser -- "HTTPS (443)<br/>Tải giao diện ReactJS" --> VercelCDN
    Browser -- "HTTPS (443) /api/v1.0/*<br/>REST API + JWT Bearer" --> RenderProxy
    Browser <-->|"WSS (443) /api/v1.0/ws, /ws-native<br/>Thông báo thời gian thực (STOMP)"| RenderProxy

    BackendApp -- "JDBC / MySQL TCP + TLS<br/>(sslMode=REQUIRED)" --> MySQLEnv
    BackendApp -- "HTTPS (443)" --> Cloudinary
    BackendApp -- "HTTPS (443)" --> Stripe
    Stripe -- "HTTPS POST (443)<br/>Webhook" --> RenderProxy
    BackendApp -- "HTTPS POST (443)" --> Brevo

    PipelineFE -. "Vercel Deploy Hook (nhánh main)" .-> VercelCDN
    PipelineBE -. "Render Deploy Hook (nhánh main)" .-> RenderProxy
```
---

## 4. Danh mục nợ kỹ thuật (Technical Debt) và kế hoạch xử lý

| Mã | Phân hệ | Hạng mục nợ kỹ thuật | Hiện trạng & Rủi ro | Mức độ | Kế hoạch xử lý đề xuất |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | Backend | **Còn API nhận ID người dùng từ request** | Vài endpoint vẫn nhận `userId`/`employerId` trực tiếp từ tham số request thay vì lấy hoàn toàn từ phiên xác thực phía máy chủ. | Trung bình | Chuẩn hóa việc lấy thông tin người dùng hiện tại trực tiếp từ `SecurityContext` trên toàn bộ endpoint bảo vệ — *Ngắn hạn*. |
| **2** | Backend | **Chưa quản lý migration CSDL & 5 bảng phụ thiếu khóa chính** | Đang để Hibernate tự cập nhật bảng (`ddl-auto=update`); 5 bảng phụ chưa có khóa chính nên phải tắt ràng buộc khóa chính trên Aiven MySQL. | Trung bình | Bổ sung khóa chính chuẩn cho các bảng phụ |
| **3** | Backend | **Gửi email đồng bộ khi đăng ký tài khoản** | Việc gửi mail kích hoạt chạy đồng bộ trong API đăng ký nên nếu Brevo gặp lỗi hoặc chưa duyệt tài khoản gửi thì người dùng nhận lỗi `500`. | Thấp | Chuyển gửi email sang bất đồng bộ, bổ sung API gửi lại email kích hoạt và xác minh tên miền gửi riêng cho Brevo|
| **4** | Frontend | **Chưa có trang báo lỗi đường dẫn (`404`)** | Trong `App.jsx` chưa khai báo route dự phòng (`path="*"`); khi người dùng nhập sai URL trên trình duyệt sẽ hiển thị vùng nội dung trống thay vì thông báo không tìm thấy trang. | Thấp | Bổ sung trang `NotFound` (`404`) kèm nút quay về trang chủ và khai báo `<Route path="*" ... />` trong `App.jsx`|
| **5** | Backend | **Máy chủ gói miễn phí ngủ khi không dùng, lần đầu mở chậm khoảng 50 giây** | Backend chạy trên Render gói miễn phí nên tự tạm dừng khi không có truy cập; lần mở đầu tiên sau thời gian nghỉ bị trễ khoảng `50` giây để khởi động lại container. | Thấp | Cấu hình công cụ ping định kỳ `/api/v1.0/health` (như UptimeRobot) trong giai đoạn thử nghiệm hoặc nâng cấp gói Render khi vận hành chính thức |
| **6** | Backend | **Chưa che mờ email có tên ngắn `≤ 2` ký tự (`BUG-09`)** | Hàm `CandidateProfileService.maskText` hiện giữ nguyên email có phần tên trước `@` dài `≤ 2` ký tự (ví dụ `an@gmail.com`) khi chưa mở khóa hồ sơ; không ảnh hưởng email `≥ 3` ký tự. | Thấp | Bổ sung nhánh xử lý che mờ cho chuỗi `1–2` ký tự trong `maskText` và cập nhật unit test |
| **7** | Backend | **Trường `JobDTO.isActive` dùng kiểu nguyên thủy `boolean` (`BUG-10`)** | Dùng `boolean` nguyên thủy khiến Jackson 3 báo lỗi nếu JSON đầu vào thiếu cả hai trường `active` và `isActive`. | Thấp | Chuyển `JobDTO.isActive` sang kiểu đối tượng `Boolean` (tương tự `NotificationDTO.isRead`) và kiểm tra lại qua `CoreApiMockMvcTest` |

---

## 5. Quy chuẩn mã nguồn (Coding Convention)

### 5.1. Phía Backend (`itjobportal`)
- **Kiến trúc phân gói rõ trách nhiệm (`com.example.itjobportal.*`):** tách biệt 8 gói `controller` (tiếp nhận HTTP/WebSocket), `service` (nghiệp vụ & giao dịch), `repository` (Spring Data JPA), `entity` (ánh xạ MySQL), `dto` (Request/Response tách khỏi entity), `enums` (`E*` / `*Type`), `config` (Security, CORS, WebSocket, Cloudinary) và `exception` (`GlobalExceptionHandler`).
- **Quy ước đặt tên (Naming):**
  - Lớp Java dùng `PascalCase` kèm hậu tố đúng tầng (`*Controller`, `*Service`, `*Repository`, `*DTO`/`*Request`/`*Response`, `*Config`); bảng MySQL dùng tiền tố `tbl_` với cột `snake_case`.
  - Phương thức/biến dùng `camelCase`; hằng số nghiệp vụ dùng `UPPER_SNAKE_CASE` (`POINTS_PER_MONTH`, `UNLOCK_PROFILE_COST`, `MAX_LICENSE_IMAGES`, `USER_NOTIFICATION_DESTINATION`).
  - Đường dẫn REST đặt theo tài nguyên/vai trò dưới context path `/api/v1.0` (`/jobs`, `/companies`, `/verifications`, `/candidate/profiles`, `/candidate/resumes`, `/recruiter/resumes`, `/admin/*`, `/webhooks/*`).
- **Lombok, Validation & Transaction:**
  - Tiêm phụ thuộc thống nhất qua constructor bằng `@RequiredArgsConstructor` và trường `private final` (không dùng field injection `@Autowired`); dùng `@Data`, `@Builder` cho Entity/DTO.
  - Kiểm tra dữ liệu đầu vào bằng Jakarta Validation (`@Valid`, `@NotBlank`, `@Size`, `@Min`, `@Max`, `@AssertTrue`), trả lỗi JSON thống nhất qua `GlobalExceptionHandler` và phân trang chuẩn hóa qua `PageResponse<T>`.
  - Gắn `@Transactional` cho nghiệp vụ ghi đa bảng/trừ điểm và `@Transactional(readOnly = true)` cho truy vấn đọc có quan hệ lazy.
- **Bảo mật & cấu hình:** Băm mật khẩu bằng `BCryptPasswordEncoder`; mọi thông số nhạy cảm đọc qua `${ENV_VAR}` trong `application.properties` và loại tệp `.env` khỏi Git bằng `.gitignore`.

### 5.2. Phía Frontend (`it-job-portal-frontend`)
- **Tổ chức thư mục & đặt tên:**
  - Chia thư mục theo phân hệ nghiệp vụ (`src/Auth`, `src/Candidate`, `src/Employer`, `src/Admin`, `src/Job`, `src/Company`, `src/Blog`, `src/Payment`, `src/Layout`, `src/components`, `src/service`, `src/utils`).
  - React Component (`.jsx`): dùng `PascalCase` trùng với tên component export (ví dụ: `NotificationBell.jsx`, `EmployerDashboard.jsx`, `JobFormFields.jsx`).
  - Tiện ích / Service (`.js`): dùng `camelCase` (ví dụ: `axiosClient.js`, `apiService.js`, `dateTime.js`, `pagination.js`).
  - File test: đặt trong thư mục `__tests__/` cạnh module nguồn với hậu tố `.test.js` (ví dụ: `src/utils/__tests__/dateTime.test.js`).
- **Quy tắc React 19 & ESLint (`eslint.config.js`):**
  - Dùng React 19 automatic JSX runtime, không khai báo `import React from 'react'` khi không dùng trực tiếp biến `React`.
  - Tuân thủ React Compiler / Hooks (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`): không gọi `setState` đồng bộ trực tiếp trong thân `useEffect`; cập nhật state bất đồng bộ với cờ hủy (`isActive` / `cancelled`) khi unmount; khai báo `useCallback` trước `useEffect`, đủ dependency array (`react-hooks/exhaustive-deps`) và không để biến/import dư thừa (`no-unused-vars`).
- **Tái sử dụng mã (DRY):** Tách các form/logic dùng chung thành component và helper (`JobFormFields.jsx`, `jobFormUtils.js`, `Pagination.jsx`, `apiError.js`, `dateTime.js`) để giữ tỷ lệ mã trùng lặp $\le 3\%$.
- **Biến môi trường & Bảo mật:** Mọi URL triển khai đọc qua `import.meta.env.VITE_*` (như `VITE_API_BASE_URL`), không hardcode secret/API key; xác thực JWT qua `src/service/axiosClient.js` và bảo vệ route qua `PrivateRoute`, `EmployerRoute`, `CompanyCheckRoute`.


