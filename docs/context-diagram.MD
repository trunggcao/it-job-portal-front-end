# Context Diagram — IT Job Portal

Sơ đồ ngữ cảnh (System Context Diagram) mô tả ranh giới hệ thống **IT Job Portal** cùng các tác nhân người dùng (Actors) ở bên trái và hệ thống trung tâm cùng các dịch vụ bên ngoài (External Systems) ở bên phải.

```mermaid
flowchart LR
    Candidate["Ứng viên (Candidate)"]
    Employer["Nhà tuyển dụng (Employer)"]
    Admin["Quản trị viên (Admin)"]

    System(("Hệ thống IT Job Portal"))

    Stripe["Cổng thanh toán Stripe"]
    Cloudinary["Lưu trữ tệp Cloudinary"]
    EmailSvc["Dịch vụ Email (Gmail SMTP)"]

    Candidate <-->|"Gửi: Hồ sơ, dự án, CV PDF / Nhận: Việc làm, Blog, liên hệ, thông báo"| System
    Employer <-->|"Gửi: Công ty, xác thực, tin, mở khóa, mua điểm / Nhận: CV PDF, kết quả, thông báo"| System
    Admin <-->|"Gửi: Duyệt công ty, duyệt tin, Blog, kỹ năng, gói / Nhận: Chờ duyệt, giao dịch"| System

    System <-->|"Yêu cầu Checkout & tra cứu / Webhook & kết quả thanh toán"| Stripe
    System <-->|"Upload & tải logo, giấy phép, CV PDF / URL & dữ liệu tệp"| Cloudinary
    System <-->|"Gửi mail kích hoạt, ứng tuyển, liên hệ / Trạng thái gửi"| EmailSvc
```
