# BÁO CÁO KIỂM THỬ VÀ CHẤT LƯỢNG MÃ NGUỒN — FRONTEND

- **Dự án:** IT Job Portal — Frontend (`it-job-portal-front-end`)
- **Nhánh / Commit kiểm chứng:** `main` (`66ed465`)
- **Ngày xuất báo cáo:** 23/12/2026
- **Môi trường kiểm tra:** Local (Windows / Node.js / Vitest 5.1.2 / Vite 8.0.16 / ESLint 10.4.1) & GitHub Actions (`ubuntu-latest`, Node.js 20)

---

## 1. Tóm tắt kết quả tổng hợp

| Hạng mục kiểm tra | Công cụ / Lệnh | Ngưỡng / Cam kết | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| **Kiểm tra Unit Test** | `Vitest` (`npx vitest run --reporter=verbose`) | 100% ca kiểm thử đạt | **11/11** test pass (3/3 file, `442ms`) | Đạt |
| **Phân tích tĩnh (Lint)** | `ESLint` (`npm run lint`) | `0` lỗi lint | **0 lỗi, 0 cảnh báo** | Đạt |
| **Đo tỷ lệ mã trùng lặp** | `jscpd` (`npx jscpd src --threshold 3 --ignore "**/*.html,**/__tests__/**"`) | `≤ 3%` | **2,74%** (`347 / 12.644` dòng, 59 file) | Đạt |
| **Build Production** | `Vite` (`npm run build`) | Build thành công `dist/` | **213 modules**, `2.90s` (`dist/` hoàn chỉnh) | Đạt |
| **Quét Secret toàn lịch sử Git** | `Gitleaks` + `Trivy` (trên CI) | `0` secret / API key lộ | **0 phát hiện** (`gitleaks-report` rỗng) | Đạt |
| **Kiểm tra thư viện & lỗ hổng** | `npm ls --depth=0` & `npm audit --omit=dev --audit-level=critical` | Không gãy gói, `0` lỗi Critical production | `0` gói thiếu/lỗi; `0` lỗi Critical production | Đạt |
| **Pipeline CI/CD GitHub Actions** | Run `#51278283302` trên `main` | 6/6 chặng thành công | **6/6 jobs `success`** + xuất 4 artifact | Đạt |

---

## 2. Chi tiết các ca Unit Test đã chạy (`Vitest`)

Lệnh thực thi: `npx vitest run --reporter=verbose` — Tổng cộng **3 file test**, **11 test cases**, **11 passed**, thời gian **442ms**.

### 2.1. `src/utils/__tests__/dateTime.test.js` (4/4 Passed)

| # | Tên ca kiểm thử | Kết quả | Thời gian |
|---|---|---|---|
| 1 | `parses ISO string, space-separated string, and Jackson array` | Pass | 6ms |
| 2 | `returns null or empty string for invalid or missing date inputs` | Pass | 1ms |
| 3 | `formats date and datetime in dd/MM/yyyy format` | Pass | 0ms |
| 4 | `formats job types in Vietnamese with fallback` | Pass | 1ms |

**Phạm vi kiểm tra:** Hàm `parseDateTime`, `formatDate`, `formatDateTime`, `formatJobType` trong `src/utils/dateTime.js` (xử lý chuỗi ISO, chuỗi có dấu cách, mảng `LocalDateTime` từ Jackson, đầu vào `null`/`undefined`/sai định dạng và chuẩn hóa nhãn loại hình công việc tiếng Việt).

### 2.2. `src/utils/__tests__/pagination.test.js` (4/4 Passed)

| # | Tên ca kiểm thử | Kết quả | Thời gian |
|---|---|---|---|
| 1 | `extracts array responses` | Pass | 3ms |
| 2 | `extracts Spring Page objects` | Pass | 1ms |
| 3 | `extracts nested data.content wrappers` | Pass | 0ms |
| 4 | `throws when pagination data is invalid` | Pass | 2ms |

**Phạm vi kiểm tra:** Hàm `getPageData` trong `src/utils/pagination.js` (trích xuất danh sách mảng trực tiếp, đối tượng Spring `Page`, cấu trúc lồng `data.content` và ném ngoại lệ khi dữ liệu phân trang không hợp lệ).

### 2.3. `src/utils/__tests__/apiError.test.js` (3/3 Passed)

| # | Tên ca kiểm thử | Kết quả | Thời gian |
|---|---|---|---|
| 1 | `returns fallback when error response has no message` | Pass | 3ms |
| 2 | `returns server message and formatted field errors` | Pass | 1ms |
| 3 | `includes point balance details when error is INSUFFICIENT_POINTS` | Pass | 23ms |

**Phạm vi kiểm tra:** Hàm `getApiErrorMessage` trong `src/utils/apiError.js` (thông báo dự phòng khi mất kết nối/không có message, ghép chi tiết lỗi từng trường `fieldErrors` và hiển thị chi tiết số điểm hiện có / số điểm cần khi mã lỗi là `INSUFFICIENT_POINTS`).

---

## 3. Chi tiết phân tích tĩnh, build và bảo mật

### 3.1. Phân tích tĩnh (`ESLint`)
- **Cấu hình:** `eslint.config.js` (`@eslint/js` recommended, `eslint-plugin-react-hooks` flat recommended gồm các rule React Compiler, `eslint-plugin-react-refresh`).
- **Kết quả chạy `npm run lint`:** **0 errors, 0 warnings** trên toàn bộ mã nguồn dự án.
- **Artifact trên CI:** `eslint-report` (`eslint-report.json`).

### 3.2. Đo tỷ lệ mã trùng lặp (`jscpd`)
- **Lệnh chạy:** `npx --yes jscpd src --threshold 3 --ignore "**/*.html,**/__tests__/**" --reporters console`
- **Thống kê thực tế:**
  - `css`: 12 files, 1.487 dòng — `0` clone (`0.00%`)
  - `javascript`: 6 files, 459 dòng — `1` clone, 5 dòng (`1.09%`)
  - `jsx`: 41 files, 10.698 dòng — `29` clones, 342 dòng (`3.20%`)
  - **Tổng cộng:** **59 files**, **12.644 dòng**, **30 clones**, **347 dòng trùng lặp (`2.74%`)** — Đạt ngưỡng `≤ 3%` sau khi tách biểu mẫu dùng chung sang `JobFormFields.jsx` và `jobFormUtils.js`.
- **Artifact trên CI:** `duplication-report`.

### 3.3. Build Production (`Vite`)
- **Lệnh chạy:** `npm run build`
- **Kết quả:** Chuyển đổi thành công **213 modules** trong **2.90s**, tạo gói production tại `dist/`:
  - `dist/index.html` (`0.47 kB`)
  - `dist/assets/index-BulY78aq.css` (`341.09 kB`)
  - `dist/assets/index-DlW1q4X0.js` (`734.49 kB`)
- **Ghi chú kỹ thuật:** Vite hiển thị cảnh báo kích thước chunk JS > 500 kB (có thể tối ưu thêm bằng code-splitting/dynamic import trong giai đoạn sau).

### 3.4. Kiểm tra thư viện & Quét Secret
- **Toàn vẹn thư viện (`npm ls --depth=0`):** Exit code `0`, không có gói thiếu hoặc xung đột phiên bản.
- **Kiểm tra lỗ hổng thư viện (`npm audit --omit=dev --audit-level=critical`):** **0 lỗ hổng mức Critical** ở dependency production (ghi nhận thông tin `1 moderate, 5 high` trên các gói production và một số advisories ở `devDependencies` không đóng gói vào bản build).
- **Quét Secret (`Gitleaks` & `Trivy` trên CI):** Quét toàn bộ lịch sử Git commit (`fetch-depth: 0`) bằng `Gitleaks v8.24.2` và hệ thống file bằng `Trivy v0.36.0` — kết quả **0 secret/API key bị lộ**.

---

## 4. Kết quả chạy CI/CD trên GitHub Actions

- **Workflow:** `.github/workflows/ci.yml` (`Frontend CI Pipeline`)
- **Lần chạy xác nhận:** Run ID `51278283302` — Commit `66ed465` (`main`)
- **Link trực tiếp:** https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51278283302

| Chặng (Job) | Tên trên GitHub Actions | Kết quả |
|---|---|---|
| 1 | `1. Lint (ESLint)` | `success` |
| 2 | `2. Test (Vitest)` | `success` |
| 3 | `3. Build & Duplication Check` | `success` |
| 4 | `4. Security & Secret Scan` | `success` |
| 5 | `5. SonarQube Static Analysis` | `success` *(chờ bổ sung `SONAR_TOKEN` để đẩy dashboard SonarCloud)* |
| 6 | `6. Deploy (Vercel)` | `success` *(đã kích hoạt `VERCEL_DEPLOY_HOOK_URL`)* |

**Artifacts đã tạo trên GitHub Actions:** `eslint-report`, `duplication-report`, `gitleaks-report`, `frontend-dist`.

---

## 5. Phạm vi hiện tại & Giới hạn kiểm thử

- **Đã kiểm thử tự động:**
  - Bộ 11 unit test cho tầng tiện ích (`dateTime.js`, `pagination.js`, `apiError.js`).
  - Kiểm tra tĩnh toàn bộ codebase bằng ESLint, đo trùng lặp bằng `jscpd`, kiểm tra build production bằng Vite, quét secret lịch sử Git bằng Gitleaks/Trivy và kiểm tra phụ thuộc production bằng `npm audit`.
- **Chưa có kiểm thử tự động (mới kiểm tra qua build, lint và thao tác thủ công):**
  - Chưa có Component Test (React Testing Library) và End-to-End Test (Playwright/Cypress) tự động cho các màn hình giao diện (`LoginPage`, `RegisterPage`, `JobListPage`, `JobDetailPage`, `EmployerDashboard`, `NotificationBell`, luồng admin).
  - Chặng `5. SonarQube Static Analysis` cần cấu hình thêm `SONAR_TOKEN` trên GitHub Secrets (SonarCloud) để ghi nhận trực tiếp số liệu Blocker/Critical và duplication từ máy chủ SonarQube.
