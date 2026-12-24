# BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN, PHÂN TÍCH TĨNH & QUÉT SECRET

---

## 1. Tổng hợp trạng thái

Trạng thái hiện tại trên cả 2 repository:

| STT | Minh chứng | Trạng thái (Frontend & Backend) |
| :--- | :--- | :--- |
| 1 | **Tài liệu Coding Convention** | **Đã hoàn thành** (cả FE & BE) |
| 2 | **Báo cáo phân tích tĩnh mã nguồn** | **FE đã hoàn thành; BE có Compile Check + JaCoCo** |
| 3 | **Báo cáo quét secret** | **Đã chạy trên CI (cả FE & BE)** |

---

## 2. Kết quả phân tích tĩnh, kiểm thử & quét secret phía Frontend

### 2.1. Kết quả kiểm chứng

| Hạng mục | Lệnh thực thi | Kết quả |
| :--- | :--- | :--- |
| **ESLint (Phân tích tĩnh JS/React)** | `npm run lint` (`eslint .`) | **Đạt** — `0` lỗi, `0` cảnh báo (cấu hình trong [`eslint.config.js`](../eslint.config.js)) |
| **Unit Test (Vitest)** | `npm test` (`vitest run`) | **Đạt** — `3/3` file test, `11/11` test cases pass (`dateTime.test.js`: 4, `pagination.test.js`: 4, `apiError.test.js`: 3) |
| **Production Build (Vite)** | `npm run build` (`vite build`) | **Đạt** — `213` modules transformed trong `4.40s` (ghi nhận cảnh báo chunk JS chính `734.49 kB > 500 kB`) |

### 2.2. Kết quả đo lặp mã, quét secret & kiểm tra thư viện trên CI/CD

Kết quả thực thi trên pipeline [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) (Run `#51278283302`, commit `66ed465` trên nhánh `main` — `6/6` jobs `success`, tạo 4 artifacts `eslint-report`, `duplication-report`, `gitleaks-report`, `frontend-dist`):

- **Đo tỷ lệ mã trùng lặp (`jscpd`):** `2,74%` (`347 / 12.644` dòng trên `59` files — CSS: `0,00%`, JS: `1,09%`, JSX: `3,20%`; đạt ngưỡng cam kết `≤ 3%`).
- **Quét Secret toàn bộ lịch sử Git (`Gitleaks v8.24.2` + `Trivy v0.36.0`):**
  - Chạy trực tiếp trên runner Ubuntu của GitHub Actions với `fetch-depth: 0` để quét toàn bộ lịch sử commit và hệ thống tệp.
  - Kết quả: **0 secret / API key bị lộ**, xuất artifact `gitleaks-report` (`reports/gitleaks-report.json`).
- **Kiểm tra lỗ hổng thư viện (`npm audit --omit=dev --audit-level=critical`):** **0 lỗ hổng Critical** ở production (còn `1 moderate, 5 high` trên production dependencies).
- **SonarQube (`5. SonarQube Static Analysis`):** Đã cấu hình [`sonar-project.properties`](../sonar-project.properties) và bước chạy trên CI; hiện bỏ qua bước đẩy lên SonarCloud khi chưa cấu hình secret `SONAR_TOKEN`.

---

## 3. Báo cáo phân tích tĩnh mã nguồn, độ bao phủ & quét Secret phía Backend

### 3.1. Báo cáo phân tích tĩnh mã nguồn Backend

| Hạng mục kiểm tra | Công cụ / Vị trí | Kết quả |
| :--- | :--- | :---: |
| **Validate POM & Compile Check** | `./mvnw validate test-compile -B` ([`ci-cd.yml`](../.github/workflows/ci-cd.yml), job `1. Lint & Validate`) | **Đạt** |
| **Đối chiếu Coding Convention** | Rà soát trực tiếp `src/main/java` theo Mục `4.1` | **~80–85%** |
| **Checkstyle / SpotBugs / SonarQube** | [`pom.xml`](../itjobportal/pom.xml) & [`ci-cd.yml`](../.github/workflows/ci-cd.yml) | **Chưa gắn** |

### 3.2. Độ bao phủ mã nguồn Backend

- **Kết quả kiểm thử tự động (`./mvnw test -B`):** **`48/48` test cases PASS (`100%`)** trên `10` tệp test (`8` Unit Test JUnit 5/Mockito, `1` Integration Test `@DataJpaTest` + H2 `MODE=MySQL`, `1` API Test `@WebMvcTest` + `MockMvc`), `0` Failures, `0` Errors, `0` Skipped; kết hợp `4` kịch bản giao diện (`52` ca tổng, tỷ lệ tự động hóa `92,3%`, phủ `45/58` AC = `77,6%`, `0` defect Critical/Blocker còn tồn).
- **Báo cáo JaCoCo `0.8.13`** (`itjobportal/target/site/jacoco/` và artifact `jacoco-coverage-report` trên CI):
  - Trên CI (`df911ac`): **`57,44%`** toàn Backend, **`62,51%`** tầng nghiệp vụ `service`.
  - Số liệu chi tiết từ `jacoco.csv`:

| Phạm vi / Gói mã nguồn | Số dòng đã phủ / Tổng dòng | Tỉ lệ phủ dòng | Đánh giá |
| :--- | :---: | :---: | :--- |
| **Toàn bộ Backend (`64` lớp phân tích)** | **`1.162 / 1.999`** | **`58,13%`** | **Đạt (≥ 50%)** |
| **Tầng nghiệp vụ cốt lõi (`service`)** | **`990 / 1.569`** | **`63,10%`** | **Đạt (≥ 50%)** |
| Xử lý ngoại lệ (`exception`) | `44 / 49` | `89,80%` | Tốt |
| Bảo mật & cấu hình (`config`) | `48 / 97` | `49,48%` | Khá |
| Kiểu liệt kê (`enums`) | `33 / 33` | `100,00%` | Đạt tối đa |

- **Chi tiết độ phủ một số mô-đun cốt lõi (`service` & `exception`):** `InsufficientPointsException` (`100,0%`), `SkillService` (`97,0%`), `UserService` (`95,1%`), `PaymentWebhookService` (`90,3%`), `GlobalExceptionHandler` (`86,8%`), `NotificationService` (`86,5%`), `JwtService` (`83,3%`), `JobService` (`78,4%`), `CandidateProfileService` (`78,4%`), `CandidateContactService` (`67,9%`), `BlogService` (`63,3%`), `CompanyVerificationService` (`60,8%`).

### 3.3. Báo cáo quét Secret & lỗ hổng phía Backend ([`ci-cd.yml`](../.github/workflows/ci-cd.yml))

Tại job **`4. Scan`** trên GitHub Actions (chạy thực tế ở commit `dbba8d6` trên nhánh `dev_deploy`, pass trong `56s`):

| Bước quét trên CI | Công cụ / Lệnh thực thi | Kết quả |
| :--- | :--- | :---: |
| **`Scan Git History (Gitleaks)`** | `gitleaks/gitleaks-action@v2` (`fetch-depth: 0` + [`.gitleaks.toml`](../.gitleaks.toml)) | **0 secret lộ** |
| **`Scan Source Code (Secrets)`** | `trivy fs --scanners secret --skip-files itjobportal/pom.xml --skip-files pom.xml --severity CRITICAL,HIGH --exit-code 0 itjobportal` |**0 secret phát hiện** |
| **`Scan JAR Dependencies (Vulnerabilities)`** | `trivy rootfs --scanners vuln --severity CRITICAL,HIGH --ignore-unfixed --exit-code 0 dist` | **Chạy  thành công** |

---

## 4. Quy chuẩn mã nguồn (Coding Convention)

### 4.1. Phía Backend (`itjobportal`)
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

### 4.2. Phía Frontend (`it-job-portal-frontend`)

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
