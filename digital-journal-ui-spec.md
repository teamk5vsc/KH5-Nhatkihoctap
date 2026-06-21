# ĐẶC TẢ THIẾT KẾ UI/UX: MODULE NHẬT KÝ KHOA HỌC SỐ CHO HỌC SINH
## Ứng dụng Hỗ trợ Chương trình Khoa học Tiểu học Cambridge (Stage 1 - Stage 6)

Tài liệu này đặc tả chi tiết giao diện người dùng (**UI/UX Wireframe Specification**) cho màn hình **Thực hành & Nhật ký ghi chép số liệu** của học sinh. Sơ đồ giao diện mẫu mô phỏng bài thực hành thực tế của chương trình **Cambridge Stage 6 - Bài 5.3: "Sự nổi và sự chìm của vật thể"** [70, 78], cụ thể là khảo sát **"Hình dạng và diện tích đáy của con thuyền nhôm ảnh hưởng thế nào đến số lượng đồng xu mang được trước khi chìm"** [82].

---

### I. Kiến trúc Bố cục Giao diện (Responsive Web Layout)
Màn hình được thiết kế theo cấu trúc **Split-Pane Layout (Lưới hai cột không đối xứng)** tối ưu trên cả thiết bị Máy tính bảng (Tablet - công cụ thực hành phổ biến của học sinh) và Máy tính để bàn (PC/Chromebook):

*   **Header Trình duyệt/Ứng dụng:**
    *   Hiển thị logo học tập song ngữ: `KhoaHocSo - Digital Journal`.
    *   Thanh tiến trình bài học trực quan (Step Tracker): `Chuẩn bị -> Cam kết An toàn -> Lập Kế hoạch -> Đo lường & Ghi chép -> Phân tích Đồ thị -> Kết luận & Nộp bài`.
*   **Cột bên trái (Left Sidebar - Chiều rộng: 45%):** Tập trung vào luồng nhập liệu tuyến tính (Linear input flow) bao gồm các bảng hướng dẫn thiết lập biến số và bảng số liệu động.
*   **Cột bên phải (Right Area - Chiều rộng: 55%):** Tập trung vào hiển thị trực quan trực tiếp (Real-time visual feedback) bao gồm Đồ thị phân tán tự động vẽ và khung viết kết luận khoa học kèm theo các gợi ý gợi mở tư duy.

---

### II. Chi tiết các Phân vùng Tính năng (UI Components Spec)

#### Phân vùng 1: Thiết lập cuộc điều tra công bằng (Enquiry & Fair Test Planner)
*   **Mục tiêu giáo dục:** Đáp ứng chuẩn đầu ra **6TWSp.04** (Lập kế hoạch thử nghiệm công bằng, xác định rõ biến độc lập, biến phụ thuộc và biến kiểm soát) [17].
*   **Các thành phần UI:**
    *   **Hộp văn bản Câu hỏi khoa học:** Hiển thị câu hỏi dẫn dắt: *"Diện tích đáy hộp nhôm ảnh hưởng thế nào đến sức nổi của thuyền?"* [82].
    *   **Thẻ kéo thả Phân loại biến (Drag & Drop Card):** Học sinh kéo các thẻ biến từ "Ngân hàng biến số" vào các ô đích:
        *   Ô *Biến độc lập (Independent Variable)* -> Nhận thẻ *"Diện tích đáy hộp giấy nhôm (cm²)"* [82].
        *   Ô *Biến phụ thuộc (Dependent Variable)* -> Nhận thẻ *"Số lượng đồng xu chứa được trước khi chìm"* [82].
    *   **Hộp kiểm tra Biến kiểm soát (Control Variables Checklist):** Học sinh phải tích chọn xác nhận các biến cần giữ cố định:
        *   `[X]` Loại đồng xu sử dụng (khối lượng và kích thước đồng đều) [81].
        *   `[X]` Thể tích nước trong chậu [74].
        *   `[X]` Loại giấy nhôm chế tạo thuyền [79].

#### Phân vùng 2: Bảng số liệu động (Dynamic Measurement Table)
*   **Mục tiêu giáo dục:** Đáp ứng các chuẩn **6TWSc.05** (Thực hiện phép đo chính xác) [25] và **6TWSc.08** (Thu thập và ghi chép quan sát/phép đo vào bảng thích hợp) [25].
*   **Các thành phần UI:**
    *   **Bảng dữ liệu hai cột chính:** Tự động tạo tiêu đề cột dựa trên thẻ biến học sinh đã gán ở Phân vùng 1 [82]:
        1.  Cột 1: *Diện tích đáy hộp (cm²)* (Trục X) [82].
        2.  Cột 2: *Số đồng xu trước khi chìm (chiếc)* (Trục Y) [82].
    *   **Cơ chế nhắc nhở độ tin cậy (Repeat Measurements & Reliability Indicator):**
        *   Kế thừa tiêu chuẩn khoa học **6TWSc.04** (Quyết định khi nào phép đo cần được lặp lại để có dữ liệu đáng tin cậy) [24, 48].
        *   Nếu học sinh nhập dữ liệu có biên độ nhảy vọt bất thường hoặc bấm nút `[ ↻ Thực hiện lại phép đo ]` [57], hệ thống sẽ tự động mở rộng bảng thêm các cột phụ `Lần đo 1`, `Lần đo 2`, `Lần đo 3` và tự động tính `Điểm trung bình` làm tròn để đưa lên đồ thị [38].
    *   **Nút tương tác:** `[ + Thêm dòng đo mới ]` để học sinh tự do bổ sung các điểm mẫu thử (ví dụ: làm thêm thuyền đáy 18 cm², 20 cm²).

#### Phân vùng 3: Đồ thị phân tán tự động (Scatter Graph Canvas)
*   **Mục tiêu giáo dục:** Đáp ứng tiêu chuẩn **6TWSa.05** (Trình bày và giải thích kết quả bằng biểu đồ phân tán) [29, 89] và kỹ năng sử dụng mô hình trực quan để giải thích hiện tượng [15, 149].
*   **Các thành phần UI:**
    *   **Biểu đồ phân tán động (Interactive Scatter Plot):**
        *   Khi học sinh nhập xong một dòng số liệu ở bảng bên trái, một tọa độ tương ứng dạng **dấu chéo đỏ (x)** sẽ ngay lập tức xuất hiện trên đồ thị ở bên phải [157]. Việc hiển thị dạng dấu chéo 'x' thay vì chấm tròn đặc giúp học sinh dễ quan sát tâm điểm sai số theo đúng quy chuẩn trực quan của sách giáo khoa Cambridge [156, 157].
    *   **Đường phù hợp nhất (Line of best fit):**
        *   Một nút gạt tắt/bật `[ Hiển thị Đường phù hợp nhất ]` [158]. Khi bật, thuật toán tuyến tính hồi quy (linear regression) ở Backend (API `/api/journals/{id}/graph/`) sẽ tự động vẽ một đường thẳng màu xanh ngọc đi xuyên qua giữa vùng phân bố của các dấu chéo nhằm tối thiểu hóa khoảng cách sai số, giúp học sinh nhận diện xu hướng rõ ràng [156, 158].
    *   **Tính năng phát hiện điểm dữ liệu bất thường (Anomalous Data Highlight):**
        *   Nếu có một điểm đo bị lệch quá xa đường phù hợp nhất (ví dụ: đáy 14 cm² nhưng chỉ đựng được 1 đồng xu do thuyền bị rách tràn nước), điểm đó sẽ bị khoanh vùng màu cam nhấp nháy kèm cảnh báo: *"Điểm dữ liệu này có vẻ bất thường. Em có muốn đo lại mẫu này không?"* [53, 57].

#### Phân vùng 4: Khung phân tích xu hướng & Viết kết luận (Analysis & Conclusion Panel)
*   **Mục tiêu giáo dục:** Đáp ứng chuẩn **6TWSa.02** (Mô tả quy luật/mẫu hình trong kết quả) [29], **6TWSa.03** (Đưa ra kết luận được thông báo bởi sự hiểu biết khoa học) [29] và **6TWSa.04** (Đề xuất cải tiến thực nghiệm) [29].
*   **Các thành phần UI:**
    *   **Nút chọn Xu hướng đồ thị (Trend Selector):** Học sinh bấm chọn 1 trong 3 trạng thái xu hướng [82, 160]:
        1.  `[X] Xu hướng Dương (Positive Trend):` Khi giá trị trục X tăng thì giá trị trục Y tăng (hai đại lượng tỷ lệ thuận) [159, 160].
        2.  `[ ] Xu hướng Âm (Negative Trend):` Khi giá trị trục X tăng thì giá trị trục Y giảm (tỷ lệ nghịch) [159, 160].
        3.  `[ ] Không có xu hướng (No Trend):` Các điểm nằm rải rác không thể vẽ được đường phù hợp nhất [159, 160].
    *   **Khung viết Kết luận khoa học (Guided Text Editor):** Cung cấp các từ khóa khoa học gợi ý (Vocabulary Word Bank) ở thanh bên cạnh để học sinh kéo thả vào bài viết của mình, ví dụ: *lực đẩy nổi (upthrust)* [165], *chiếm chỗ (displaced)* [71, 72], *khối lượng (mass)* [50], *trọng lượng (weight)* [50].
    *   **Khung Đánh giá cải tiến (Evaluation):** Trường nhập liệu bắt buộc để học sinh suy ngẫm về sai số thực hành: *"Làm thế nào để cải tiến con thuyền của nhóm em mang được nhiều bi/đồng xu hơn nữa mà không bị chìm?"* [70, 80, 89] (Gợi ý dựa trên bài học: thiết kế thành thuyền cao hơn, vuốt nhọn mũi thuyền để rẽ nước tốt hơn, v.v.) [80].

---

### III. Luồng Tương tác Người dùng (User Experience Flow)

```
[Học sinh đăng nhập]
       │
       ▼
[Xem Video hướng dẫn & Cam kết quy tắc An toàn thực hành] (Cắt bùi nhùi nhôm tránh trầy xước, tránh nước đổ ra bàn học)
       │
       ▼
[Thiết lập biến số: Kéo thả Biến độc lập / Biến phụ thuộc vào ô đích]
       │
       ▼
[Tiến hành thí nghiệm thực tế & Nhập số liệu vào Bảng động]
       │
       ├─► (Hệ thống tự động chấm điểm tọa độ hiển thị lên đồ thị phân tán bên phải)
       └─► (Bật đường phù hợp nhất để xem xu hướng tăng/giảm của đồ thị)
       │
       ▼
[Chọn loại xu hướng tương ứng: Dương - Âm - Không xu hướng]
       │
       ▼
[Soạn thảo Kết luận khoa học & Đề xuất nâng cấp thiết kế thuyền]
       │
       ▼
[Bấm GỬI BÁO CÁO -> Đồng bộ về bảng điều khiển Progression Tracker của Giáo viên]
```

---

### IV. Hướng dẫn Lập trình viên Phát triển Frontend (Developer Notes)
*   **Thư viện đồ thị khuyên dùng:** Sử dụng `Chart.js` hoặc `Recharts` (React) / `ApexCharts` để vẽ đồ thị phân tán động có khả năng cập nhật tọa độ tức thì khi học sinh thay đổi giá trị trong ô `input` của bảng dữ liệu.
*   **Xử lý kéo thả (Drag and Drop):** Sử dụng `@hello-pangea/dnd` hoặc thư viện HTML5 Drag and Drop API tiêu chuẩn để đảm bảo thao tác kéo thả biến số mượt mà trên iPad và máy tính Chromebook màn hình cảm ứng của học sinh.
*   **Trạng thái Checked lưu giữ:** Đồng bộ liên tục mọi thay đổi biến số và hộp kiểm qua API `PUT /api/journals/{id}/variable` để khi người dùng tương tác tìm kiếm tài liệu hoặc chuyển trang, trạng thái lựa chọn không bao giờ bị mất đi.
