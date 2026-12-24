# BÁO CÁO THỰC NGHIỆM NGƯỜI DÙNG

## 1. Thiết kế thực nghiệm & Kịch bản tác vụ (Task Scenarios)

### 1.1. Mục tiêu & phương pháp thực hiện
- **Mục tiêu:** Đánh giá khả năng sử dụng tổng thể (**SUS**), mức độ dễ hiểu luồng nghiệp vụ và thu thập phản hồi cải tiến từ người dùng thuộc đúng nhóm đối tượng mục tiêu.
- **Hình thức:** Người tham gia thao tác trực tiếp theo vai trò được phân công và cam kết hoàn thành đầy đủ các tác vụ (`T1–T4` cho Ứng viên; `T1` và `T5–T7` cho Nhà tuyển dụng) trước khi điền biểu mẫu khảo sát Google Form gồm thông tin nhóm đối tượng, vai trò thử nghiệm, 10 câu hỏi **SUS** (thang Likert `1–5`) và câu hỏi góp ý mở (*"Bạn thấy hệ thống này cần cải thiện điều gì?"*).

### 1.2. Kịch bản tác vụ kiểm thử

| Mã tác vụ | Tên tác vụ | Vai trò | Mô tả yêu cầu thao tác | Tiêu chí tính hoàn thành (Success) |
| :---: | :--- | :--- | :--- | :--- |
| **T1** | **Đăng ký & kích hoạt tài khoản** | Ứng viên, Nhà tuyển dụng | Đăng ký tài khoản mới theo vai trò, mở email kích hoạt từ hệ thống (Brevo) và đăng nhập thành công. | Kích hoạt và đăng nhập vào hệ thống không cần trợ giúp. |
| **T2** | **Cập nhật hồ sơ, Open to Work & Dự án** | Ứng viên | Cập nhật hồ sơ năng lực, bật trạng thái *Open to Work*, chọn kỹ năng và thêm 1 dự án cá nhân kèm link GitHub/Demo. | Lưu thành công hồ sơ và hiển thị dự án kèm liên kết. |
| **T3** | **Tìm việc & nộp CV PDF** | Ứng viên | Lọc tin theo cấp độ (`INTERN`/`FRESHER`) hoặc kỹ năng (`Java`), xem chi tiết tin còn hạn và nộp 1 tệp CV PDF hợp lệ (`≤ 5MB`); thử tải 1 tệp sai định dạng (`.png`/`.jpg`) để quan sát thông báo lỗi. | Nộp PDF thành công (`PENDING`) và nhận biết được thông báo chặn tệp sai. |
| **T4** | **Theo dõi trạng thái & thông báo** | Ứng viên | Xem danh sách việc đã ứng tuyển và kiểm tra chuông thông báo thời gian thực khi nhà tuyển dụng cập nhật trạng thái CV. | Tìm đúng trạng thái đơn ứng tuyển và thấy thông báo mới. |
| **T5** | **Tạo công ty & gửi xác thực** | Nhà tuyển dụng | Tạo hồ sơ công ty, nhập mã số thuế và tải lên 1–2 ảnh giấy phép kinh doanh để gửi Admin duyệt. | Gửi yêu cầu xác thực thành công với nhiều ảnh đính kèm. |
| **T6** | **Nạp điểm Stripe, đăng tin & đóng tin sớm** | Nhà tuyển dụng | Chọn gói điểm và thanh toán qua Stripe Test (`4242...`), kiểm tra số dư điểm, đăng 1 tin tuyển dụng mới (có thể đề xuất kỹ năng ngoài danh sách) và thử đóng tin sớm trước `endDate`. | Cộng điểm đúng 1 lần, trừ điểm đúng khi đăng tin và đổi trạng thái đóng tin. |
| **T7** | **Duyệt CV, mở khóa & liên hệ ứng viên** | Nhà tuyển dụng | Tải CV PDF ứng viên, cập nhật trạng thái hồ sơ, lọc ứng viên *Open to Work*, mở khóa hồ sơ (`15` điểm) và gửi liên hệ. | Tải được CV, trừ `15` điểm khi mở khóa và thấy thông tin liên hệ sau khi mở khóa. |

---

## 2. Danh sách người tham gia thực nghiệm (Ẩn danh)

Tổng cộng có **`10` người dùng thực** tham gia khảo sát:
- **Sinh viên IT năm 3–4 / Đang tìm thực tập:** `3` người.
- **Sinh viên mới tốt nghiệp / Fresher / Junior:** `4` người.
- **Nhà tuyển dụng / HR / Mentor / Team Lead IT:** `3` người.

---

## 3. Bộ 10 câu hỏi SUS đã triển khai trên Google Form

*(Thang Likert `1` = Hoàn toàn không đồng ý → `5` = Hoàn toàn đồng ý)*

| STT | Nội dung câu hỏi (nguyên văn trên biểu mẫu khảo sát) |
| :---: | :--- |
| **Q1** | 1. Tôi nghĩ mình sẽ muốn sử dụng hệ thống này thường xuyên. |
| **Q2** | 2. Tôi thấy hệ thống này phức tạp một cách không cần thiết. |
| **Q3** | 3. Tôi thấy hệ thống này dễ sử dụng. |
| **Q4** | 4. Tôi nghĩ mình cần sự hỗ trợ của người có chuyên môn kỹ thuật để sử dụng được hệ thống này. |
| **Q5** | 5. Tôi thấy các chức năng trong hệ thống được tích hợp với nhau rất tốt. |
| **Q6** | 6. Tôi thấy hệ thống còn có quá nhiều điểm thiếu nhất quán. |
| **Q7** | 7. Tôi hình dung rằng hầu hết mọi người sẽ học cách sử dụng hệ thống này rất nhanh. |
| **Q8** | 8. Tôi thấy hệ thống này rất rườm rà / khó thao tác khi sử dụng. |
| **Q9** | 9. Tôi cảm thấy rất tự tin khi sử dụng hệ thống này. |
| **Q10** | 10. Tôi cần phải học khá nhiều thứ trước khi có thể bắt đầu làm việc với hệ thống này. |

---

## 4. Dữ liệu thu thập thực tế & Tổng hợp kết quả đo

### 4.1. Bảng điểm chi tiết Q1–Q10 và điểm SUS của 10 người tham gia

| Mã | Vai trò | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Điểm SUS | Góp ý cải thiện (*nguyên văn*) |
| :---: | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :---: | :--- |
| `U01` | Ứng viên | 5 | 2 | 5 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **87,5** | *không có* |
| `U02` | Ứng viên | 4 | 2 | 5 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **85,0** | *Chưa thấy vấn đề cần cải thiện* |
| `U03` | Ứng viên | 4 | 2 | 4 | 2 | 4 | 2 | 4 | 2 | 4 | 1 | **77,5** | *(Để trống)* |
| `U04` | Ứng viên | 5 | 1 | 5 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **90,0** | *(Để trống)* |
| `U05` | Ứng viên | 4 | 2 | 4 | 1 | 5 | 2 | 4 | 2 | 4 | 1 | **82,5** | *không cần* |
| `U06` | Ứng viên | 5 | 2 | 4 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **85,0** | *(Để trống)* |
| `U07` | Ứng viên | 4 | 1 | 5 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **87,5** | *cần cải thiện giao diện đẹp hơn* |
| `U08` | Nhà tuyển dụng | 4 | 2 | 4 | 1 | 5 | 2 | 4 | 2 | 4 | 1 | **82,5** | *Hệ thống dễ hiểu* |
| `U09` | Nhà tuyển dụng | 4 | 2 | 4 | 2 | 4 | 2 | 4 | 2 | 3 | 1 | **75,0** | *(Để trống)* |
| `U10` | Nhà tuyển dụng | 5 | 2 | 4 | 1 | 4 | 2 | 5 | 1 | 4 | 2 | **85,0** | *Website oke, không vấn đề gì* |

### 4.2. Thống kê tổng hợp các chỉ số đo được

| Chỉ số | Nhóm Ứng viên (`7` người) | Nhóm Nhà tuyển dụng (`3` người) | Toàn bộ (`10` người) |
| :--- | :---: | :---: | :---: |
| **Số người tham gia** | `7` | `3` | **`10`** |
| **Điểm SUS trung bình** | **`85,00`** | **`80,83`** | **`83,75`** |
| **Điểm SUS thấp nhất / cao nhất** | `77,5` / `90,0` | `75,0` / `85,0` | **`75,0` / `90,0`** |
| **Tỉ lệ hoàn thành tác vụ** | `100%` (`4/4` đủ `T1–T4`) | `100%` (`4/4` đủ `T1`, `T5–T7`) | **`100%`**  |

---

## 5. Kết luận, Cải tiến đã thực hiện & Định hướng tiếp theo
- **Kết luận thực nghiệm:** Hệ thống đạt điểm trung bình **`SUS = 83,75`** trên **`10` người dùng thực** thuộc 3 nhóm đối tượng mục tiêu (`7` sinh viên IT/Fresher và `3` HR/Mentor/Team Lead), với **`100%`** người tham gia hoàn thành đầy đủ các tác vụ được giao (`T1–T4` cho Ứng viên; `T1` và `T5–T7` cho Nhà tuyển dụng) trước khi đánh giá (`8/10` người chấm từ `82,5` đến `90,0` điểm).
- **Cải tiến giao diện đã thực hiện:** Nhóm đã thực hiện cải tiến một số thành phần giao diện để thao tác thuận tiện hơn (như chỉnh các nút hành động bên Ứng viên, giữ điều hướng xem chi tiết ngay trên cùng một tab thay vì bật tab mới), tuy nhiên chưa thực hiện đo lường lại để so sánh định lượng trước – sau.
- **Định hướng cải tiến theo góp ý `U07`:** Tiếp tục tinh chỉnh trực quan giao diện trang chủ, thẻ việc làm và trang thanh toán (bố cục, khoảng cách, đồng bộ màu sắc) và tổ chức đo lại định lượng trước – sau cho các đợt đánh giá tiếp theo.
