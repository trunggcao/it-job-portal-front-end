# BÁO CÁO CẤU HÌNH CI/CD, LỊCH SỬ CHẠY & MÔI TRƯỜNG TRIỂN KHAI

- **Dự án:** Xây dựng Hệ thống Website tuyển dụng việc làm dành cho sinh viên IT mới ra trường 
- **Ngày cập nhật:** 23/12/2026
---

# PHẦN A. PHÂN HỆ FRONTEND

## 1. Liên kết môi trường đã triển khai & kho mã nguồn

| Thành phần | Địa chỉ / Đường dẫn | Trạng thái / Ghi chú |
| :--- | :--- | :--- |
| **Frontend Production (Vercel)** | https://it-job-portal-front-end.vercel.app | Hoạt động (kiểm tra HTTP `200` ngày 23/12/2026), HTTPS tự động bởi Vercel |
| **Backend API đang kết nối (Render)** | `https://it-job-portal-t3f6.onrender.com/api/v1.0` | Cấu hình qua biến môi trường `VITE_API_BASE_URL` trên Vercel (không có `/` ở cuối) |
| **Lịch sử GitHub Actions** | https://github.com/trunggcao/it-job-portal-front-end/actions | Workflow: `Frontend CI Pipeline` ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) |
| **Cấu hình điều hướng & Deploy Gate** | [`vercel.json`](../vercel.json) | Tắt auto-deploy trực tiếp của Vercel trên `main` (`"main": false`) để chỉ deploy sau khi CI pass; rewrite `/(.*) -> /index.html` cho React Router SPA |
| **Mẫu biến môi trường** | [`.env.example`](../.env.example) | Khai báo `VITE_API_BASE_URL` |

---

## 2. Tệp cấu hình Pipeline CI/CD

### 2.1. Kiến trúc 6 chặng của Pipeline ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml))

```mermaid
flowchart LR
    Trigger["Push (dev_deploy, develop, main)<br/>PR (develop, main) / Manual"]
    J1["1. Lint<br/>(ESLint)"]
    J2["2. Test<br/>(Vitest)"]
    J3["3. Build &<br/>Duplication (jscpd)"]
    J4["4. Security & Secret Scan<br/>(Gitleaks + Trivy + npm audit)"]
    J5["5. SonarQube<br/>Static Analysis"]
    J6["6. Deploy<br/>(Vercel Deploy Hook)<br/>[chỉ nhánh main]"]

    Trigger --> J1
    Trigger --> J2
    J1 --> J3
    J2 --> J3
    J3 --> J4
    J3 --> J5
    J4 --> J6
    J5 --> J6
```

### 2.2. Đặc tả chi tiết từng chặng pipeline Front-end

| STT | Chặng | Công cụ | Điều kiện qua chặng |
| :---: | :--- | :--- | :--- |
| **1** | **Lint** | `ESLint` | **0** lỗi và **0** cảnh báo lint |
| **2** | **Test** | `Vitest` | **100%** unit test pass (`11/11` ca kiểm thử) |
| **3** | **Build & Duplication** | `Vite`, `jscpd` | Đóng gói thành công thư mục `dist/` và tỷ lệ mã trùng lặp **≤ 3%** (`2,74%`); xuất artifacts `frontend-dist`, `duplication-report` |
| **4** | **Security & Secret Scan** | `Gitleaks v8.24.2`, `Trivy v0.36.0`, `npm audit` | **0** secret lộ trong toàn bộ lịch sử Git (`Gitleaks`, `Trivy`), **0** lỗ hổng mức `Critical` ở production |
| **5** | **SonarQube Static Analysis** | `SonarQube / SonarCloud` | Job kiểm tra cấu hình hoàn tất (`success`); bước quét SonarCloud hiện **`skipped`** do chưa cấu hình `SONAR_TOKEN` |
| **6** | **Deploy** | `GitHub Actions`, `Vercel Deploy Hook` | Chặng `4` và `5` đạt (push/manual trên nhánh `main`); kích hoạt `POST` tới `VERCEL_DEPLOY_HOOK_URL` trả về thành công để Vercel phát hành bản production |

### 2.3. Nội dung tệp cấu hình pipeline (`.github/workflows/ci.yml`)

```yaml
name: Frontend CI Pipeline

on:
  push:
    branches:
      - dev_deploy
      - develop
      - main
  pull_request:
    branches:
      - develop
      - main
  workflow_dispatch:

jobs:
  lint:
    name: 1. Lint (ESLint)
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Export ESLint report
        if: always()
        run: |
          mkdir -p reports
          npx eslint . -f json -o reports/eslint-report.json || true

      - name: Upload ESLint report artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: eslint-report
          path: reports/eslint-report.json
          retention-days: 14

  test:
    name: 2. Test (Vitest)
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests
        run: npm test

  build:
    name: 3. Build & Duplication Check
    needs: [lint, test]
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Build production bundle
        run: npm run build

      - name: Check code duplication (<= 3%)
        run: |
          mkdir -p reports/jscpd
          npx --yes jscpd src --threshold 3 --ignore "**/*.html,**/__tests__/**" --reporters console,json --output reports/jscpd

      - name: Upload dist artifact
        uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: dist/
          retention-days: 14

      - name: Upload duplication report artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: duplication-report
          path: reports/jscpd/
          retention-days: 14

  scan:
    name: 4. Security & Secret Scan
    needs: [build]
    runs-on: ubuntu-latest
    steps:
      - name: Checkout full git history
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Run Gitleaks secret scan (full git history)
        run: |
          mkdir -p reports
          GITLEAKS_VERSION=8.24.2
          curl -sSfL "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz" -o /tmp/gitleaks.tar.gz
          tar -xzf /tmp/gitleaks.tar.gz -C /tmp gitleaks
          /tmp/gitleaks detect --source . --verbose --redact --report-format json --report-path reports/gitleaks-report.json

      - name: Upload Gitleaks report artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: gitleaks-report
          path: reports/gitleaks-report.json
          retention-days: 14

      - name: Run Trivy secret scan
        uses: aquasecurity/trivy-action@v0.36.0
        with:
          scan-type: fs
          scan-ref: .
          scanners: secret
          skip-dirs: node_modules,dist,reports
          exit-code: "1"

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Production dependency audit report
        run: npm audit --omit=dev || true

      - name: Enforce zero critical production vulnerabilities
        run: npm audit --omit=dev --audit-level=critical

  sonarqube:
    name: 5. SonarQube Static Analysis
    needs: [build]
    runs-on: ubuntu-latest
    steps:
      - name: Checkout full git history
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check SonarQube configuration
        id: sonar_check
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
        run: |
          if [ -z "$SONAR_TOKEN" ]; then
            echo "configured=false" >> "$GITHUB_OUTPUT"
            echo "::warning::SONAR_TOKEN secret is not set yet. Skipping remote SonarQube upload (local ESLint & jscpd checks still ran)."
          else
            echo "configured=true" >> "$GITHUB_OUTPUT"
          fi

      - name: Run SonarQube / SonarCloud Scan
        if: steps.sonar_check.outputs.configured == 'true'
        uses: SonarSource/sonarqube-scan-action@v9
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ vars.SONAR_HOST_URL || 'https://sonarcloud.io' }}

  deploy:
    name: 6. Deploy (Vercel)
    needs: [scan, sonarqube]
    if: (github.event_name == 'push' || github.event_name == 'workflow_dispatch') && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Vercel Deploy Hook
        env:
          VERCEL_DEPLOY_HOOK_URL: ${{ secrets.VERCEL_DEPLOY_HOOK_URL }}
        run: |
          if [ -z "$VERCEL_DEPLOY_HOOK_URL" ]; then
            echo "::warning::VERCEL_DEPLOY_HOOK_URL secret is not configured yet. Skipping Vercel deploy hook."
            exit 0
          fi
          curl --fail --show-error --silent -X POST "$VERCEL_DEPLOY_HOOK_URL"
          echo ""
          echo "Triggered Vercel production deployment successfully."
```

### 2.4. Cấu hình điều hướng & cổng triển khai Vercel (`vercel.json`)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "git": {
    "deploymentEnabled": {
      "main": false
    }
  },
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 3. Lịch sử các lần chạy CI/CD và triển khai

### 3.1. Thống kê tổng hợp

- **Tổng số lần chạy GitHub Actions:** `10` lần (`22/12/2026` – `23/12/2026`, UTC+7).
- **Tỷ lệ build xanh:** `9 / 10` thành công (**`90,0%`**); chuỗi **`9` lần chạy liên tiếp gần nhất đều `success`** (từ Run `#2` đến Run `#10`).
- **Số lần triển khai lên Vercel trên nhánh `main`:** `6` lần (lần đầu khi hợp nhất nhánh triển khai tại Run `#5` và `5` lần kích hoạt tự động qua chặng `6. Deploy (Vercel)` từ Run `#6` đến Run `#10`).
- **Thời gian chạy CI trên `main` (từ push đến khi gọi `Vercel Deploy Hook`):** trung bình **`87,6 giây`** (~`1 phút 28 giây`), tối đa **`99 giây`** (`1 phút 39 giây`) qua `5` lần gọi hook (`88,5 giây` nếu tính cả `Run #5`).

### 3.2. Chi tiết 10 lần chạy trên GitHub Actions

| Run # | Run ID | Thời gian bắt đầu (UTC+7) | Thời lượng | Nhánh | Commit | Nội dung thay đổi | Kết quả | Triển khai Vercel | Liên kết Run |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| **10** | `51357430137` | `23/12/2026 21:34:18` | `1m 31s` (`91s`) | `main` | `6c13d68` | `delete files that are no longer in use` | **Success** | Kích hoạt `6. Deploy (Vercel)` | [Run #10](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51357430137) |
| **9** | `51278283302` | `23/12/2026 14:40:28` | `1m 39s` (`99s`) | `main` | `66ed465` | `ci: add gitleaks, duplication check, SonarQube config, and coding convention` | **Success** | Kích hoạt `6. Deploy (Vercel)` | [Run #9](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51278283302) |
| **8** | `51243341199` | `23/12/2026 11:03:34` | `1m 16s` (`76s`) | `main` | `5120454` | `fix: UI` | **Success** | Kích hoạt `6. Deploy (Vercel)` | [Run #8](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51243341199) |
| **7** | `51242412253` | `23/12/2026 10:57:36` | `1m 33s` (`93s`) | `main` | `6a577f4` | `chore: gate Vercel main deployments behind GitHub Actions CI` | **Success** | Kích hoạt `6. Deploy (Vercel)` | [Run #7](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51242412253) |
| **6** | `51241616149` | `23/12/2026 10:52:15` | `1m 19s` (`79s`) | `main` | `bc4e4dd` | `ci: add Deploy stage using Vercel Deploy Hook` | **Success** | Kích hoạt `6. Deploy (Vercel)` | [Run #6](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/51241616149) |
| **5** | `50983612267` | `22/12/2026 12:43:59` | `1m 33s` (`93s`) | `main` | `1ec52a7` | `chore: configure frontend for Vercel deployment` | **Success** | Phát hành ban đầu trên Vercel | [Run #5](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/50983612267) |
| **4** | `50983610637` | `22/12/2026 12:43:58` | `1m 18s` (`78s`) | `dev_deploy` | `1ec52a7` | `chore: configure frontend for Vercel deployment` | **Success** | Không deploy (nhánh dev) | [Run #4](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/50983610637) |
| **3** | `50955080655` | `22/12/2026 09:33:38` | `1m 15s` (`75s`) | `dev_deploy` | `a6a7253` | `fix(ui): navigate in the same tab for candidate CV and company verification details` | **Success** | Không deploy (nhánh dev) | [Run #3](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/50955080655) |
| **2** | `50881293151` | `22/12/2026 02:31:28` | `4m 37s` (`277s`) | `dev_deploy` | `cc2e047` | `ci: fix trivy-action tag version` | **Success** | Không deploy (nhánh dev) | [Run #2](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/50881293151) |
| **1** | `50880750932` | `22/12/2026 02:28:35` | `1m 01s` (`61s`) | `dev_deploy` | `5157d67` | `ci: add GitHub Actions CI workflow, unit tests, and fix ESLint issues` | **Failure** | Không deploy (lỗi tag `trivy-action`, đã sửa ở commit `cc2e047`) | [Run #1](https://github.com/trunggcao/it-job-portal-front-end/actions/runs/50880750932) |

### 3.3. Chi tiết các chặng ở lần chạy mới nhất (Run `#10` — `51357430137`)

| Chặng (`Job`) | Trạng thái | Thời điểm bắt đầu (UTC+7) | Thời điểm kết thúc (UTC+7) | Thời lượng |
| :--- | :---: | :--- | :--- | :---: |
| `1. Lint (ESLint)` | **success** | `23/12/2026 21:34:24` | `23/12/2026 21:34:46` | `22s` |
| `2. Test (Vitest)` | **success** | `23/12/2026 21:34:24` | `23/12/2026 21:34:43` | `19s` |
| `3. Build & Duplication Check` | **success** | `23/12/2026 21:34:52` | `23/12/2026 21:35:08` | `16s` |
| `4. Security & Secret Scan` | **success** | `23/12/2026 21:35:15` | `23/12/2026 21:35:31` | `16s` |
| `5. SonarQube Static Analysis` | **success** | `23/12/2026 21:35:14` | `23/12/2026 21:35:17` | `3s` |
| `6. Deploy (Vercel)` | **success** | `23/12/2026 21:35:37` | `23/12/2026 21:35:48` | `11s` |

---

# PHẦN B. PHÂN HỆ BACKEND

## 4. Liên kết môi trường đã triển khai & kho mã nguồn — Backend

| Thành phần | Địa chỉ / Đường dẫn | Trạng thái / Ghi chú |
| :--- | :--- | :--- |
| **Backend API Production (Render)** | https://it-job-portal-t3f6.onrender.com | Base URL API: `https://it-job-portal-t3f6.onrender.com/api/v1.0` (Reverse Proxy HTTPS cổng `443` → cổng nội bộ `10000`, Docker runtime `eclipse-temurin:21-jre-alpine`) |
| **WebSocket STOMP Endpoint** | `wss://it-job-portal-t3f6.onrender.com/api/v1.0/ws` | Giao thức thời gian thực STOMP + SockJS (và `/ws-native`), cấu hình CORS cho `https://it-job-portal-front-end.vercel.app` |
| **Cơ sở dữ liệu (Aiven Cloud)** | Managed MySQL 8 (`defaultdb`, `sslMode=REQUIRED`) | Kết nối qua biến môi trường `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`; tắt `mysql.sql_require_primary_key` |
| **Lịch sử GitHub Actions** | https://github.com/trunggcao/it-job-portal/actions | Workflow: `Backend CI/CD Pipeline` ([`.github/workflows/ci-cd.yml`](../.github/workflows/ci-cd.yml)) |
| **Cấu hình đóng gói & cổng deploy** | [`itjobportal/Dockerfile`](../itjobportal/Dockerfile) & [`.gitleaks.toml`](../.gitleaks.toml) | Render tắt `Auto-Deploy = Off` trên `main`, chỉ triển khai qua `RENDER_DEPLOY_HOOK_URL` sau khi 4 chặng CI đầu pass |

---

## 5. Tệp cấu hình Pipeline CI/CD & Docker — Backend

### 5.1. Kiến trúc 5 chặng của Pipeline ([`.github/workflows/ci-cd.yml`](../.github/workflows/ci-cd.yml))

```mermaid
flowchart LR
    Trigger["Push (main, dev_deploy, develop)<br/>Pull Request (main)"]
    B1["1. Lint & Validate<br/>(./mvnw validate test-compile)"]
    B2["2. Test<br/>(./mvnw test + JaCoCo)"]
    B3["3. Build<br/>(JAR + Docker Image)"]
    B4["4. Scan<br/>(Gitleaks + Trivy rootfs/fs)"]
    B5["5. Deploy<br/>(Render Deploy Hook)<br/>[chỉ push nhánh main]"]

    Trigger --> B1 --> B2 --> B3 --> B4 --> B5
```

### 5.2. Đặc tả chi tiết từng chặng pipeline Back-end

| STT | Chặng | Công cụ | Điều kiện qua chặng |
| :---: | :--- | :--- | :--- |
| **1** | **Lint & Validate** | `JDK 21 (Temurin)`, `Maven Wrapper` | **0** lỗi cấu trúc `pom.xml` và biên dịch thành công toàn bộ mã nguồn chính lẫn mã kiểm thử |
| **2** | **Test** | `JUnit 5`, `Mockito`, `Spring Test (H2 MODE=MySQL)`, `JaCoCo 0.8.13` | **100%** ca kiểm thử tự động pass (**48/48** ca Unit, Integration, API `MockMvc`) và xuất báo cáo độ phủ JaCoCo |
| **3** | **Build** | `Maven`, `Docker` | Đóng gói thành công tệp `.jar` thực thi, build thành công Docker image |
| **4** | **Scan** | `Gitleaks`, `Trivy CLI` | **0** secret lộ qua Gitleaks & `trivy fs`, hoàn tất quét lỗ hổng JAR qua `trivy rootfs` |
| **5** | **Deploy** | `GitHub Actions`, `Render Deploy Hook` | Các chặng `1`–`4` đều đạt (trên sự kiện `push` nhánh `main`); gọi `RENDER_DEPLOY_HOOK_URL` trả về thành công để Render dựng và phát hành container mới |

### 5.3. Nội dung tệp cấu hình pipeline (`.github/workflows/ci-cd.yml`)

```yaml
name: Backend CI/CD Pipeline

on:
  push:
    branches: [ "main", "dev_deploy", "develop" ]
  pull_request:
    branches: [ "main" ]

jobs:
  lint:
    name: 1. Lint & Validate
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: itjobportal
    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          java-version: "21"
          distribution: "temurin"
          cache: "maven"
          cache-dependency-path: itjobportal/pom.xml

      - name: Grant execute permission for mvnw
        run: chmod +x mvnw

      - name: Validate POM & Compile Check
        run: ./mvnw validate test-compile -B

  test:
    name: 2. Test
    needs: lint
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: itjobportal
    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          java-version: "21"
          distribution: "temurin"
          cache: "maven"
          cache-dependency-path: itjobportal/pom.xml

      - name: Grant execute permission for mvnw
        run: chmod +x mvnw

      - name: Run Unit & Integration Tests with Coverage
        run: ./mvnw test -B

      - name: Upload JaCoCo Coverage Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: jacoco-coverage-report
          path: itjobportal/target/site/jacoco/

  build:
    name: 3. Build
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          java-version: "21"
          distribution: "temurin"
          cache: "maven"
          cache-dependency-path: itjobportal/pom.xml

      - name: Build Spring Boot JAR
        working-directory: itjobportal
        run: chmod +x mvnw && ./mvnw clean package -DskipTests -B

      - name: Build Docker Image
        run: docker build -t itjobportal-backend:${{ github.sha }} ./itjobportal

      - name: Upload JAR Artifact
        uses: actions/upload-artifact@v4
        with:
          name: itjobportal-jar
          path: itjobportal/target/*.jar

  scan:
    name: 4. Scan
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Checkout source code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Scan Git History (Gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Download built JAR artifact
        uses: actions/download-artifact@v4
        with:
          name: itjobportal-jar
          path: dist

      - name: Install Trivy CLI
        run: |
          sudo apt-get update
          sudo apt-get install -y wget apt-transport-https gnupg lsb-release
          sudo install -m 0755 -d /etc/apt/keyrings
          wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo gpg --dearmor -o /etc/apt/keyrings/trivy.gpg
          sudo chmod a+r /etc/apt/keyrings/trivy.gpg
          echo "deb [signed-by=/etc/apt/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list
          sudo apt-get update
          sudo apt-get install -y trivy

      - name: Scan JAR Dependencies (Vulnerabilities)
        run: trivy rootfs --scanners vuln --severity CRITICAL,HIGH --ignore-unfixed --exit-code 0 dist

      - name: Scan Source Code (Secrets)
        run: trivy fs --scanners secret --skip-files itjobportal/pom.xml --skip-files pom.xml --severity CRITICAL,HIGH --exit-code 0 itjobportal

  deploy:
    name: 5. Deploy
    needs: scan
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - name: Print Vietnam Timestamp
        run: TZ='Asia/Ho_Chi_Minh' date '+%Y-%m-%d %H:%M:%S %Z'

      - name: Deploy via Render Deploy Hook
        env:
          HOOK_URL: ${{ secrets.RENDER_DEPLOY_HOOK_URL }}
        run: |
          if [ -z "$HOOK_URL" ]; then
            echo "RENDER_DEPLOY_HOOK_URL is not configured yet. Skipping remote deploy trigger."
            exit 0
          fi
          curl -fsS -X POST "$HOOK_URL"
```

### 5.4. Cấu hình Docker triển khai Render (`itjobportal/Dockerfile`)

```dockerfile
# Stage 1: Build executable JAR
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY src src
RUN ./mvnw clean package -DskipTests -B

# Stage 2: Minimal JRE runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 5454
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
```

---

## 6. Lịch sử các lần chạy CI/CD và triển khai — Backend

### 6.1. Thống kê tổng hợp

- **Tổng số lần chạy GitHub Actions:** `14` lần (`22/12/2026` – `23/12/2026`, UTC+7).
- **Tỷ lệ build xanh:** `11 / 14` thành công (**`78,6%`**); **`11` lần chạy liên tiếp gần nhất đều `success`** (từ Run `#4` đến Run `#14`, sau khi khắc phục lỗi rate-limit 429 từ Maven Central ở bước Trivy).
- **Số lần kích hoạt triển khai Render qua nhánh `main`:** `3` lần qua Pull Request `#2` (Run `#7`), `#3` (Run `#10`) và `#4` (Run `#14`).
- **Thời gian chạy CI trên `main` (từ merge đến khi gọi `Render Deploy Hook`):** trung bình **`3 phút 36 giây`** (`216 giây`), tối đa **`4 phút 07 giây`** (`247 giây`) qua `3` lần triển khai.

### 6.2. Chi tiết 14 lần chạy trên GitHub Actions

| Run # | Run ID | Thời gian bắt đầu (UTC+7) | Thời lượng | Nhánh | Commit | Nội dung thay đổi | Kết quả | Triển khai Render | Liên kết Run |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| **14** | `51363676266` | `23/12/2026 22:03:56` | `4m 07s` (`247s`) | `main` | `4870652` | `Merge pull request #4 from trunggcao/dev_deploy` | **Success** | Kích hoạt `5. Deploy` (Render Hook) | [Run #14](https://github.com/trunggcao/it-job-portal/actions/runs/51363676266) |
| **13** | `51363641638` | `23/12/2026 22:03:47` | `4m 04s` (`244s`) | `dev_deploy` | `dbba8d6` | `Dev deploy` (PR #4) | **Success** | Không deploy (PR check) | [Run #13](https://github.com/trunggcao/it-job-portal/actions/runs/51363641638) |
| **12** | `51362416726` | `23/12/2026 21:58:05` | `3m 45s` (`225s`) | `dev_deploy` | `dbba8d6` | `run gitleaks` | **Success** | Không deploy (nhánh dev) | [Run #12](https://github.com/trunggcao/it-job-portal/actions/runs/51362416726) |
| **11** | `51312823630` | `23/12/2026 17:45:32` | `3m 35s` (`215s`) | `dev_deploy` | `df911ac` | `test: add 3-layer test suite, JaCoCo coverage, CI Trivy rootfs scan, ...` | **Success** | Không deploy (nhánh dev) | [Run #11](https://github.com/trunggcao/it-job-portal/actions/runs/51312823630) |
| **10** | `50991853517` | `22/12/2026 13:36:24` | `3m 22s` (`202s`) | `main` | `0e081ce` | `Merge pull request #3 from trunggcao/dev_deploy` | **Success** | Kích hoạt `5. Deploy` (Render Hook) | [Run #10](https://github.com/trunggcao/it-job-portal/actions/runs/50991853517) |
| **9** | `50991250472` | `22/12/2026 13:32:41` | `2m 30s` (`150s`) | `dev_deploy` | `dbd824b` | `feat: send emails via Brevo HTTPS API on Render` (PR #3) | **Success** | Không deploy (PR check) | [Run #9](https://github.com/trunggcao/it-job-portal/actions/runs/50991250472) |
| **8** | `50990676034` | `22/12/2026 13:29:11` | `2m 43s` (`163s`) | `dev_deploy` | `dbd824b` | `feat: send emails via Brevo HTTPS API on Render` | **Success** | Không deploy (nhánh dev) | [Run #8](https://github.com/trunggcao/it-job-portal/actions/runs/50990676034) |
| **7** | `50970840733` | `22/12/2026 11:18:33` | `3m 19s` (`199s`) | `main` | `313ca7d` | `Merge pull request #2 from trunggcao/dev_deploy` | **Success** | Kích hoạt `5. Deploy` (Render Hook) | [Run #7](https://github.com/trunggcao/it-job-portal/actions/runs/50970840733) |
| **6** | `50970235992` | `22/12/2026 11:14:35` | `3m 12s` (`192s`) | `dev_deploy` | `5856011` | `chore: configure port, CORS, backend URL and JVM memory for Render` (PR #2) | **Success** | Không deploy (PR check) | [Run #6](https://github.com/trunggcao/it-job-portal/actions/runs/50970235992) |
| **5** | `50969486914` | `22/12/2026 11:09:38` | `2m 39s` (`159s`) | `dev_deploy` | `5856011` | `chore: configure port, CORS, backend URL and JVM memory for Render` | **Success** | Không deploy (nhánh dev) | [Run #5](https://github.com/trunggcao/it-job-portal/actions/runs/50969486914) |
| **4** | `50877225545` | `22/12/2026 02:09:43` | `3m 14s` (`194s`) | `dev_deploy` | `6c82db8` | `ci: skip pom.xml during Trivy secret scan to avoid Maven Central 429` | **Success** | Không deploy (nhánh dev) | [Run #4](https://github.com/trunggcao/it-job-portal/actions/runs/50877225545) |
| **3** | `50876284074` | `22/12/2026 02:04:46` | `2m 41s` (`161s`) | `dev_deploy` | `52cce56` | `ci: scan built JAR artifact offline in Trivy to avoid Maven Central 429` | **Failure** | Không deploy (Trivy gặp `429` khi quét `pom.xml`) | [Run #3](https://github.com/trunggcao/it-job-portal/actions/runs/50876284074) |
| **2** | `50875326261` | `22/12/2026 01:59:47` | `3m 29s` (`209s`) | `dev_deploy` | `a297420` | `ci: install Trivy CLI directly via apt in scan stage` | **Failure** | Không deploy (Trivy gọi Maven Central gặp `429`) | [Run #2](https://github.com/trunggcao/it-job-portal/actions/runs/50875326261) |
| **1** | `50874446662` | `22/12/2026 01:54:56` | `2m 32s` (`152s`) | `dev_deploy` | `43838a7` | `ci: add GitHub Actions CI/CD pipeline, Dockerfile and unit tests` | **Failure** | Không deploy (lỗi tải action Trivy ban đầu) | [Run #1](https://github.com/trunggcao/it-job-portal/actions/runs/50874446662) |

### 6.3. Chi tiết các chặng ở lần chạy mới nhất (Run `#14` — `51363676266`)

| Chặng (`Job`) | Trạng thái | Thời điểm bắt đầu (UTC+7) | Thời điểm kết thúc (UTC+7) | Thời lượng |
| :--- | :---: | :--- | :--- | :---: |
| `1. Lint & Validate` | **success** | `23/12/2026 22:04:04` | `23/12/2026 22:04:35` | `31s` |
| `2. Test` | **success** | `23/12/2026 22:04:41` | `23/12/2026 22:05:22` | `41s` |
| `3. Build` | **success** | `23/12/2026 22:05:29` | `23/12/2026 22:06:35` | `1m 06s` |
| `4. Scan` | **success** | `23/12/2026 22:06:43` | `23/12/2026 22:07:39` | `56s` |
| `5. Deploy` | **success** | `23/12/2026 22:07:58` | `23/12/2026 22:08:03` | `5s` |

---

# PHẦN C. BẢO MẬT CẤU HÌNH, ĐÁNH PHIÊN BẢN, ROLLBACK & GIÁM SÁT

## 7. Quản lý Secret, Phiên bản, Rollback & Giám sát sau triển khai

### 7.1. Quản lý Secret qua cơ chế của nền tảng

| Nền tảng | Cơ chế quản lý | Các biến / secret đã cấu hình |
| :--- | :--- | :--- |
| **GitHub Actions** | Repository Secrets & Variables (mã hóa, tự động che trong log) | FE: `VERCEL_DEPLOY_HOOK_URL`, `SONAR_TOKEN`, `SONAR_HOST_URL`<br>BE: `RENDER_DEPLOY_HOOK_URL`, `GITHUB_TOKEN` |
| **Render Cloud (Backend)** | Render Environment Variables (nạp vào container khi chạy) | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `SECRETKEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK`, `BREVO_API_KEY`, `GMAIL_USERNAME`, `GMAIL_PASSWORD`, `CLOUD_NAME`, `API_KEY`, `API_SECRET`, `FRONTEND_URL`, `APP_BACKEND_URL` |
| **Vercel Platform (Frontend)** | Vercel Environment Variables (Production & Preview) | `VITE_API_BASE_URL`|
| **Kiểm soát trong Git** | `.gitignore` + `Gitleaks` (`fetch-depth: 0`) + `Trivy` | Loại `.env` khỏi Git; quét toàn bộ lịch sử commit ở cả 2 repo đều đạt **`0` secret lộ** |

### 7.2. Đánh phiên bản (Versioning) & Khả năng Rollback

- **Đánh phiên bản hiện tại:**
  - Phân biệt các bản build và triển khai theo **commit SHA** trên nhánh `main` (chặng `3. Build` Backend gắn tag Docker `itjobportal-backend:${{ github.sha }}`; GitHub Actions lưu artifact `frontend-dist` và `itjobportal-jar` theo từng Run ID).
  - Chưa áp dụng Semantic Versioning (`package.json` giữ `"version": "0.0.0"`, chưa gắn Git Release Tag tự động và chưa đẩy Docker image lên Docker Hub / GHCR).
- **Cơ chế Rollback:**
  - **Rollback trên nền tảng Cloud:** Vercel và Render đều lưu lịch sử các bản build/deployment trước đó, cho phép thao tác **Instant Rollback / Redeploy** về phiên bản ổn định ngay trên Dashboard khi phát hiện sự cố.
  - **Rollback qua Git:** Thực hiện `git revert` trên nhánh `main` để hệ thống tự chạy lại toàn bộ pipeline kiểm tra trước khi gọi Deploy Hook phát hành lại.
 

### 7.3. Giám sát sau triển khai (Health Check, Log & Cảnh báo)

| Thành phần | Hiện trạng triển khai | Chi tiết & Điểm cần mở rộng |
| :--- | :--- | :--- |
| **Health Check** | **Có endpoint ở Backend; kiểm tra cổng mặc định trên Render** | Backend có `HomeController.java` cung cấp `GET /api/v1.0/status` và `GET /api/v1.0/health` (trả về `"Application is running"`). Tuy nhiên, pipeline `ci-cd.yml` chưa có bước đợi và `curl` kiểm tra lại `/api/v1.0/health` sau khi gọi `Render Deploy Hook`. |
| **Log vận hành** | **Log theo từng nền tảng** | Backend ghi log ứng dụng Spring Boot ra **Render Logs**; Frontend xem log build/truy cập trên **Vercel Logs**; log pipeline nằm trên **GitHub Actions**. |
| **Cảnh báo (Alert)** | **Mới có thông báo lỗi CI** | GitHub Actions gửi email mặc định khi pipeline gặp `Failure`. |
