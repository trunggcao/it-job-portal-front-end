# Use Cases, Acceptance Criteria & Business Rules — IT Job Portal

---

## MỤC LỤC
1. [Xác thực & Tài khoản](#1-xác-thực--tài-khoản)
2. [Quản lý Công ty (Employer)](#2-quản-lý-công-ty-employer)
3. [Xác thực Công ty](#3-xác-thực-công-ty)
4. [Quản lý Job (Employer)](#4-quản-lý-job-employer)
5. [Hồ sơ Ứng viên](#5-hồ-sơ-ứng-viên)
6. [Tìm kiếm & Ứng tuyển Job](#6-tìm-kiếm--ứng-tuyển-job)
7. [Quản lý Resume (Employer)](#7-quản-lý-resume-employer)
8. [Mở khóa Hồ sơ & Thanh toán](#8-mở-khóa-hồ-sơ--thanh-toán)
9. [Thông báo Realtime & Quản lý Thông báo](#9-thông-báo-realtime--quản-lý-thông-báo)
10. [Blog & Danh mục Blog](#10-blog--danh-mục-blog)
11. [Quản trị (Admin)](#11-quản-trị-admin)
12. [Yêu cầu phi chức năng (Non-Functional Requirements)](#12-yêu-cầu-phi-chức-năng-non-functional-requirements)
13. [Kiến trúc hệ thống & Lý do lựa chọn công nghệ](#13-kiến-trúc-hệ-thống--lý-do-lựa-chọn-công-nghệ)

---

## 1. Xác thực & Tài khoản

### UC-01: Đăng ký tài khoản
- **Actor**: Khách (chưa đăng nhập)
- **Mô tả**: Người dùng tạo tài khoản mới với vai trò Ứng viên (Candidate) hoặc Nhà tuyển dụng (Employer).

**Acceptance Criteria:**
- AC1: Hệ thống tiếp nhận thông tin đăng ký gồm họ tên, email, mật khẩu và vai trò.
- AC2: Nếu email đã tồn tại trong hệ thống, từ chối đăng ký và thông báo lỗi.
- AC3: Tài khoản mới được khởi tạo ở trạng thái chưa kích hoạt và số điểm ban đầu bằng `0`.
- AC4: Hệ thống tự động gửi email chứa liên kết kích hoạt đến địa chỉ email đã đăng ký.

**Business Rules:**
- BR1: Mỗi địa chỉ email chỉ được phép gắn với tối đa một tài khoản trong toàn hệ thống.
- BR2: Người dùng tự đăng ký chỉ được phép chọn vai trò Ứng viên hoặc Nhà tuyển dụng, không được tự gán vai trò Quản trị viên.
- BR3: Tài khoản chưa được kích hoạt qua email thì không được phép đăng nhập sử dụng hệ thống.

---

### UC-02: Kích hoạt tài khoản
- **Actor**: Người dùng vừa đăng ký
- **Mô tả**: Người dùng xác nhận email thông qua mã kích hoạt để mở khóa tài khoản.

**Acceptance Criteria:**
- AC1: Khi người dùng truy cập liên kết với mã kích hoạt hợp lệ, trạng thái tài khoản chuyển sang đã kích hoạt và trả về thông báo thành công.
- AC2: Khi mã kích hoạt không tồn tại hoặc không hợp lệ, hệ thống từ chối kích hoạt và báo lỗi không tìm thấy.

**Business Rules:**
- BR1: Tài khoản chỉ được coi là hợp lệ để đăng nhập sau khi đã hoàn tất bước kích hoạt.
- BR2: Chỉ mã kích hoạt khớp với tài khoản đã đăng ký mới có hiệu lực chuyển đổi trạng thái tài khoản.

---

### UC-03: Đăng nhập
- **Actor**: Candidate, Employer, Admin
- **Mô tả**: Người dùng xác thực danh tính bằng email và mật khẩu để truy cập hệ thống.

**Acceptance Criteria:**
- AC1: Nếu tài khoản chưa kích hoạt, hệ thống từ chối đăng nhập và yêu cầu kích hoạt trước.
- AC2: Nếu email hoặc mật khẩu không chính xác, hệ thống từ chối đăng nhập và trả về thông báo lỗi chung.
- AC3: Khi thông tin hợp lệ và tài khoản đang hoạt động, hệ thống cấp mã phiên đăng nhập kèm thông tin cơ bản của người dùng.

**Business Rules:**
- BR1: Chỉ tài khoản đang ở trạng thái hoạt động mới được phép đăng nhập.
- BR2: Phiên đăng nhập có thời hạn tối đa 30 phút; hết thời hạn người dùng phải đăng nhập lại.
- BR3: Quyền truy cập các chức năng của người dùng được xác định chặt chẽ theo vai trò gắn với tài khoản.

---

### UC-04: Xem thông tin cá nhân
- **Actor**: Candidate, Employer, Admin
- **Mô tả**: Người dùng đã đăng nhập xem thông tin hồ sơ tài khoản của chính mình.

**Acceptance Criteria:**
- AC1: Hệ thống trả về thông tin tài khoản hiện tại gồm họ tên, email, vai trò, trạng thái hoạt động và thông tin công ty liên kết (nếu là Nhà tuyển dụng).
- AC2: Thông tin nhạy cảm như mật khẩu không bao giờ được hiển thị trong kết quả trả về.

**Business Rules:**
- BR1: Người dùng chỉ được xem thông tin cá nhân của chính tài khoản đang đăng nhập.

---

## 2. Quản lý Công ty (Employer)

### UC-05: Tạo công ty
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng tạo hồ sơ công ty đại diện (kèm tùy chọn upload ảnh logo) để chuẩn bị đăng tin tuyển dụng.

**Acceptance Criteria:**
- AC1: Hệ thống lưu thông tin công ty (tên công ty, website, mô tả, địa chỉ, `logoUrl`) và gắn với Nhà tuyển dụng đang đăng nhập.
- AC2: Cho phép upload 1 file ảnh logo hợp lệ (`JPG`, `JPEG`, `PNG`, `WEBP`, `GIF`) lên dịch vụ lưu trữ hoặc bỏ qua (khi đó `logoUrl` mang giá trị `null`).
- AC3: Công ty mới tạo có trạng thái chưa xác thực (`active = false`).

**Business Rules:**
- BR1: Chỉ tài khoản có vai trò Nhà tuyển dụng mới được phép tạo công ty.
- BR2: Mỗi Nhà tuyển dụng chỉ được sở hữu duy nhất một công ty.
- BR3: Công ty mới tạo mặc định ở trạng thái chưa hoạt động/chưa xác thực cho đến khi được Quản trị viên phê duyệt.
- BR4: Mỗi công ty chỉ lưu tối đa một ảnh đại diện (logo).

---

### UC-06: Cập nhật & Xóa công ty
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng chỉnh sửa thông tin hoặc xóa hồ sơ công ty của mình.

**Acceptance Criteria:**
- AC1: Nhà tuyển dụng cập nhật thông tin công ty thành công và thấy dữ liệu mới ngay sau khi lưu.
- AC2: Khi xóa công ty, công ty biến mất khỏi danh sách hiển thị công khai và danh sách tìm kiếm.

**Business Rules:**
- BR1: Nhà tuyển dụng chỉ được phép chỉnh sửa hoặc xóa công ty thuộc quyền sở hữu của chính mình; mọi hành vi tác động lên công ty của người khác đều bị từ chối.
- BR2: Việc xóa công ty áp dụng cơ chế xóa mềm (ẩn khỏi hệ thống nhưng vẫn lưu vết dữ liệu phục vụ đối soát và lịch sử).

---

### UC-07: Xem danh sách & Chi tiết công ty
- **Actor**: Khách, Candidate, Employer
- **Mô tả**: Người dùng xem danh sách các công ty (có phân trang, tìm kiếm theo tên) và chi tiết từng công ty.

**Acceptance Criteria:**
- AC1: Người dùng không cần đăng nhập vẫn xem được danh sách công ty phân trang, tìm kiếm theo từ khóa tên công ty và xem trang chi tiết công ty.
- AC2: Mỗi công ty trả về kèm số lượng tin tuyển dụng đang mở còn hạn (`activeJobCount`) và chỉ các công ty chưa bị xóa mới xuất hiện trong kết quả.

**Business Rules:**
- BR1: Các công ty đã bị xóa không được phép hiển thị ra giao diện công khai.
- BR2: Số lượng job hiển thị trên từng công ty chỉ đếm các tin đang ở trạng thái mở (`OPEN`), còn hiệu lực (`isActive = true`) và chưa quá ngày kết thúc.

---

## 3. Xác thực Công ty

### UC-08: Nộp hồ sơ xác thực công ty
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng gửi mã số thuế và ảnh giấy phép kinh doanh để yêu cầu Quản trị viên xác thực công ty.

**Acceptance Criteria:**
- AC1: Hệ thống lưu hồ sơ xác thực ở trạng thái chờ duyệt (`PENDING`) cùng mã số thuế và hỗ trợ upload nhiều ảnh giấy phép kinh doanh (tối đa 10 ảnh hợp lệ) hoặc đường dẫn tài liệu.
- AC2: Nhà tuyển dụng xem được toàn bộ lịch sử các lần nộp hồ sơ xác thực của công ty mình; Quản trị viên xem được danh sách hồ sơ xác thực có phân trang.
- AC3: Nếu người nộp không phải chủ sở hữu công ty hoặc tệp tải lên không đúng định dạng ảnh cho phép, hệ thống từ chối thao tác.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng là chủ sở hữu hợp pháp của công ty mới có quyền gửi yêu cầu xác thực cho công ty đó.
- BR2: Mỗi lần nộp hồ sơ tạo một bản ghi mới ở trạng thái chờ duyệt, không ghi đè lịch sử các lần nộp trước.
- BR3: Lý do từ chối chỉ tồn tại khi hồ sơ bị Quản trị viên từ chối.

---

### UC-09: Admin duyệt xác thực công ty
- **Actor**: Admin
- **Mô tả**: Quản trị viên kiểm tra và chấp nhận hồ sơ xác thực công ty.

**Acceptance Criteria:**
- AC1: Trạng thái hồ sơ xác thực chuyển sang đã duyệt (`APPROVED`) và trạng thái công ty chuyển sang hoạt động (`active = true`).
- AC2: Hệ thống lưu thông báo chấp nhận và gửi thông báo realtime đến Nhà tuyển dụng sở hữu công ty.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền phê duyệt hồ sơ xác thực công ty.
- BR2: Khi hồ sơ được chấp nhận, công ty bắt buộc chuyển sang trạng thái hoạt động ngay trong cùng một giao dịch.
- BR3: Thông báo chỉ được gửi tới Nhà tuyển dụng sau khi kết quả duyệt được ghi nhận thành công.

---

### UC-10: Admin từ chối xác thực công ty
- **Actor**: Admin
- **Mô tả**: Quản trị viên từ chối hồ sơ xác thực không hợp lệ và cung cấp lý do.

**Acceptance Criteria:**
- AC1: Trạng thái hồ sơ xác thực chuyển sang bị từ chối (`REJECTED`), lưu kèm lý do từ chối và trạng thái công ty bị đặt về chưa hoạt động (`active = false`).
- AC2: Hệ thống lưu thông báo từ chối (kèm lý do) và gửi thông báo realtime đến Nhà tuyển dụng.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền từ chối hồ sơ xác thực công ty.
- BR2: Khi từ chối, công ty bị vô hiệu hóa trạng thái hoạt động cho tới khi có hồ sơ xác thực mới được chấp nhận.
- BR3: Quản trị viên phải cung cấp lý do từ chối để Nhà tuyển dụng biết và bổ sung; Nhà tuyển dụng được phép nộp lại hồ sơ mới sau khi bị từ chối.

---

## 4. Quản lý Job (Employer)

### UC-11: Tạo Job tuyển dụng
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng đăng tin tuyển dụng mới cho công ty của mình bằng điểm tích lũy.

**Acceptance Criteria:**
- AC1: Hệ thống lưu tin tuyển dụng gồm tên vị trí, địa điểm, mức lương (có thể để trống), cấp bậc, hình thức làm việc, mô tả, yêu cầu, ngày bắt đầu/kết thúc, danh sách kỹ năng có sẵn và danh sách kỹ năng bổ sung (`otherSkills`, có thể để trống).
- AC2: Cấp bậc chỉ chấp nhận các giá trị hợp lệ (`INTERN`, `FRESHER`, `JUNIOR`); hình thức làm việc chỉ chấp nhận (`FULL_TIME`, `PART_TIME`, `REMOTE`, `HYBRID`).
- AC3: Hệ thống tính số tháng đăng tin (tối thiểu 1 tháng, làm tròn lên theo tháng lịch) và trừ điểm theo đơn giá `200` điểm/tháng; nếu không đủ điểm, hệ thống từ chối tạo tin và trả về thông báo kèm số điểm hiện có/cần thiết.
- AC4: Tin mới tạo luôn khởi tạo ở trạng thái chờ duyệt (`PENDING`, `isActive = false`) và trả về số điểm đã trừ cùng số điểm còn lại.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng mới được phép đăng tin tuyển dụng và bắt buộc phải thuộc về một công ty hợp lệ do Nhà tuyển dụng sở hữu.
- BR2: Phí đăng tin là `200` điểm cho mỗi tháng hiệu lực; việc kiểm tra và trừ điểm phải đảm bảo tính nguyên tử để tránh âm điểm.
- BR3: Tin tuyển dụng mới phải chờ Quản trị viên phê duyệt trước khi hiển thị công khai và nhận hồ sơ ứng tuyển.

---

### UC-12: Cập nhật & Xóa Job
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng chỉnh sửa thông tin, gia hạn hoặc xóa tin tuyển dụng của công ty mình.

**Acceptance Criteria:**
- AC1: Nhà tuyển dụng cập nhật được thông tin chi tiết, thời hạn, kỹ năng và `otherSkills` của tin tuyển dụng; nếu gia hạn vượt số tháng đã thanh toán trước đó, hệ thống tự động trừ thêm điểm phần chênh lệch.
- AC2: Nếu tin đang cập nhật có thêm `otherSkills` chưa duyệt hoặc đang ở trạng thái bị từ chối/hết hạn (với ngày kết thúc mới hợp lệ), trạng thái được đưa về chờ duyệt (`PENDING`, `isActive = false`); tin đã đóng (`CLOSED`) giữ nguyên trạng thái đóng.
- AC3: Tin tuyển dụng sau khi xóa không còn xuất hiện trong danh sách công khai.

**Business Rules:**
- BR1: Nhà tuyển dụng chỉ được phép chỉnh sửa hoặc xóa tin tuyển dụng thuộc công ty của chính mình.
- BR2: Khi có kỹ năng mới (`otherSkills`) được bổ sung lúc cập nhật, tin tuyển dụng phải được Quản trị viên duyệt lại để chuẩn hóa kỹ năng trước khi mở lại.

---

### UC-13: Xem danh sách & Chi tiết Job
- **Actor**: Khách, Candidate, Employer
- **Mô tả**: Người dùng xem danh sách tin tuyển dụng công khai (phân trang), tìm kiếm đa tiêu chí, xem chi tiết một vị trí và Nhà tuyển dụng xem danh sách tin của công ty mình.

**Acceptance Criteria:**
- AC1: Người dùng không cần đăng nhập vẫn xem được danh sách tin đang mở (`/jobs/active`), tìm kiếm đa tiêu chí theo tên/từ khóa, địa điểm, cấp bậc, hình thức làm việc (có phân trang) và xem chi tiết tin tuyển dụng.
- AC2: Dữ liệu trả về của mỗi job hiển thị đầy đủ thông tin vị trí, kỹ năng, ảnh logo công ty (`companyLogoUrl`, trả `null` nếu công ty chưa có ảnh) và tổng số lượt ứng tuyển (`applicationCount`).
- AC3: Hệ thống định kỳ tự động chuyển các tin quá ngày kết thúc sang trạng thái hết hạn (`EXPIRED`, `isActive = false`); Nhà tuyển dụng xem được toàn bộ danh sách tin thuộc công ty mình.

**Business Rules:**
- BR1: Chỉ những tin tuyển dụng đang ở trạng thái mở (`OPEN`), còn hiệu lực (`isActive = true`) và chưa quá `endDate` mới được hiển thị trong danh sách đang hoạt động và kết quả tìm kiếm của Ứng viên.

---

### UC-30: Đóng Job tuyển dụng trước thời hạn
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng chủ động đóng sớm một tin tuyển dụng của công ty mình trước ngày kết thúc dự kiến.

**Acceptance Criteria:**
- AC1: Khi đóng tin hợp lệ, trạng thái tin chuyển sang `CLOSED` và `isActive = false`.
- AC2: Nếu tin đã ở trạng thái `CLOSED`, `EXPIRED`, `REJECTED` hoặc người thao tác không phải chủ sở hữu công ty của tin đó, hệ thống từ chối thao tác và báo lỗi.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng sở hữu tin tuyển dụng mới có quyền đóng sớm tin đó.
- BR2: Tin đã đóng không tiếp nhận thêm hồ sơ ứng tuyển và không thể được duyệt mở lại thành `OPEN`.

---

## 5. Hồ sơ Ứng viên

### UC-14: Tạo & Cập nhật hồ sơ ứng viên
- **Actor**: Candidate
- **Mô tả**: Ứng viên tạo và cập nhật hồ sơ năng lực để Nhà tuyển dụng có thể tìm thấy.

**Acceptance Criteria:**
- AC1: Hệ thống lưu tiêu đề hồ sơ, số năm kinh nghiệm, trạng thái sẵn sàng tìm việc (`isOpenToWork`) và danh sách kỹ năng.
- AC2: Khi `isOpenToWork = true`, hồ sơ có thể xuất hiện trong kết quả tìm kiếm ứng viên của Nhà tuyển dụng.

**Business Rules:**
- BR1: Mỗi Ứng viên chỉ được sở hữu duy nhất một hồ sơ ứng viên.
- BR2: Ứng viên có toàn quyền bật/tắt trạng thái sẵn sàng tìm việc để kiểm soát việc hiển thị hồ sơ trước Nhà tuyển dụng.

---

### UC-15: Quản lý Project trong hồ sơ
- **Actor**: Candidate
- **Mô tả**: Ứng viên thêm, sửa, xóa các dự án đã tham gia (kèm danh sách đường dẫn dự án) vào hồ sơ cá nhân.

**Acceptance Criteria:**
- AC1: Mỗi dự án lưu được tên dự án, thời gian bắt đầu, kết thúc (tùy chọn), mô tả, danh sách đường dẫn dự án (`linkProjects`, có thể để trống) và gắn với hồ sơ của Ứng viên.
- AC2: Khi Nhà tuyển dụng xem chi tiết hồ sơ/dự án chưa mở khóa, `linkProjects` được ẩn/che mờ; sau khi mở khóa sẽ hiển thị đầy đủ.

**Business Rules:**
- BR1: Dự án phải thuộc về hồ sơ ứng viên của chính người dùng đang thao tác.
- BR2: Đường dẫn dự án (`linkProjects`) được coi là thông tin nhạy cảm tương tự thông tin liên hệ khi Nhà tuyển dụng chưa mở khóa hồ sơ.

---

### UC-16: Tìm kiếm hồ sơ ứng viên
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng tìm kiếm ứng viên phù hợp theo tiêu chí kỹ năng, kinh nghiệm tối thiểu hoặc tiêu đề hồ sơ (có phân trang).

**Acceptance Criteria:**
- AC1: Hệ thống trả về danh sách hồ sơ ứng viên phù hợp điều kiện tìm kiếm dưới dạng phân trang (`page`, `size`) kèm cờ trạng thái đã mở khóa (`isUnlocked`).
- AC2: Thông tin liên hệ chi tiết (`fullName`, `email`) và đường dẫn dự án (`linkProjects`) của ứng viên bị che mờ nếu Nhà tuyển dụng chưa mở khóa hồ sơ đó.

**Business Rules:**
- BR1: Chỉ các hồ sơ đang bật trạng thái sẵn sàng tìm việc (`isOpenToWork = true`) mới được đưa vào kết quả tìm kiếm.
- BR2: Thông tin liên hệ cá nhân và liên kết dự án của ứng viên được bảo vệ; Nhà tuyển dụng chỉ xem được đầy đủ sau khi đã mở khóa hồ sơ bằng điểm.

---

## 6. Tìm kiếm & Ứng tuyển Job

### UC-17: Ứng tuyển Job
- **Actor**: Candidate
- **Mô tả**: Ứng viên nộp CV (file PDF tải lên hoặc URL) ứng tuyển vào một vị trí tuyển dụng đang mở.

**Acceptance Criteria:**
- AC1: Hệ thống tạo hồ sơ ứng tuyển với file PDF CV (upload lên dịch vụ lưu trữ) hoặc đường dẫn CV hợp lệ, trạng thái mặc định chờ xử lý (`PENDING`), gắn với Ứng viên và tin tuyển dụng tương ứng.
- AC2: Nếu tin tuyển dụng đang ở trạng thái chờ duyệt, đã đóng, bị từ chối hoặc đã hết hạn, hệ thống từ chối nhận đơn ứng tuyển và báo lỗi.
- AC3: Email trên đơn ứng tuyển được lấy tự động từ tài khoản của Ứng viên đang đăng nhập và hệ thống gửi email xác nhận ứng tuyển thành công cho Ứng viên.
- AC4: Hệ thống lưu thông báo và gửi thông báo realtime đến Nhà tuyển dụng sở hữu tin tuyển dụng đó.

**Business Rules:**
- BR1: Người dùng phải đăng nhập mới được phép nộp đơn ứng tuyển và chỉ được nộp vào tin đang ở trạng thái mở (`OPEN`, `isActive = true`, còn hạn).
- BR2: Đơn ứng tuyển mới luôn bắt đầu ở trạng thái chờ xử lý (`PENDING`), không cho phép Ứng viên tự đặt trạng thái đã duyệt.
- BR3: Thông tin liên hệ của người nộp đơn phải khớp với danh tính tài khoản đang đăng nhập để tránh giả mạo.
- BR4: Việc thông báo tới Nhà tuyển dụng được thực hiện ngay khi đơn ứng tuyển được ghi nhận thành công.

---

### UC-31: Xem danh sách Job đã ứng tuyển
- **Actor**: Candidate
- **Mô tả**: Ứng viên xem lại danh sách các tin tuyển dụng mà mình đã nộp CV (có phân trang).

**Acceptance Criteria:**
- AC1: Hệ thống trả về danh sách phân trang các đơn ứng tuyển của người dùng hiện tại, gồm thông tin job, đường dẫn CV, trạng thái xử lý (`PENDING`, `REVIEWING`, `APPROVED`, `REJECTED`, `SUCCESS`) và thời gian nộp.

**Business Rules:**
- BR1: Ứng viên chỉ được xem lịch sử ứng tuyển của chính tài khoản đang đăng nhập.

---

## 7. Quản lý Resume (Employer)

### UC-18: Xem danh sách Resume theo Job
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng xem danh sách có phân trang các hồ sơ đã ứng tuyển vào một tin tuyển dụng cụ thể.

**Acceptance Criteria:**
- AC1: Hệ thống trả về danh sách phân trang (`page`, `size`) các đơn ứng tuyển thuộc tin tuyển dụng đó, kèm tên ứng viên, email, link CV, trạng thái và thời gian nộp.
- AC2: Nếu tin tuyển dụng không tồn tại, hệ thống báo lỗi không tìm thấy.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng mới được xem danh sách CV nộp vào tin tuyển dụng.

---

### UC-19: Cập nhật trạng thái Resume
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng xét duyệt và thay đổi trạng thái hồ sơ ứng tuyển của Ứng viên.

**Acceptance Criteria:**
- AC1: Hệ thống cập nhật trạng thái đơn ứng tuyển sang giá trị mới hợp lệ (`PENDING`, `REVIEWING`, `APPROVED`, `REJECTED`, `SUCCESS`).
- AC2: Nếu truyền trạng thái không hợp lệ, hệ thống từ chối cập nhật và báo lỗi.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng mới có quyền thay đổi trạng thái xử lý hồ sơ ứng tuyển; Ứng viên không thể tự duyệt hồ sơ của mình.
- BR2: Trạng thái đơn ứng tuyển chỉ được chuyển sang các giá trị nằm trong danh mục trạng thái quy định của hệ thống.

---

### UC-32: Tải xuống CV
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng tải xuống file CV PDF của ứng viên; nếu hồ sơ đang ở trạng thái chờ xử lý, hệ thống tự động chuyển sang đang xem xét và báo cho ứng viên.

**Acceptance Criteria:**
- AC1: Nhà tuyển dụng sở hữu tin tuyển dụng tải được file CV PDF của ứng viên dưới dạng tệp đính kèm.
- AC2: Nếu hồ sơ ứng tuyển đang ở trạng thái `PENDING`, hệ thống tự động chuyển trạng thái sang `REVIEWING`, lưu thay đổi và gửi thông báo realtime loại `RESUME_REVIEWING` tới Ứng viên.
- AC3: Nếu người yêu cầu không phải chủ sở hữu tin tuyển dụng chứa CV đó, hệ thống từ chối quyền tải xuống.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng sở hữu tin tuyển dụng tương ứng mới có quyền tải CV của ứng viên nộp vào tin đó.
- BR2: Việc chuyển tự động sang `REVIEWING` và phát thông báo chỉ thực hiện khi trạng thái trước khi tải là `PENDING` (tải lại các lần sau không phát thông báo trùng).

---

## 8. Mở khóa Hồ sơ & Thanh toán

### UC-20: Mua gói điểm (Stripe Checkout)
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng chọn gói điểm, thanh toán trực tuyến qua Stripe và kiểm tra trạng thái kết quả thanh toán.

**Acceptance Criteria:**
- AC1: Hệ thống tạo phiên thanh toán Stripe dựa trên gói điểm đã chọn và trả về đường dẫn trang thanh toán cho Nhà tuyển dụng.
- AC2: Phiên thanh toán lưu kèm thông tin định danh người mua và gói điểm để đối soát sau khi thanh toán.
- AC3: Sau khi Stripe chuyển hướng về trang thành công/hủy, Nhà tuyển dụng kiểm tra được trạng thái giao dịch qua `sessionId` (kèm đồng bộ ghi nhận nếu cần).

**Business Rules:**
- BR1: Điểm thưởng chưa được cộng ngay khi tạo phiên thanh toán; điểm chỉ được cộng sau khi giao dịch được xác nhận đã thanh toán thành công từ Stripe.
- BR2: Chỉ các gói điểm đang hoạt động mới được phép mua.

---

### UC-21: Xử lý xác nhận thanh toán (Webhook)
- **Actor**: Stripe (Hệ thống thanh toán bên ngoài)
- **Mô tả**: Hệ thống tiếp nhận kết quả thanh toán từ Stripe để ghi nhận giao dịch và cộng điểm cho Nhà tuyển dụng.

**Acceptance Criteria:**
- AC1: Nếu chữ ký xác thực từ Stripe không hợp lệ, hệ thống từ chối xử lý.
- AC2: Khi nhận sự kiện thanh toán hoàn tất thành công, hệ thống lưu giao dịch với trạng thái `SUCCESS` và cộng đúng số điểm của gói vào tài khoản Nhà tuyển dụng.

**Business Rules:**
- BR1: Chỉ các thông báo thanh toán có chữ ký hợp lệ từ đối tác thanh toán mới được chấp nhận.
- BR2: Mỗi mã phiên giao dịch chỉ được ghi nhận và cộng điểm một lần duy nhất, tránh cộng trùng lặp nếu hệ thống thanh toán gửi lại thông báo.

---

### UC-22: Mở khóa hồ sơ ứng viên
- **Actor**: Employer
- **Mô tả**: Nhà tuyển dụng dùng điểm tích lũy (`15` điểm/lượt) để mở khóa xem thông tin liên hệ và đường dẫn dự án của Ứng viên.

**Acceptance Criteria:**
- AC1: Nếu số điểm hiện có đủ (`>= 15` điểm), hệ thống ghi nhận quyền đã mở khóa giữa Nhà tuyển dụng và hồ sơ đó, đồng thời trừ `15` điểm khỏi tài khoản bằng cập nhật nguyên tử.
- AC2: Nếu số điểm không đủ, hệ thống từ chối mở khóa, trả về mã lỗi thiếu điểm (`INSUFFICIENT_POINTS`) kèm số điểm hiện có và số điểm cần thiết.
- AC3: Nếu hồ sơ đã được mở khóa trước đó, hệ thống báo trùng/đã mở khóa và không trừ điểm thêm lần nữa.

**Business Rules:**
- BR1: Nhà tuyển dụng bắt buộc phải có đủ tối thiểu `15` điểm mới được phép mở khóa hồ sơ.
- BR2: Mỗi cặp Nhà tuyển dụng – Hồ sơ ứng viên chỉ cần mở khóa một lần; sau khi đã mở khóa, Nhà tuyển dụng có quyền xem lại thông tin liên hệ và `linkProjects` mà không bị tính phí lại.
- BR3: Điểm đã sử dụng để mở khóa hồ sơ không được hoàn lại.

---

### UC-33: Liên hệ Ứng viên
- **Actor**: Employer, Candidate
- **Mô tả**: Nhà tuyển dụng gửi thư mời/tin nhắn trực tiếp tới Ứng viên và hai bên xem lại lịch sử liên hệ (có phân trang).

**Acceptance Criteria:**
- AC1: Nhà tuyển dụng gửi lời mời gồm tiêu đề, nội dung lời nhắn cho một Ứng viên hợp lệ; email liên hệ phản hồi (`contactEmail`) được hệ thống tự động điền từ email của tài khoản Nhà tuyển dụng đang đăng nhập.
- AC2: Hệ thống lưu lịch sử liên hệ vào cơ sở dữ liệu, gửi email thông báo bất đồng bộ tới Ứng viên và phát thông báo realtime loại `CANDIDATE_CONTACT` cho Ứng viên.
- AC3: Nhà tuyển dụng xem được danh sách liên hệ đã gửi (`/contacts/sent`) và Ứng viên xem được danh sách lời mời đã nhận (`/contacts/received`) có phân trang.

**Business Rules:**
- BR1: Chỉ Nhà tuyển dụng đã sở hữu hồ sơ công ty hợp lệ mới được phép gửi tin liên hệ tới tài khoản có vai trò Ứng viên.
- BR2: Địa chỉ email liên hệ phản hồi luôn lấy theo tài khoản HR đang đăng nhập, không cho phép tự ý giả mạo email khác.

---

## 9. Thông báo Realtime & Quản lý Thông báo

### UC-23: Kết nối kênh thông báo Realtime
- **Actor**: Candidate, Employer
- **Mô tả**: Người dùng thiết lập kết nối WebSocket STOMP để sẵn sàng nhận thông báo tức thì.

**Acceptance Criteria:**
- AC1: Kết nối chỉ được thiết lập thành công khi client cung cấp mã xác thực hợp lệ lúc bắt đầu phiên.
- AC2: Kết nối thiếu hoặc sai thông tin xác thực bị từ chối ngay; phiên chưa xác thực không được phép đăng ký nhận hoặc gửi tin nhắn.

**Business Rules:**
- BR1: Mỗi người dùng chỉ được đăng ký và nhận thông báo trên kênh riêng gắn với danh tính của chính mình; không thể nghe trộm thông báo của người dùng khác.

---

### UC-24: Nhận thông báo Realtime
- **Actor**: Candidate, Employer
- **Mô tả**: Người dùng nhận thông báo tức thì khi phát sinh các sự kiện nghiệp vụ liên quan đến tuyển dụng, xét duyệt hoặc liên hệ.

**Acceptance Criteria:**
- AC1: Nhà tuyển dụng nhận thông báo khi có ứng viên nộp CV (`JOB_APPLICATION`), khi Quản trị viên duyệt/từ chối job (`JOB_APPROVED`, `JOB_REJECTED`) hoặc khi duyệt/từ chối xác thực công ty (`COMPANY_VERIFICATION_APPROVED`, `COMPANY_VERIFICATION_REJECTED`, kèm lý do nếu bị từ chối).
- AC2: Ứng viên nhận thông báo khi Nhà tuyển dụng tải CV chuyển sang xem xét (`RESUME_REVIEWING`) hoặc khi Nhà tuyển dụng gửi lời mời liên hệ (`CANDIDATE_CONTACT`).
- AC3: Thông báo luôn được lưu lại trong hệ thống dù người nhận đang online hay offline tại thời điểm phát sinh sự kiện.
- AC4: Nếu gửi thông báo realtime thất bại do người nhận đang offline, nghiệp vụ chính vẫn thành công bình thường.

**Business Rules:**
- BR1: Thông báo mang tính cá nhân hóa: chỉ gửi đích danh đến người dùng liên quan trực tiếp đến sự kiện, không phát tán cho người dùng khác.
- BR2: Chỉ phát hành thông báo khi giao dịch nghiệp vụ gốc đã hoàn tất thành công; nếu nghiệp vụ bị hủy/lỗi thì không tạo thông báo sai lệch.

---

### UC-25: Xem & Quản lý thông báo
- **Actor**: Candidate, Employer
- **Mô tả**: Người dùng xem danh sách thông báo đã lưu, xem số thông báo chưa đọc và đánh dấu đã đọc.

**Acceptance Criteria:**
- AC1: Danh sách thông báo hiển thị theo thứ tự mới nhất trước, kèm trạng thái đã đọc/chưa đọc.
- AC2: Hệ thống cung cấp chính xác tổng số lượng thông báo chưa đọc hiện tại.
- AC3: Khi đánh dấu đã đọc một thông báo hoặc tất cả thông báo, trạng thái chuyển sang đã đọc và số lượng chưa đọc giảm tương ứng.

**Business Rules:**
- BR1: Người dùng chỉ được phép xem và đánh dấu đã đọc các thông báo thuộc về chính tài khoản của mình; mọi thao tác lên thông báo của người khác đều bị từ chối.
- BR2: Đánh dấu đã đọc lại một thông báo đã ở trạng thái đã đọc không gây lỗi và không làm thay đổi dữ liệu.

---

## 10. Blog & Danh mục Blog

### UC-26: Quản lý danh mục Blog
- **Actor**: Admin
- **Mô tả**: Quản trị viên tạo, sửa, xóa các danh mục phân loại bài viết; người dùng xem danh mục.

**Acceptance Criteria:**
- AC1: Quản trị viên tạo, cập nhật và xóa được danh mục bài viết.
- AC2: Người dùng xem được danh sách danh mục công khai.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền tạo, chỉnh sửa hoặc xóa danh mục bài viết.

---

### UC-27: Quản lý Blog
- **Actor**: Admin (quản lý), Khách/Người dùng (xem)
- **Mô tả**: Quản trị viên tạo, chỉnh sửa, xuất bản/ẩn và xóa bài viết; người dùng đọc và tìm kiếm các bài viết đã xuất bản (có phân trang).

**Acceptance Criteria:**
- AC1: Quản trị viên tạo, sửa, xóa, thay đổi trạng thái xuất bản và xem danh sách toàn bộ bài viết có phân trang.
- AC2: Trang công khai hiển thị danh sách bài viết đã xuất bản, lọc theo danh mục và tìm kiếm theo từ khóa dưới dạng phân trang.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền soạn thảo, chỉnh sửa, xuất bản hoặc xóa bài viết.
- BR2: Bài viết chưa xuất bản (bản nháp/bị ẩn) không được phép hiển thị với người dùng thông thường.
- BR3: Mỗi bài viết phải thuộc một danh mục bài viết xác định.

---

## 11. Quản trị (Admin)

### UC-28: Tìm kiếm & Quản lý người dùng
- **Actor**: Admin
- **Mô tả**: Quản trị viên tìm kiếm tài khoản người dùng theo tên hoặc email (có phân trang) để hỗ trợ quản lý.

**Acceptance Criteria:**
- AC1: Khi nhập từ khóa, hệ thống trả về danh sách phân trang tài khoản có họ tên hoặc email chứa từ khóa (không phân biệt hoa thường).
- AC2: Kết quả không bao gồm thông tin mật khẩu của người dùng.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền tra cứu danh sách người dùng toàn hệ thống.

---

### UC-29: Quản lý gói thanh toán
- **Actor**: Admin
- **Mô tả**: Quản trị viên thiết lập và quản lý các gói điểm trả phí cho Nhà tuyển dụng.

**Acceptance Criteria:**
- AC1: Quản trị viên tạo, chỉnh sửa tên gói, số điểm quy đổi, giá tiền và trạng thái hoạt động của gói.
- AC2: Chỉ các gói đang bật trạng thái hoạt động mới hiển thị để Nhà tuyển dụng mua.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền tạo, thay đổi giá hoặc ngừng cung cấp gói thanh toán.
- BR2: Gói thanh toán đã phát sinh giao dịch phải được lưu giữ thông tin đối soát (ngừng bán bằng cách chuyển sang trạng thái ngừng hoạt động thay vì làm mất lịch sử giao dịch).

---

### UC-34: Admin duyệt & từ chối công việc
- **Actor**: Admin
- **Mô tả**: Quản trị viên xem danh sách tin tuyển dụng (lọc theo trạng thái chờ duyệt/hoạt động, có phân trang), phê duyệt hoặc từ chối tin tuyển dụng.

**Acceptance Criteria:**
- AC1: Quản trị viên xem được danh sách job toàn hệ thống hoặc riêng các job đang `PENDING` có phân trang.
- AC2: Khi phê duyệt tin hợp lệ (chưa đóng và chưa hết hạn), hệ thống tự động kiểm tra các `otherSkills` của tin (không phân biệt hoa thường): tái sử dụng kỹ năng đã có hoặc thêm kỹ năng mới vào danh mục gốc, gắn toàn bộ vào danh sách kỹ năng của tin, xóa dữ liệu tạm `otherSkills`, đồng thời chuyển tin sang `OPEN` (`isActive = true`) và gửi thông báo `JOB_APPROVED` cho Nhà tuyển dụng.
- AC3: Khi từ chối tin, trạng thái chuyển sang `REJECTED` (`isActive = false`) và hệ thống gửi thông báo `JOB_REJECTED` (kèm lý do nếu có) cho Nhà tuyển dụng.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền phê duyệt hoặc từ chối tin tuyển dụng.
- BR2: Không được phép phê duyệt tin đã đóng (`CLOSED`) hoặc đã quá ngày kết thúc.
- BR3: Việc chuẩn hóa `otherSkills` vào danh mục kỹ năng gốc chỉ diễn ra khi tin được Quản trị viên phê duyệt để đảm bảo dữ liệu kỹ năng sạch, tránh trùng lặp.

---

### UC-35: Xem lịch sử giao dịch thanh toán
- **Actor**: Admin
- **Mô tả**: Quản trị viên theo dõi danh sách các giao dịch nạp điểm của Nhà tuyển dụng qua Stripe.

**Acceptance Criteria:**
- AC1: Hệ thống trả về danh sách giao dịch thanh toán có phân trang (`page`, `size`) kèm thông tin người mua, gói điểm, số tiền, số điểm cộng, trạng thái và thời gian tạo.

**Business Rules:**
- BR1: Chỉ Quản trị viên mới có quyền xem toàn bộ lịch sử giao dịch thanh toán của hệ thống.

---

### UC-36: Quản lý danh mục kỹ năng (Skill)
- **Actor**: Admin, Khách/Người dùng
- **Mô tả**: Quản trị viên thêm, cập nhật kỹ năng và người dùng xem, tìm kiếm danh sách kỹ năng trong hệ thống.

**Acceptance Criteria:**
- AC1: Quản trị viên tạo mới và cập nhật tên kỹ năng; nếu tên kỹ năng đã tồn tại, hệ thống từ chối để tránh trùng lặp.
- AC2: Người dùng lấy được danh sách kỹ năng hoặc tìm kiếm kỹ năng theo từ khóa tên.

**Business Rules:**
- BR1: Tên kỹ năng trong danh mục gốc phải là duy nhất.

---


## 12. Yêu cầu phi chức năng (Non-Functional Requirements)


### NFR-01: Hiệu năng & Thời gian phản hồi (Performance)
- **Thời gian phản hồi API REST**: Các tác vụ truy vấn danh sách việc làm, công ty, hồ sơ ứng viên và thông báo phải đạt thời gian phản hồi **P95 ≤ 500 ms** và trung bình **≤ 200 ms** dưới tải thông thường; các tác vụ có tích hợp dịch vụ ngoài (gửi email SMTP, tạo phiên Stripe, upload Cloudinary) hoàn tất trong **≤ 3 giây**.
- **Độ trễ thông báo Realtime (WebSocket)**: Từ thời điểm ứng viên nộp CV hoặc quản trị viên duyệt/từ chối xác thực công ty đến khi Nhà tuyển dụng đang online nhận được thông báo qua WebSocket phải đạt **≤ 1 giây** trong điều kiện mạng ổn định.

### NFR-02: Số người dùng đồng thời (Concurrency)
- **Khả năng phục vụ đồng thời**: Hệ thống đáp ứng ổn định tối thiểu **50–100 người dùng truy cập cùng lúc** (xem việc làm, nộp CV) và duy trì **≥ 30 kết nối WebSocket song song** mà không bị nghẽn hoặc lỗi kết nối.
- **Không xung đột dữ liệu**: Các thao tác cộng điểm khi nạp tiền và trừ điểm khi mở khóa hồ sơ đảm bảo chính xác **100%** (không bị cộng trùng hoặc trừ nhầm 2 lần).

### NFR-03: Bảo mật & An toàn thông tin (Security)
- **Mã hóa mật khẩu**: 100% mật khẩu người dùng phải được băm bằng thuật toán **BCrypt** trước khi lưu trữ, không lưu hoặc trả về dạng văn bản thuần ở bất kỳ API nào.
- **Xác thực phiên & Thời hạn Token**: Sử dụng **JWT ký bằng thuật toán HS512** với thời hạn hiệu lực tối đa **30 phút** cho mỗi access token; mọi kết nối WebSocket (`CONNECT`/`SUBSCRIBE`) bắt buộc xác thực JWT hợp lệ.
- **Phân quyền & Bảo vệ giao dịch**: Áp dụng kiểm soát truy cập theo vai trò (**RBAC**: `ROLE_CANDIDATE`, `ROLE_EMPLOYER`, `ROLE_ADMIN`), kiểm soát CORS chặt chẽ theo origin cho phép (`http://localhost:3000`), và xác thực **100% webhook thanh toán Stripe** bằng chữ ký `Stripe-Signature`.

### NFR-04: Toàn vẹn dữ liệu (Data Integrity)
- **Bảo toàn thông báo & Chống mất dữ liệu**: **100% thông báo** phải được lưu bền vững vào cơ sở dữ liệu trước khi đẩy WebSocket; thông báo realtime chỉ được phát hành sau khi transaction DB commit thành công, đảm bảo không phát thông báo sai khi giao dịch lỗi và người dùng offline vẫn đọc lại được 100% lịch sử.
- **Xóa mềm dữ liệu quan trọng**: Dữ liệu công ty áp dụng cơ chế xóa mềm (`isDeleted`) để bảo toàn tính toàn vẹn tham chiếu với tin tuyển dụng và lịch sử xác thực.

### NFR-05: Khả năng bảo trì (Maintainability)
- **Kiến trúc chuẩn hóa**: Tách biệt rõ các tầng xử lý (notification, xác thực WebSocket, duyệt công ty,...) và chuẩn hóa DTO đầu ra để dễ dàng mở rộng hoặc tách module về sau.

---

## 13. Kiến trúc hệ thống & Lý do lựa chọn công nghệ

### 13.1. Kiến trúc tổng thể: Layered Monolith 
- **Lựa chọn**: Kiến trúc nguyên khối phân tầng (**Controller => Service => Repository => Entity**) chạy trên **Java 21** và **Spring Boot 4.0.6**.
- **Lý do lựa chọn**:
  - Quy mô dự án ở mức vừa (quản lý việc làm, hồ sơ, xác thực công ty, thanh toán điểm, blog, thông báo) với các thực thể liên kết chặt chẽ (`User`, `Company`, `Job`, `Resume`, `Notification`). Mô hình Monolith giúp triển khai đơn giản, debug nhanh, dễ đảm bảo tính toàn vẹn transaction ACID giữa các nghiệp vụ (ví dụ: duyệt công ty đồng thời cập nhật `Company` + `CompanyVerification` + tạo `Notification`).
- **Các phương án đã cân nhắc**:
  - *Microservices*: Tách riêng Auth Service, Job Service, Payment Service, Notification Service. Loại vì tăng độ phức tạp vận hành (API Gateway, Service Discovery, distributed transaction/Saga), tốn tài nguyên triển khai và không cần thiết khi đội ngũ phát triển nhỏ.
### 13.2. Cơ chế xác thực & phân quyền: Stateless JWT + Spring OAuth2 Resource Server
- **Lựa chọn**: Xác thực phi trạng thái bằng **JWT (HS512, thời hạn 30 phút)** kết hợp **BCrypt** cho mật khẩu và **Spring Security OAuth2 Resource Server**.
- **Lý do lựa chọn**:
  - Phù hợp với kiến trúc tách biệt Frontend và Backend REST API, không phụ thuộc session trên bộ nhớ server nên dễ mở rộng theo chiều ngang.
  - Dùng chung bộ giải mã JWT (`JwtDecoderConfiguration`) cho cả REST API và bước bắt tay STOMP `CONNECT` của WebSocket, đảm bảo đồng nhất cơ chế bảo mật.
- **Các phương án đã cân nhắc**:
  - *Stateful Session / Cookie (JSESSIONID)*: Dễ thu hồi phiên nhưng khó chia sẻ trạng thái khi mở rộng nhiều instance backend và dễ vướng cấu hình CSRF/SameSite giữa các domain/port khác nhau.
  - *Keycloak / OAuth2 Server độc lập*: Mạnh cho hệ thống doanh nghiệp lớn (SSO đa ứng dụng) nhưng dư thừa và nặng nề cho quy mô cổng việc làm đơn lẻ.

### 13.3. Cơ chế thông báo Realtime: WebSocket + STOMP + SockJS + Lưu trữ DB
- **Lựa chọn**: Kết hợp **WebSocket giao thức STOMP** sử dụng **Simple In-Memory Broker** (`/topic`, `/queue`, `/user`), kết hợp lưu vào database.
- **Lý do lựa chọn**:
  - **STOMP** cung cấp sẵn mô hình publish/subscribe và định tuyến theo từng người dùng (`/user/queue/notifications`) dựa trên `Principal`, tránh phải tự quản lý danh sách `WebSocketSession` thủ công như Raw WebSocket.
  - **SockJS** đảm bảo tương thích với trình duyệt hoặc môi trường mạng chặn WebSocket thuần.
  - Kết hợp lưu DB giúp giải quyết bài toán người dùng offline không bị mất thông báo và hỗ trợ đánh dấu đã đọc qua REST API.
- **Các phương án đã cân nhắc**:
  - *HTTP Short Polling (Frontend gọi API định kỳ mỗi 5–10 giây)*: Dễ cài đặt nhưng lãng phí tài nguyên server/DB khi không có thông báo mới và độ trễ cao.
  - *Server-Sent Events (SSE)*:Phù hợp khi chỉ cần server đẩy dữ liệu một chiều xuống trình duyệt (như thông báo), nnhưng `EventSource` mặc định của trình duyệt bị hạn chế khi gửi kèm header `Authorization` (JWT) và khó mở rộng cho tính năng chat hai chiều (giữa Ứng viên – Nhà tuyển dụng) sau này.

### 13.4. Cơ sở dữ liệu: MySQL
- **Lựa chọn**: Hệ quản trị cơ sở dữ liệu quan hệ **MySQL**
- **Lý do lựa chọn**:
  - Dữ liệu của hệ thống có tính quan hệ chặt chẽ (1–1 giữa `User`–`Company`, `User`–`CandidateProfile`; 1–N giữa `Company`–`Job`, `Job`–`Resume`; N–N giữa `Job`–`Skill`, `CandidateProfile`–`Skill`) và cần ràng buộc khóa ngoại, unique constraint (như `employer_id + profile_id` trong `tbl_profile_unlocks`, `stripeSessionId` trong `tbl_payment_transactions`).
- **Các phương án đã cân nhắc**:
  - *NoSQL (MongoDB)*: Linh hoạt schema cho CV/Profile nhưng yếu hơn trong xử lý transaction đa bảng (thanh toán, trừ điểm, mở khóa hồ sơ) và các truy vấn join phức tạp.

