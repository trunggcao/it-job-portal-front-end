# Quy chuẩn mã nguồn (Coding Convention) — IT Job Portal Frontend

Tài liệu này quy định chuẩn viết mã, đặt tên, tổ chức thư mục và kiểm tra chất lượng cho phân hệ **Frontend (React 19 + Vite)** nhằm đáp ứng tiêu chí **TC2.4** của đồ án.

---

## 1. Cấu trúc thư mục & đặt tên

- **Thư mục theo phân hệ nghiệp vụ:** `src/Auth`, `src/Candidate`, `src/Employer`, `src/Admin`, `src/Job`, `src/Company`, `src/Blog`, `src/Payment`, `src/Layout`, `src/components`, `src/service`, `src/utils`.
- **React Component (`.jsx`):** Đặt tên theo `PascalCase` trùng với tên component export (ví dụ: `NotificationBell.jsx`, `EmployerDashboard.jsx`, `JobFormFields.jsx`).
- **Tiện ích / Service (`.js`):** Đặt tên theo `camelCase` (ví dụ: `axiosClient.js`, `apiService.js`, `dateTime.js`, `pagination.js`).
- **Test file:** Đặt trong thư mục `__tests__/` cạnh module nguồn với hậu tố `.test.js` (ví dụ: `src/utils/__tests__/dateTime.test.js`).

---

## 2. Chuẩn JavaScript / React & ESLint

Hệ thống áp dụng kiểm tra tĩnh bắt buộc qua `eslint.config.js` (`@eslint/js` recommended, `eslint-plugin-react-hooks` flat recommended, `eslint-plugin-react-refresh`):

- **JSX Runtime:** Dùng React 19 automatic JSX runtime, **không** khai báo `import React from 'react'` khi không sử dụng trực tiếp biến `React`.
- **Hooks & React Compiler:**
  - Không gọi `setState` đồng bộ trực tiếp trong thân `useEffect`; dữ liệu bất đồng bộ phải cập nhật trong callback/promise với cờ hủy (`isActive` / `cancelled`) khi unmount.
  - Khai báo `useCallback` trước `useEffect` và khai báo đầy đủ dependency array (`react-hooks/exhaustive-deps`).
  - Không khai báo biến/import dư thừa (`no-unused-vars`).
- **Tái sử dụng mã (DRY):** Các biểu mẫu/logic lặp lại (như `JobFormFields.jsx`, `jobFormUtils.js`, `Pagination.jsx`, `apiError.js`, `dateTime.js`) phải tách thành component hoặc helper dùng chung để giữ **tỷ lệ mã trùng lặp ≤ 3%**.

---

## 3. Giao tiếp API, Bảo mật & Xử lý lỗi

- **Biến môi trường:** Mọi URL môi trường triển khai đọc từ `import.meta.env.VITE_*` (ví dụ `VITE_API_BASE_URL`), tuyệt đối không hardcode secret hoặc API key trong mã nguồn.
- **Xác thực JWT:** Cấu hình tập trung tại `src/service/axiosClient.js` (tự động gắn `Authorization: Bearer <token>`), các route bảo vệ qua `PrivateRoute`, `EmployerRoute`, `CompanyCheckRoute`.
- **Xử lý lỗi & Trạng thái biên:**
  - Mọi lời gọi API dùng `try / catch / finally` để luôn tắt trạng thái `loading`.
  - Hiển thị thông báo thân thiện cho người dùng qua `getApiErrorMessage` (`toast` / `alert`) và ghi vết lỗi kỹ thuật qua `console.error`.
  - Luôn xử lý đầy đủ trạng thái tải (`loading`), dữ liệu rỗng (Empty State), mất kết nối mạng và hết thời gian chờ (`timeout` / giới hạn polling).

---

## 4. Cổng kiểm tra chất lượng (Quality Gates trong CI/CD)

Mọi commit đẩy lên `main`, `develop`, `dev_deploy` phải vượt qua pipeline tại `.github/workflows/ci.yml`:
1. **Lint (`ESLint`):** `0` lỗi (`npm run lint`).
2. **Unit Test (`Vitest`):** `100%` test pass (`npm test`).
3. **Code Duplication (`jscpd` / `SonarQube`):** Tỷ lệ lặp mã `≤ 3%`.
4. **Security & Secret Scan (`Gitleaks`, `Trivy`, `npm audit`):** `0` secret lộ trong lịch sử Git và `0` lỗ hổng mức `CRITICAL` ở dependency production.
