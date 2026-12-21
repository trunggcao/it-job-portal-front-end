# Sequence Diagrams (Các luồng quan trọng nhất) — IT Job Portal

Tài liệu tổng hợp các lược đồ tuần tự (Sequence Diagram) tách riêng cho từng chức năng trong hệ thống **IT Job Portal**, được đồng bộ theo mã nguồn hiện tại và [use-cases.MD](./use-cases.MD).

---

## 1. Đăng ký tài khoản (UC-01)

```mermaid
sequenceDiagram
    actor Guest as Khách
    participant Ctrl as UserController
    participant Svc as UserService
    participant DB as MySQL (tbl_users)
    participant Mail as EmailService (Gmail SMTP)

    Guest->>Ctrl: POST /register (fullName, email, password, role)
    Ctrl->>Svc: registerUser(userDTO)
    Svc->>DB: Kiểm tra email tồn tại & lưu User (BCrypt, isActive=false, points=0, activationToken)
    DB-->>Svc: savedUser
    Svc->>Mail: Gửi email chứa link kích hoạt (?token=...)
    Svc-->>Ctrl: UserDTO
    Ctrl-->>Guest: 201 Created
```

---

## 2. Kích hoạt tài khoản (UC-02)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant Ctrl as UserController
    participant Svc as UserService
    participant DB as MySQL (tbl_users)

    User->>Ctrl: GET /activate?token=...
    Ctrl->>Svc: activeUser(token)
    Svc->>DB: findByActivationToken(token)
    alt Token hợp lệ
        DB-->>Svc: User
        Svc->>DB: Cập nhật isActive=true
        Svc-->>Ctrl: true
        Ctrl-->>User: 200 "Profile activated success."
    else Token không tồn tại
        DB-->>Svc: Empty
        Svc-->>Ctrl: false
        Ctrl-->>User: 404 "Ativation token not found or already used."
    end
```

---

## 3. Đăng nhập (UC-03)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer / Admin
    participant Ctrl as UserController
    participant Svc as UserService
    participant AuthMgr as AuthenticationManager
    participant JwtSvc as JwtService

    User->>Ctrl: POST /login (email, password)
    Ctrl->>Svc: isAccountActive(email)
    alt Tài khoản chưa kích hoạt
        Svc-->>Ctrl: false
        Ctrl-->>User: 403 "Account is not active..."
    else Tài khoản đã kích hoạt
        Svc-->>Ctrl: true
        Ctrl->>Svc: authenticateAndGenerateToke(authDTO)
        Svc->>AuthMgr: authenticate(email, password)
        alt Sai email hoặc mật khẩu
            AuthMgr-->>Svc: Exception
            Ctrl-->>User: 400 "Invalid email or password"
        else Xác thực thành công
            AuthMgr-->>Svc: OK
            Svc->>JwtSvc: generateAccessToken(authDTO)
            JwtSvc-->>Svc: JWT (HS512, 30 phút)
            Svc-->>Ctrl: Map(token, user)
            Ctrl-->>User: 200 { token, user }
        end
    end
```

---

## 4. Tạo công ty (UC-05)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as CompanyController
    participant Svc as CompanyService
    participant UserSvc as UserService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_companies)

    Employer->>Ctrl: POST /companies (multipart/form-data hoặc JSON + file ảnh tùy chọn)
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
    Ctrl-->>Employer: 201 Created
```

---

## 5. Employer nộp hồ sơ xác thực Công ty (UC-08)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_company_verifications)

    Employer->>Ctrl: POST /verifications/employer (companyId, taxCode, files[])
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
        Ctrl-->>Employer: 201 Created
    else Không có quyền hoặc file không hợp lệ
        Svc-->>Ctrl: ResponseStatusException
        Ctrl-->>Employer: 400 / 403 / 404
    end
```

---

## 6. Admin duyệt xác thực Công ty (UC-09)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant DB as MySQL
    participant NotifSvc as NotificationService

    Admin->>Ctrl: PUT /verifications/admin/approve-verification/{id}
    Ctrl->>Svc: approveVerification(id)
    Svc->>DB: Tìm Verification & Company
    Svc->>DB: Cập nhật Company.active=true
    Svc->>DB: Cập nhật Verification.status=APPROVED
    Svc->>NotifSvc: notifyEmployerOnVerificationResult(verification, true)
    Svc-->>Ctrl: CompanyVerificationDTO
    Ctrl-->>Admin: 200 OK
```

---

## 7. Admin từ chối xác thực Công ty (UC-10)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant Ctrl as CompanyVerificationController
    participant Svc as CompanyVerificationService
    participant DB as MySQL
    participant NotifSvc as NotificationService

    Admin->>Ctrl: PUT /verifications/admin/reject-verification/{id} (rejectReason)
    Ctrl->>Svc: rejectVerification(id, rejectReason)
    Svc->>DB: Tìm Verification & Company
    Svc->>DB: Cập nhật Company.active=false
    Svc->>DB: Cập nhật status=REJECTED & rejectReason
    Svc->>NotifSvc: notifyEmployerOnVerificationResult(verification, false)
    Svc-->>Ctrl: CompanyVerificationDTO
    Ctrl-->>Admin: 200 OK
```

---

## 8. Tạo Job tuyển dụng (UC-11)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as JobController
    participant Svc as JobService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_users, tbl_jobs, tbl_job_other_skills)

    Employer->>Ctrl: POST /jobs (name, location, startDate, endDate, skills, otherSkills, ...)
    Ctrl->>Svc: createJob(jobDTO)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentEmployer
    Svc->>Svc: calculateBillingMonths(startDate, endDate) (200 điểm/tháng)
    Svc->>DB: deductPointsIfEnough(employerId, requiredPoints)
    alt Không đủ điểm
        DB-->>Svc: updatedRows = 0
        Svc-->>Ctrl: InsufficientPointsException
        Ctrl-->>Employer: 400 INSUFFICIENT_POINTS
    else Đủ điểm
        Svc->>DB: Tìm Company & Skills theo skillIds
        Svc->>Svc: normalizeOtherSkills(otherSkills, skills)
        Svc->>DB: Lưu Job (status=PENDING, isActive=false, skills, otherSkills)
        DB-->>Svc: savedJob
        Svc-->>Ctrl: JobDTO (pointsCharged, remainingPoints)
        Ctrl-->>Employer: 201 Created
    end
```

---

## 9. Cập nhật Job tuyển dụng (UC-12)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as JobController
    participant Svc as JobService
    participant DB as MySQL (tbl_jobs, tbl_users)

    Employer->>Ctrl: PUT /jobs/{id} (jobDTO)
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
    Ctrl-->>Employer: 200 OK
```

---

## 10. Admin duyệt hoặc từ chối công việc (UC-34)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant Ctrl as AdminController
    participant Svc as JobService
    participant DB as MySQL (tbl_jobs, tbl_skills, tbl_job_other_skills)
    participant NotifSvc as NotificationService

    alt Duyệt Job
        Admin->>Ctrl: PUT /admin/jobs/{id}/approve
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
        Ctrl-->>Admin: 200 OK
    else Từ chối Job
        Admin->>Ctrl: PUT /admin/jobs/{id}/reject (rejectReason)
        Ctrl->>Svc: rejectJob(id, rejectReason)
        Svc->>DB: Cập nhật Job (status=REJECTED, isActive=false)
        Svc->>NotifSvc: notifyEmployerOnJobModeration(savedJob, false, rejectReason)
        Svc-->>Ctrl: JobDTO
        Ctrl-->>Admin: 200 OK
    end
```

---

## 11. Employer đóng Job trước thời hạn (UC-30)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as JobController
    participant Svc as JobService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_jobs)

    Employer->>Ctrl: PUT /jobs/{id}/close (hoặc PATCH)
    Ctrl->>Svc: closeJob(id)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentEmployer
    Svc->>DB: Tìm Job theo id & kiểm tra quyền sở hữu
    alt Hợp lệ & chưa CLOSED / EXPIRED / REJECTED
        Svc->>DB: Cập nhật status=CLOSED, isActive=false
        DB-->>Svc: savedJob
        Svc-->>Ctrl: JobDTO
        Ctrl-->>Employer: 200 OK
    else Không hợp lệ hoặc không có quyền
        Svc-->>Ctrl: ResponseStatusException
        Ctrl-->>Employer: 400 / 403 / 404
    end
```

---

## 12. Ứng viên ứng tuyển Job (UC-17)

```mermaid
sequenceDiagram
    actor Candidate as Ứng viên
    participant Ctrl as CandidateResumeController
    participant ResumeSvc as ResumeService
    participant Cloud as CloudinaryService
    participant DB as MySQL (tbl_jobs, tbl_resumes)
    participant Mail as EmailService
    participant NotifSvc as NotificationService

    Candidate->>Ctrl: POST /candidate/resumes/apply/jobs/{jobId} (file PDF hoặc URL)
    Ctrl->>ResumeSvc: createResumeWithPdf(file, jobId)
    ResumeSvc->>ResumeSvc: validatePdfFile(file)
    ResumeSvc->>DB: Tìm Job & validateJobOpenForApplication (OPEN, isActive=true, còn hạn)
    alt Job không mở hoặc đã hết hạn/đóng
        ResumeSvc-->>Ctrl: ResponseStatusException
        Ctrl-->>Candidate: 400 Bad Request
    else Job đang mở
        ResumeSvc->>Cloud: uploadFile(file, "cvs")
        Cloud-->>ResumeSvc: cvUrl
        ResumeSvc->>DB: Lưu Resume (status=PENDING, user, job)
        DB-->>ResumeSvc: savedResume
        ResumeSvc->>Mail: Gửi email xác nhận ứng tuyển cho Candidate
        ResumeSvc->>NotifSvc: notifyEmployerOnJobApplication(savedResume)
        ResumeSvc-->>Ctrl: ResumeDTO
        Ctrl-->>Candidate: 201 Created
    end
```

---

## 13. Employer tải xuống CV (UC-32)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as RecruiterResumeController
    participant ResumeSvc as ResumeService
    participant DB as MySQL (tbl_resumes)
    participant Cloud as Cloudinary / Storage
    participant NotifSvc as NotificationService

    Employer->>Ctrl: GET /recruiter/resumes/{id}/download
    Ctrl->>ResumeSvc: downloadCvAndMarkReviewing(id)
    ResumeSvc->>DB: Tìm Resume & kiểm tra Employer sở hữu Job
    ResumeSvc->>Cloud: Tải nội dung file PDF từ resume.url
    Cloud-->>ResumeSvc: byte[] pdfContent
    opt resume.status == PENDING
        ResumeSvc->>DB: Cập nhật status=REVIEWING
        ResumeSvc->>NotifSvc: notifyCandidateOnResumeReviewing(updatedResume)
    end
    ResumeSvc-->>Ctrl: CvDownloadResult(content, fileName)
    Ctrl-->>Employer: 200 OK (application/pdf attachment)
```

---

## 14. Mua gói điểm qua Stripe Checkout (UC-20)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as CheckoutController
    participant StripeSvc as StripeService
    participant DB as MySQL (tbl_payment_packages, tbl_payment_transactions)
    participant Stripe as Stripe Payment Gateway

    Employer->>Ctrl: POST /checkout (packageId, currency, quantity)
    Ctrl->>StripeSvc: checkout(stripeRequest, principal)
    StripeSvc->>DB: Kiểm tra PaymentPackage (isActive=true)
    StripeSvc->>Stripe: Session.create(params + metadata: userId, packageId, points)
    Stripe-->>StripeSvc: sessionId, sessionUrl
    StripeSvc-->>Ctrl: StripeResponse (sessionId, sessionUrl)
    Ctrl-->>Employer: 200 { sessionUrl }
    Employer->>Stripe: Thanh toán trên trang Stripe Checkout
    Stripe-->>Employer: Redirect về /payment/success?session_id=...

    Employer->>Ctrl: GET /checkout/status?sessionId=...
    Ctrl->>StripeSvc: getCheckoutStatus(sessionId, principal)
    StripeSvc->>DB: Kiểm tra giao dịch theo sessionId
    opt Chưa có trong DB
        StripeSvc->>Stripe: Session.retrieve(sessionId)
        opt paymentStatus == "paid" & status == "complete"
            StripeSvc->>DB: fulfillOrderDirectly(...) (lưu Transaction & cộng điểm)
        end
    end
    StripeSvc-->>Ctrl: PaymentStatusResponse (SUCCESS / PENDING / FAILED, currentPoints)
    Ctrl-->>Employer: 200 OK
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
    participant Ctrl as CandidateProfileController
    participant Svc as CandidateProfileService
    participant DB as MySQL (tbl_users, tbl_profile_unlocks)

    Employer->>Ctrl: POST /candidate/profiles/unlock?employerId=...&profileId=...
    Ctrl->>Svc: unlockProfile(employerId, profileId)
    Svc->>DB: Kiểm tra tồn tại Profile, Employer & ProfileUnlock
    alt Đã mở khóa trước đó
        Svc-->>Ctrl: ResponseStatusException (CONFLICT)
        Ctrl-->>Employer: 409 "Profile is already unlocked"
    else Chưa mở khóa
        Svc->>DB: deductPointsIfEnough(employerId, 15)
        alt Không đủ 15 điểm
            DB-->>Svc: updatedRows = 0
            Svc-->>Ctrl: InsufficientPointsException
            Ctrl-->>Employer: 400 INSUFFICIENT_POINTS
        else Đủ điểm
            Svc->>DB: Lưu ProfileUnlock (employer_id, profile_id)
            Svc-->>Ctrl: remainingPoints
            Ctrl-->>Employer: 200 { message, deductedPoints: 15, remainingPoints }
        end
    end
```

---

## 17. Employer liên hệ Ứng viên (UC-33)

```mermaid
sequenceDiagram
    actor Employer as Nhà tuyển dụng
    participant Ctrl as CandidateContactController
    participant Svc as CandidateContactService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_candidate_contacts)
    participant NotifSvc as NotificationService
    participant Mail as EmailService (@Async)

    Employer->>Ctrl: POST /contacts (profileId/candidateId, subject, message)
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
    Ctrl-->>Employer: 201 Created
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

    Caller->>NotifSvc: createAndSendNotification(recipient, type, title, message, refId, refType)
    NotifSvc->>DB: Lưu Notification (isRead=false)
    DB-->>NotifSvc: savedNotification
    Note over NotifSvc,WS: Thực thi ở pha afterCommit() khi transaction gốc commit thành công
    NotifSvc->>WS: convertAndSendToUser(recipientEmail, "/queue/notifications", dto)
    opt Người nhận đang online kết nối WebSocket
        WS-->>Recipient: Đẩy NotificationDTO realtime (JOB_APPLICATION / RESUME_REVIEWING / CANDIDATE_CONTACT / JOB_APPROVED / JOB_REJECTED / COMPANY_VERIFICATION_*)
    end
```

---

## 19. Admin đăng bài Blog mới (UC-27)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant Ctrl as AdminBlogController
    participant Svc as BlogService
    participant DB as MySQL (tbl_Blogs, tbl_blog_categories)

    Admin->>Ctrl: POST /blogs/admin (title, content, image URL, categoryId, ...)
    Ctrl->>Svc: createBlog(request, request.getImage())
    Svc->>DB: Tìm BlogCategory theo categoryId
    DB-->>Svc: BlogCategory
    Svc->>DB: Lưu Blog (gắn category, mặc định published=false)
    DB-->>Svc: savedBlog
    Svc-->>Ctrl: Blog
    Ctrl-->>Admin: 201 Created
```

---

## 20. Admin Public / Unpublish bài Blog (UC-27)

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên
    participant Ctrl as AdminBlogController
    participant Svc as BlogService
    participant DB as MySQL (tbl_Blogs)

    Admin->>Ctrl: POST /blogs/admin/{id}/publish?published=true
    Ctrl->>Svc: publishBlog(id, published)
    Svc->>DB: Tìm Blog theo id
    alt Blog tồn tại
        DB-->>Svc: Blog
        Svc->>DB: Cập nhật Blog.published = true/false
        DB-->>Svc: updatedBlog
        Svc-->>Ctrl: Blog
        Ctrl-->>Admin: 200 OK
    else Không tìm thấy Blog
        Svc-->>Ctrl: RuntimeException
        Ctrl-->>Admin: 4xx/5xx Lỗi không tìm thấy
    end
```

---

## 21. Xem danh sách Thông báo & Số lượng chưa đọc (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>Ctrl: GET /notifications (Bearer JWT)
    Ctrl->>Svc: getMyNotifications()
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: findByRecipientIdOrderByCreatedAtDesc(userId)
    DB-->>Svc: Danh sách Notification
    Ctrl-->>User: 200 List NotificationDTO

    User->>Ctrl: GET /notifications/unread-count
    Ctrl->>Svc: getUnreadCount()
    Svc->>UserSvc: getCurrentUser()
    Svc->>DB: countByRecipientIdAndIsReadFalse(userId)
    DB-->>Svc: số lượng chưa đọc
    Ctrl-->>User: 200 { unreadCount }
```

---

## 22. Đánh dấu đã đọc 1 Thông báo (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>Ctrl: PATCH /notifications/{id}/read (Bearer JWT)
    Ctrl->>Svc: markAsRead(id)
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: findByIdAndRecipientId(id, userId)
    alt Tìm thấy thông báo thuộc user hiện tại
        DB-->>Svc: Notification
        Svc->>DB: Cập nhật isRead=true (nếu đang false)
        Svc-->>Ctrl: NotificationDTO
        Ctrl-->>User: 200 OK { isRead: true }
    else Không tìm thấy
        Svc-->>Ctrl: RuntimeException
        Ctrl-->>User: 4xx/5xx Lỗi
    end
```

---

## 23. Đánh dấu tất cả Thông báo đã đọc (UC-25)

```mermaid
sequenceDiagram
    actor User as Candidate / Employer
    participant Ctrl as NotificationController
    participant Svc as NotificationService
    participant UserSvc as UserService
    participant DB as MySQL (tbl_notifications)

    User->>Ctrl: PATCH /notifications/read-all (Bearer JWT)
    Ctrl->>Svc: markAllAsRead()
    Svc->>UserSvc: getCurrentUser()
    UserSvc-->>Svc: currentUser
    Svc->>DB: markAllAsReadByRecipientId(userId)
    DB-->>Svc: updatedCount
    Svc-->>Ctrl: updatedCount
    Ctrl-->>User: 200 { updatedCount }
```
