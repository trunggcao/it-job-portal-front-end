# Component Diagram — IT Job Portal

Sơ đồ thành phần (Component Diagram) mô tả kiến trúc các thành phần bên trong **Frontend (ReactJS + Bootstrap)**, **Backend (Spring Boot)** và kết nối tới **Hạ tầng & Dịch vụ ngoài** theo mã nguồn hiện tại của dự án.

```mermaid
flowchart TB
    subgraph FE["Frontend (ReactJS + Bootstrap)"]
        direction LR
        UI["Giao diện người dùng (Candidate / Employer / Admin)"]
        WSClient["STOMP / SockJS Client"]
    end

    subgraph BE["Backend (Spring Boot - Layered Monolith)"]
        direction TB
        Auth["Auth & Security (JWT HS512 / OAuth2 / RBAC)"]
        WS["WebSocket (STOMP / SockJS Broker)"]

        subgraph Modules["Core Business Modules"]
            direction LR
            Payment["Payment, Points & Profile Unlock"]
            CompanyVerify["Company & Verification"]
            JobApp["Job, Candidate, CV PDF & Contact"]
            UserBlog["User, Skill, Blog & Admin"]
        end

        Notif["Notification Service (DB + afterCommit WS Dispatcher)"]
    end

    subgraph EXT["Hạ tầng & Dịch vụ ngoài"]
        direction LR
        Stripe["Stripe (Checkout & Webhook)"]
        Cloud["Cloudinary (Logo, Giấy phép, CV PDF)"]
        Mail["Gmail SMTP (EmailService)"]
        DB[("MySQL (itjobportal)")]
    end

    %% ─── Frontend <-> Backend ───
    UI -->|"REST API + Bearer JWT"| Auth
    WSClient <-->|"STOMP + JWT"| WS

    %% ─── Internal Routing ───
    Auth --> Modules
    Auth --> Notif

    %% ─── Notification Flows ───
    CompanyVerify -->|"Duyệt / Từ chối Công ty"| Notif
    JobApp -->|"Apply / Review CV / Contact / Duyệt Job"| Notif
    Notif -->|"Push /user/queue/notifications"| WS

    %% ─── Data & External Services (căn thẳng từ trái sang phải) ───
    Payment <-->|"Checkout, Status & Webhook"| Stripe
    Modules -->|"Logo, Giấy phép, CV PDF"| Cloud
    Modules -->|"Kích hoạt, ứng tuyển, liên hệ"| Mail
    Modules -->|"JPA / Hibernate"| DB
    Notif -->|"JPA / Hibernate"| DB
```
