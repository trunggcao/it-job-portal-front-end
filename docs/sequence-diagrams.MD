# Sequence Diagrams (Các luồng quan trọng nhất) — IT Job Portal

Tài liệu tổng hợp các lược đồ tuần tự (Sequence Diagram) tách riêng cho từng chức năng trong hệ thống **IT Job Portal**, được đồng bộ theo mã nguồn hiện tại và [use-cases.MD](./use-cases.MD).

---

## 1. Đăng ký tài khoản (UC-01)

```mermaid
sequenceDiagram
    actor Guest as Khách
    participant UI as Giao diện UI
    participant Ctrl as UserController
    participant Svc as UserService
    participant DB as MySQL (tbl_users)
    participant Mail as EmailService (Gmail SMTP)

    Guest->>UI: Nhập thông tin đăng ký
    UI->>Ctrl: POST /register (fullName, email, password, role)
    Ctrl->>Svc: registerUser(userDTO)
    Svc->>DB: Kiểm tra email tồn tại & lưu User (BCrypt, isActive=false, points=0, activationToken)
    DB-->>Svc: savedUser
    Svc->>Mail: Gửi email chứa link kích hoạt (?token=...)
    Svc-->>Ctrl: UserDTO
    Ctrl-->>UI: 201 Created
    UI-->>Guest: Hiển thị yêu cầu kích hoạt tài khoản qua email
```

---

## 2. Kích hoạt tài khoản (UC-02)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as Giao diện UI
    participant Ctrl as UserController
    participant Svc as UserService
    participant DB as MySQL (tbl_users)

    User->>UI: Mở liên kết kích hoạt tài khoản
    UI->>Ctrl: GET /activate?token=...
    Ctrl->>Svc: activeUser(token)
    Svc->>DB: findByActivationToken(token)
    alt Token hợp lệ
        DB-->>Svc: User
        Svc->>DB: Cập nhật isActive=true
        Svc-->>Ctrl: true
        Ctrl-->>UI: 200 "Profile activated success."
        UI-->>User: Hiển thị kích hoạt thành công
    else Token không tồn tại
        DB-->>Svc: Empty
        Svc-->>Ctrl: false
        Ctrl-->>UI: 404 "Ativation token not found or already used."
        UI-->>User: Hiển thị thông báo liên kết không hợp lệ
    end
```

---

## 3. Đăng nhập (UC-03)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer / Admin
    participant UI as Giao diện UI
    participant Ctrl as UserController
    participant Svc as UserService
    participant AuthMgr as AuthenticationManager
    participant JwtSvc as JwtService

    User->>UI: Nhập email & mật khẩu
    UI->>Ctrl: POST /login (email, password)
    Ctrl->>Svc: isAccountActive(email)
    alt Tài khoản chưa kích hoạt
        Svc-->>Ctrl: false
        Ctrl-->>UI: 403 "Account is not active..."
        UI-->>User: Hiển thị tài khoản chưa kích hoạt
    else Tài khoản đã kích hoạt
        Svc-->>Ctrl: true
        Ctrl->>Svc: authenticateAndGenerateToke(authDTO)
        Svc->>AuthMgr: authenticate(email, password)
        alt Sai email hoặc mật khẩu
            AuthMgr-->>Svc: Exception
            Ctrl-->>UI: 400 "Invalid email or password"
            UI-->>User: Hiển thị thông tin đăng nhập không chính xác
        else Xác thực thành công
            AuthMgr-->>Svc: OK
            Svc->>JwtSvc: generateAccessToken(authDTO)
            JwtSvc-->>Svc: JWT (HS512, 30 phút)
            Svc-->>Ctrl: Map(token, user)
            Ctrl-->>UI: 200 { token, user }
            UI-->>User: Lưu phiên đăng nhập & chuyển trang theo vai trò
        end
    end
```

---

## 4. Tạo công ty (UC-05)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as CompanyController
    participant Svc as CompanyService
    participant UserSvc as UserService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_companies)

    Employer->>UI: Nhập form & chọn ảnh logo công ty
    UI->>Ctrl: POST /companies (multipart/form-data hoặc JSON)
    Ctrl->>Svc: createCompany(companyDTO, logoFile)
    Svc->>UserSvc: resolveEmployerForCreate / getCurrentUser()
    UserSvc-->>Svc: employer
    Svc->>Svc: Kiểm tra ROLE_EMPLOYER & chưa sở hữu Company
    opt Có upload ảnh logo
        Svc->>Cloud: uploadImage(logoFile, "company_logos")
        Cloud-->>Svc: logoUrl (https://...)
    end
    Svc->>DB: Lưu Company (logoUrl hoặc null, active=false, isDeleted=false)
    DB-->>Svc: savedCompany
    Svc-->>Ctrl: CompanyDTO
    Ctrl-->>UI: 201 Created
    UI-->>Employer: Hiển thị tạo công ty thành công
```

---

## 5. Employer nộp hồ sơ xác thực Công ty (UC-08)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_company_verifications)

    Employer->>UI: Nhập mã số thuế & đính kèm hồ sơ
    UI->>Ctrl: POST /verifications/employer (companyId, taxCode, files[])
    Ctrl->>Svc: createVerificationWithImages(companyId, employerId, taxCode, files)
    Svc->>Cloud: Kiểm tra định dạng ảnh hợp lệ (tối đa 10 ảnh)
    Svc->>DB: validateCompanyOwnership(companyId, requesterId)
    alt Đúng chủ sở hữu công ty
        loop Với mỗi file ảnh hợp lệ
            Svc->>Cloud: uploadFile(file, "company_verifications")
            Cloud-->>Svc: uploadedUrl
        end
        Svc->>DB: Lưu CompanyVerification (status=PENDING, businessLicenseUrls)
        DB-->>Svc: savedVerification
        Svc-->>Ctrl: CompanyVerificationDTO
        Ctrl-->>UI: 201 Created
        UI-->>Employer: Hiển thị gửi xác thực thành công
    else Không có quyền hoặc file không hợp lệ
        Svc-->>Ctrl: ResponseStatusException
        Ctrl-->>UI: 400 / 403 / 404
        UI-->>Employer: Hiển thị lỗi hồ sơ hoặc quyền truy cập
    end
```

---

## 6. Admin duyệt xác thực Công ty (UC-09)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant UI as Giao diện UI
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant DB as MySQL
    participant NotifSvc as NotificationService

    Admin->>UI: Nhấn duyệt xác thực công ty
    UI->>Ctrl: PUT /verifications/admin/approve-verification/{id}
    Ctrl->>Svc: approveVerification(id)
    Svc->>DB: Tìm Verification & Company
    Svc->>DB: Cập nhật Company.active=true
    Svc->>DB: Cập nhật Verification.status=APPROVED
    Svc->>NotifSvc: notifyEmployerOnVerificationResult(verification, true)
    Svc-->>Ctrl: CompanyVerificationDTO
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Cập nhật trạng thái đã xác thực
```

---

## 7. Admin từ chối xác thực Công ty (UC-10)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant UI as Giao diện UI
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant DB as MySQL
    participant NotifSvc as NotificationService

    Admin->>UI: Nhập lý do & nhấn từ chối
    UI->>Ctrl: PUT /verifications/admin/reject-verification/{id} (rejectReason)
    Ctrl->>Svc: rejectVerification(id, rejectReason)
    Svc->>DB: Tìm Verification & Company
    Svc->>DB: Cập nhật Company.active=false
    Svc->>DB: Cập nhật status=REJECTED & rejectReason
    Svc->>NotifSvc: notifyEmployerOnVerificationResult(verification, false)
    Svc-->>Ctrl: CompanyVerificationDTO
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Cập nhật trạng thái bị từ chối
```

---

## 8. Tạo Job tuyển dụng (UC-11)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as JobController
    participant Svc as JobService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_users, tbl_jobs, tbl_job_other_skills)

    Employer->>UI: Nhập thông tin & kỹ năng cho tin tuyển dụng
    UI->>Ctrl: POST /jobs (name, location, startDate, endDate, skills, otherSkills, ...)
    Ctrl->>Svc: createJob(jobDTO)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentEmployer
    Svc->>Svc: calculateBillingMonths(startDate, endDate) (200 điểm/tháng)
    Svc->>DB: deductPointsIfEnough(employerId, requiredPoints)
    alt Không đủ điểm
        DB-->>Svc: updatedRows = 0
        Svc-->>Ctrl: InsufficientPointsException
        Ctrl-->>UI: 400 INSUFFICIENT_POINTS
        UI-->>Employer: Hiển thị số điểm không đủ
    else Đủ điểm
        Svc->>DB: Tìm Company & Skills theo skillIds
        Svc->>Svc: normalizeOtherSkills(otherSkills, skills)
        Svc->>DB: Lưu Job (status=PENDING, isActive=false, skills, otherSkills)
        DB-->>Svc: savedJob
        Svc-->>Ctrl: JobDTO (pointsCharged, remainingPoints)
        Ctrl-->>UI: 201 Created
        UI-->>Employer: Hiển thị tạo tin tuyển dụng thành công
    end
```

---

## 9. Cập nhật Job tuyển dụng (UC-12)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as JobController
    participant Svc as JobService
    participant DB as MySQL (tbl_jobs, tbl_users)

    Employer->>UI: Sửa thông tin tin tuyển dụng
    UI->>Ctrl: PUT /jobs/{id} (jobDTO)
    Ctrl->>Svc: updateJob(id, jobDTO)
    Svc->>DB: Tìm Job theo id
    Svc->>Svc: Tính chênh lệch tháng (extraMonths)
    opt extraPoints > 0 (gia hạn thêm tháng)
        Svc->>DB: deductPointsIfEnough(employerId, extraPoints)
    end
    Svc->>DB: Resolve skills & normalizeOtherSkills
    Svc->>Svc: syncStatusOnUpdate(existingJob) (đưa về PENDING nếu có otherSkills hoặc hết hạn/bị từ chối)
    Svc->>DB: Lưu updatedJob
    DB-->>Svc: updatedJob
    Svc-->>Ctrl: JobDTO (pointsCharged, remainingPoints)
    Ctrl-->>UI: 200 OK
    UI-->>Employer: Cập nhật giao diện tin tuyển dụng
```

---

## 10. Admin duyệt hoặc từ chối công việc (UC-34)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant UI as Giao diện UI
    participant Ctrl as AdminController
    participant Svc as JobService
    participant DB as MySQL (tbl_jobs, tbl_skills, tbl_job_other_skills)
    participant NotifSvc as NotificationService

    alt Duyệt Job
        Admin->>UI: Nhấn duyệt tin tuyển dụng
        UI->>Ctrl: PUT /admin/jobs/{id}/approve
        Ctrl->>Svc: approveJob(id)
        Svc->>DB: Kiểm tra Job tồn tại, chưa CLOSED & chưa quá endDate
        opt Job có otherSkills
            loop Với từng tên trong otherSkills
                Svc->>DB: findFirstByNameIgnoreCase(name) hoặc tạo Skill mới trong tbl_skills
                Svc->>Svc: Gắn Skill vào job.skills
            end
            Svc->>Svc: Xóa sạch job.otherSkills
        end
        Svc->>DB: Lưu Job (status=OPEN, isActive=true)
        Svc->>NotifSvc: notifyEmployerOnJobModeration(savedJob, true, null)
        Svc-->>Ctrl: JobDTO
        Ctrl-->>UI: 200 OK
        UI-->>Admin: Cập nhật trạng thái tin đã duyệt
    else Từ chối Job
        Admin->>UI: Nhập lý do & nhấn từ chối
        UI->>Ctrl: PUT /admin/jobs/{id}/reject (rejectReason)
        Ctrl->>Svc: rejectJob(id, rejectReason)
        Svc->>DB: Cập nhật Job (status=REJECTED, isActive=false)
        Svc->>NotifSvc: notifyEmployerOnJobModeration(savedJob, false, rejectReason)
        Svc-->>Ctrl: JobDTO
        Ctrl-->>UI: 200 OK
        UI-->>Admin: Cập nhật trạng thái tin bị từ chối
    end
```

---

## 11. Employer đóng Job trước thời hạn (UC-30)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as JobController
    participant Svc as JobService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_jobs)

    Employer->>UI: Nhấn đóng tin tuyển dụng
    UI->>Ctrl: PUT /jobs/{id}/close (hoặc PATCH)
    Ctrl->>Svc: closeJob(id)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentEmployer
    Svc->>DB: Tìm Job theo id & kiểm tra quyền sở hữu
    alt Hợp lệ & chưa CLOSED / EXPIRED / REJECTED
        Svc->>DB: Cập nhật status=CLOSED, isActive=false
        DB-->>Svc: savedJob
        Svc-->>Ctrl: JobDTO
        Ctrl-->>UI: 200 OK
        UI-->>Employer: Cập nhật tin đã đóng
    else Không hợp lệ hoặc không có quyền
        Svc-->>Ctrl: ResponseStatusException
        Ctrl-->>UI: 400 / 403 / 404
        UI-->>Employer: Hiển thị thông báo không thể đóng tin
    end
```

---

## 12. Ứng viên ứng tuyển Job (UC-17)

```mermaid
sequenceDiagram
    actor Candidate as Ứng viên
    participant UI as Giao diện UI
    participant Ctrl as CandidateResumeController
    participant ResumeSvc as ResumeService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_jobs, tbl_resumes)
    participant Mail as EmailService
    participant NotifSvc as NotificationService

    Candidate->>UI: Chọn CV PDF & nhấn ứng tuyển
    UI->>Ctrl: POST /candidate/resumes/apply/jobs/{jobId} (file PDF)
    Ctrl->>ResumeSvc: createResumeWithPdf(file, jobId)
    ResumeSvc->>ResumeSvc: validatePdfFile(file)
    ResumeSvc->>DB: Tìm Job & validateJobOpenForApplication (OPEN, isActive=true, còn hạn)
    alt Job không mở hoặc đã hết hạn/đóng
        ResumeSvc-->>Ctrl: ResponseStatusException
        Ctrl-->>UI: 400 Bad Request
        UI-->>Candidate: Hiển thị tin không thể ứng tuyển
    else Job đang mở
        ResumeSvc->>Cloud: uploadFile(file, "cvs")
        Cloud-->>ResumeSvc: cvUrl
        ResumeSvc->>DB: Lưu Resume (status=PENDING, user, job)
        DB-->>ResumeSvc: savedResume
        ResumeSvc->>Mail: Gửi email xác nhận ứng tuyển cho Candidate
        ResumeSvc->>NotifSvc: notifyEmployerOnJobApplication(savedResume)
        ResumeSvc-->>Ctrl: ResumeDTO
        Ctrl-->>UI: 201 Created
        UI-->>Candidate: Hiển thị nộp CV thành công
    end
```

---

## 13. Employer tải xuống CV (UC-32)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as RecruiterResumeController
    participant ResumeSvc as ResumeService
    participant DB as MySQL (tbl_resumes)
    participant Cloud as Cloudinary / Storage
    participant NotifSvc as NotificationService

    Employer->>UI: Nhấn tải CV ứng viên
    UI->>Ctrl: GET /recruiter/resumes/{id}/download
    Ctrl->>ResumeSvc: downloadCvAndMarkReviewing(id)
    ResumeSvc->>DB: Tìm Resume & kiểm tra Employer sở hữu Job
    ResumeSvc->>Cloud: Tải nội dung file PDF từ resume.url
    Cloud-->>ResumeSvc: byte[] pdfContent
    opt resume.status == PENDING
        ResumeSvc->>DB: Cập nhật status=REVIEWING
        ResumeSvc->>NotifSvc: notifyCandidateOnResumeReviewing(updatedResume)
    end
    ResumeSvc-->>Ctrl: CvDownloadResult(content, fileName)
    Ctrl-->>UI: 200 OK (application/pdf attachment)
    UI-->>Employer: Mở/tải tệp PDF và cập nhật trạng thái
```

---

## 14. Mua gói điểm qua Stripe Checkout (UC-20)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as CheckoutController
    participant StripeSvc as StripeService
    participant DB as MySQL (tbl_payment_packages, tbl_payment_transactions)
    participant Stripe as Stripe Payment Gateway

    Employer->>UI: Chọn gói điểm & nhấn thanh toán
    UI->>Ctrl: POST /checkout (packageId, currency, quantity)
    Ctrl->>StripeSvc: checkout(stripeRequest, principal)
    StripeSvc->>DB: Kiểm tra PaymentPackage (isActive=true)
    StripeSvc->>Stripe: Session.create(params + metadata: userId, packageId, points)
    Stripe-->>StripeSvc: sessionId, sessionUrl
    StripeSvc-->>Ctrl: StripeResponse (sessionId, sessionUrl)
    Ctrl-->>UI: 200 { sessionUrl }
    UI-->>Employer: Chuyển sang trang thanh toán Stripe
    Employer->>Stripe: Thanh toán trên trang Stripe Checkout
    Stripe-->>UI: Redirect về /payment/success?session_id=...
    UI-->>Employer: Hiển thị kết quả thanh toán

    UI->>Ctrl: GET /checkout/status?sessionId=...
    Ctrl->>StripeSvc: getCheckoutStatus(sessionId, principal)
    StripeSvc->>DB: Kiểm tra giao dịch theo sessionId
    opt Chưa có trong DB
        StripeSvc->>Stripe: Session.retrieve(sessionId)
        opt paymentStatus == "paid" & status == "complete"
            StripeSvc->>DB: fulfillOrderDirectly(...) (lưu Transaction & cộng điểm)
        end
    end
    StripeSvc-->>Ctrl: PaymentStatusResponse (SUCCESS / PENDING / FAILED, currentPoints)
    Ctrl-->>UI: 200 OK
    UI-->>Employer: Cập nhật số điểm hiện có
```

---

## 15. Xử lý Stripe Webhook cộng điểm (UC-21)

```mermaid
sequenceDiagram
    participant Stripe as Stripe Payment Gateway
    participant Ctrl as StripeWebhookController
    participant Svc as PaymentWebhookService
    participant DB as MySQL (tbl_payment_transactions, tbl_users)

    Stripe->>Ctrl: POST /webhooks/stripe (payload + Stripe-Signature)
    Ctrl->>Ctrl: Xác thực chữ ký Webhook.constructEvent(...)
    alt Chữ ký hợp lệ & event checkout.session.completed
        Ctrl->>Svc: fulfillOrderDirectly(sessionId, amount, currency, metadata)
        Svc->>DB: Kiểm tra trùng sessionId & lưu PaymentTransaction (status=SUCCESS)
        Svc->>DB: Cộng pointsAwarded vào User.points
        Ctrl-->>Stripe: 200 "Received"
    else Chữ ký không hợp lệ
        Ctrl-->>Stripe: 400 "Invalid signature"
    end
```

---

## 16. Mở khóa hồ sơ Ứng viên (UC-22)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as CandidateProfileController
    participant Svc as CandidateProfileService
    participant DB as MySQL (tbl_users, tbl_profile_unlocks)

    Employer->>UI: Nhấn mở khóa hồ sơ ứng viên
    UI->>Ctrl: POST /candidate/profiles/unlock?employerId=...&profileId=...
    Ctrl->>Svc: unlockProfile(employerId, profileId)
    Svc->>DB: Kiểm tra tồn tại Profile, Employer & ProfileUnlock
    alt Đã mở khóa trước đó
        Svc-->>Ctrl: ResponseStatusException (CONFLICT)
        Ctrl-->>UI: 409 "Profile is already unlocked"
        UI-->>Employer: Hiển thị hồ sơ đã mở khóa
    else Chưa mở khóa
        Svc->>DB: deductPointsIfEnough(employerId, 15)
        alt Không đủ 15 điểm
            DB-->>Svc: updatedRows = 0
            Svc-->>Ctrl: InsufficientPointsException
            Ctrl-->>UI: 400 INSUFFICIENT_POINTS
            UI-->>Employer: Hiển thị thông báo số điểm không đủ
        else Đủ điểm
            Svc->>DB: Lưu ProfileUnlock (employer_id, profile_id)
            Svc-->>Ctrl: remainingPoints
            Ctrl-->>UI: 200 { message, deductedPoints: 15, remainingPoints }
            UI-->>Employer: Cập nhật điểm & hiển thị thông tin ứng viên
        end
    end
```

---

## 17. Employer liên hệ Ứng viên (UC-33)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant UI as Giao diện UI
    participant Ctrl as CandidateContactController
    participant Svc as CandidateContactService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_candidate_contacts)
    participant NotifSvc as NotificationService
    participant Mail as EmailService (@Async)

    Employer->>UI: Nhập tiêu đề & nội dung liên hệ
    UI->>Ctrl: POST /contacts (profileId/candidateId, subject, message)
    Ctrl->>Svc: sendContact(request)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: hrUser
    Svc->>DB: Kiểm tra Company của HR & tài khoản Candidate hợp lệ
    Svc->>Svc: Tự động gán contactEmail = hrUser.email
    Svc->>DB: Lưu CandidateContact
    DB-->>Svc: savedContact
    Svc->>NotifSvc: notifyCandidateOnContact(savedContact)
    Note over Svc,Mail: Sau khi DB commit (afterCommit)
    Svc->>Mail: sendEmailAsync(candidateEmail, subject, body)
    Svc-->>Ctrl: CandidateContactResponse
    Ctrl-->>UI: 201 Created
    UI-->>Employer: Hiển thị gửi liên hệ thành công
```

---

## 18. Gửi thông báo Realtime (UC-24)

```mermaid
sequenceDiagram
    participant Caller as Service nghiệp vụ (Resume / Job / Contact / Verification)
    participant NotifSvc as NotificationService
    participant DB as MySQL (tbl_notifications)
    participant WS as SimpMessagingTemplate (STOMP)
    actor Recipient as Người nhận (Employer / Candidate Online)
    participant UI as Giao diện UI

    Caller->>NotifSvc: createAndSendNotification(recipient, type, title, message, refId, refType)
    NotifSvc->>DB: Lưu Notification (isRead=false)
    DB-->>NotifSvc: savedNotification
    Note over NotifSvc,WS: Thực thi ở pha afterCommit() khi transaction gốc commit thành công
    NotifSvc->>WS: convertAndSendToUser(recipientEmail, "/queue/notifications", dto)
    opt Người nhận đang online kết nối WebSocket
        WS-->>UI: Đẩy NotificationDTO realtime
        UI-->>Recipient: Cập nhật chuông & danh sách thông báo (JOB_APPLICATION / RESUME_REVIEWING / CANDIDATE_CONTACT / JOB_APPROVED / JOB_REJECTED / COMPANY_VERIFICATION_*)
    end
```

---

## 19. Admin đăng bài Blog mới (UC-27)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant UI as Giao diện UI
    participant Ctrl as AdminBlogController
    participant Svc as BlogService
    participant DB as MySQL (tbl_Blogs, tbl_blog_categories)

    Admin->>UI: Nhập nội dung & chọn danh mục bài viết
    UI->>Ctrl: POST /blogs/admin (title, content, image URL, categoryId, ...)
    Ctrl->>Svc: createBlog(request, request.getImage())
    Svc->>DB: Tìm BlogCategory theo categoryId
    DB-->>Svc: BlogCategory
    Svc->>DB: Lưu Blog (gắn category, mặc định published=false)
    DB-->>Svc: savedBlog
    Svc-->>Ctrl: Blog
    Ctrl-->>UI: 201 Created
    UI-->>Admin: Hiển thị đăng bài thành công
```

---

## 20. Admin Public / Unpublish bài Blog (UC-27)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant UI as Giao diện UI
    participant Ctrl as AdminBlogController
    participant Svc as BlogService
    participant DB as MySQL (tbl_Blogs)

    Admin->>UI: Nhấn Public hoặc Unpublish
    UI->>Ctrl: POST /blogs/admin/{id}/publish?published=true
    Ctrl->>Svc: publishBlog(id, published)
    Svc->>DB: Tìm Blog theo id
    alt Blog tồn tại
        DB-->>Svc: Blog
        Svc->>DB: Cập nhật Blog.published = true/false
        DB-->>Svc: updatedBlog
        Svc-->>Ctrl: Blog
        Ctrl-->>UI: 200 OK
        UI-->>Admin: Cập nhật trạng thái bài viết
    else Không tìm thấy Blog
        Svc-->>Ctrl: RuntimeException
        Ctrl-->>UI: 4xx/5xx Lỗi không tìm thấy
        UI-->>Admin: Hiển thị lỗi không tìm thấy bài viết
    end
```

---

## 21. Xem danh sách Thông báo & Số lượng chưa đọc (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant UI as Giao diện UI
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>UI: Mở danh sách thông báo
    UI->>Ctrl: GET /notifications (Bearer JWT)
    Ctrl->>Svc: getMyNotifications()
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: findByRecipientIdOrderByCreatedAtDesc(userId)
    DB-->>Svc: Danh sách Notification
    Ctrl-->>UI: 200 List NotificationDTO
    UI-->>User: Hiển thị danh sách thông báo

    UI->>Ctrl: GET /notifications/unread-count
    Ctrl->>Svc: getUnreadCount()
    Svc->>UserSvc: getCurrentUser()
    Svc->>DB: countByRecipientIdAndIsReadFalse(userId)
    DB-->>Svc: số lượng chưa đọc
    Ctrl-->>UI: 200 { unreadCount }
    UI-->>User: Cập nhật số thông báo chưa đọc
```

---

## 22. Đánh dấu đã đọc 1 Thông báo (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant UI as Giao diện UI
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>UI: Nhấn một thông báo
    UI->>Ctrl: PATCH /notifications/{id}/read (Bearer JWT)
    Ctrl->>Svc: markAsRead(id)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: findByIdAndRecipientId(id, userId)
    alt Tìm thấy thông báo thuộc user hiện tại
        DB-->>Svc: Notification
        Svc->>DB: Cập nhật isRead=true (nếu đang false)
        Svc-->>Ctrl: NotificationDTO
        Ctrl-->>UI: 200 OK { isRead: true }
        UI-->>User: Cập nhật trạng thái đã đọc
    else Không tìm thấy
        Svc-->>Ctrl: RuntimeException
        Ctrl-->>UI: 4xx/5xx Lỗi
        UI-->>User: Hiển thị không tìm thấy thông báo
    end
```

---

## 23. Đánh dấu tất cả Thông báo đã đọc (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant UI as Giao diện UI
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>UI: Nhấn đánh dấu tất cả đã đọc
    UI->>Ctrl: PATCH /notifications/read-all (Bearer JWT)
    Ctrl->>Svc: markAllAsRead()
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: markAllAsReadByRecipientId(userId)
    DB-->>Svc: updatedCount
    Svc-->>Ctrl: updatedCount
    Ctrl-->>UI: 200 { updatedCount }
    UI-->>User: Cập nhật giao diện & số chưa đọc
```
