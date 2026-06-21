# Tài liệu Thiết kế Cơ sở Dữ liệu (Database Schema) - Module Nhật ký Khoa học Số
*Ứng dụng hỗ trợ giảng dạy và thực hành chương trình Khoa học Tiểu học Cambridge (Giai đoạn 1 - 6)*

Tài liệu này phác thảo chi tiết cấu trúc cơ sở dữ liệu quan hệ (PostgreSQL) cho module **Nhật ký Khoa học Số (Digital Science Journal)**. Schema được thiết kế nhằm cụ thể hóa mạch tư duy và thực hành khoa học **"Thinking and Working Scientifically" (TWS)** của chương trình Cambridge Primary Science, đồng thời tối ưu hóa khả năng tương tác của học sinh và quản lý của giáo viên.

---

## 1. Biểu đồ Quan hệ Thực thể (ERD) - Mermaid

Dưới đây là sơ đồ thực thể mối quan hệ thể hiện cấu trúc phân cấp từ người dùng, lớp học cho đến các chi tiết trong nhật ký thí nghiệm của học sinh:

```mermaid
erDiagram
    users ||--o{ classes : "giáo viên giảng dạy"
    users ||--o{ class_students : "học sinh tham gia"
    classes ||--o{ class_students : "chứa"
    
    classes ||--o{ student_journals : "giao bài / thuộc lớp"
    users ||--o{ student_journals : "học sinh sở hữu"
    enquiry_templates ||--o{ student_journals : "mẫu chuẩn bị trước"
    
    student_journals ||--o{ journal_variables : "định nghĩa biến số"
    student_journals ||--o{ journal_safety_checks : "kiểm soát rủi ro"
    student_journals ||--one journal_data_tables : "lưu số liệu đo"
    student_journals ||--one journal_graphs : "vẽ đồ thị phân tích"
    student_journals ||--one journal_evaluations : "kết luận & đánh giá"

    users {
        uuid id PK
        string full_name
        string email
        string role "teacher | student"
        int stage_level "1..6"
        timestamp created_at
    }

    classes {
        uuid id PK
        string class_name
        string class_code
        uuid teacher_id FK
        int stage "1..6"
        timestamp created_at
    }

    class_students {
        uuid class_id PK, FK
        uuid student_id PK, FK
        timestamp joined_at
    }

    enquiry_templates {
        uuid id PK
        string title "Ví dụ: Sự nổi và chìm của vật"
        string science_strand "Biology | Chemistry | Physics | Earth_Space"
        string description
        jsonb predefined_variables "Biến mẫu tham khảo"
        jsonb safety_instructions "Chỉ dẫn an toàn mẫu"
        uuid created_by FK
        timestamp created_at
    }

    student_journals {
        uuid id PK
        uuid student_id FK
        uuid class_id FK
        uuid enquiry_template_id FK "nullable"
        string title
        text scientific_question "Câu hỏi khoa học nghiên cứu"
        text hypothesis "Dự đoán khoa học của HS"
        boolean is_safety_confirmed "Xác nhận an toàn trước thực hành"
        string status "draft | submitted | graded"
        timestamp created_at
        timestamp updated_at
    }

    journal_variables {
        uuid id PK
        uuid journal_id FK
        string variable_name "Ví dụ: Khối lượng cát"
        string variable_type "independent | dependent | control"
        string unit "g | kg | N | °C | cm2 | v.v."
        text control_method " nullable - Cách giữ cố định biến kiểm soát"
    }

    journal_safety_checks {
        uuid id PK
        uuid journal_id FK
        string risk_description "Ví dụ: Bỏng tay khi chạm bóng đèn nóng"
        string mitigation_plan "Đeo găng tay hoặc đợi nguội"
        boolean student_acknowledged "Xác nhận đã hiểu"
    }

    journal_data_tables {
        uuid id PK
        uuid journal_id FK, UK
        jsonb headers "Cấu trúc cột: name, unit, role"
        jsonb rows "Dữ liệu đo, hỗ trợ lặp lại trial 1, 2, 3"
        timestamp updated_at
    }

    journal_graphs {
        uuid id PK
        uuid journal_id FK, UK
        string graph_type "scatter | line | bar | dot_plot"
        string x_axis_column "Tên cột trục hoành"
        string y_axis_column "Tên cột trục tung"
        boolean show_line_of_best_fit "Có vẽ đường phù hợp nhất không"
        string trend_analysis "positive | negative | no_trend"
        jsonb coordinates_data "Lưu trữ tọa độ x,y vẽ tay hoặc tự sinh"
        jsonb anomalous_points "Điểm dữ liệu bất thường bị khoanh đỏ"
    }

    journal_evaluations {
        uuid id PK
        uuid journal_id FK, UK
        text conclusion_text "Kết luận rút ra từ số liệu thực tế"
        boolean is_prediction_correct "Kết quả có khớp dự đoán không"
        text improvements_suggested "Đề xuất cải tiến thiết bị/phương pháp"
        text teacher_feedback "Nhận xét của giáo viên"
        numeric score "Điểm đánh giá"
        timestamp graded_at
    }
```

---

## 2. Thiết kế Lược đồ Cơ sở Dữ liệu SQL (PostgreSQL DDL)

Dưới đây là mã SQL DDL hoàn chỉnh, sẵn sàng triển khai trên hệ quản trị cơ sở dữ liệu PostgreSQL. Các trường dữ liệu được gán kiểu dữ liệu tối ưu và ràng buộc chặt chẽ nhằm đảm bảo tính toàn vẹn dữ liệu.

```sql
-- Kích hoạt extension hỗ trợ tạo UUID ngẫu nhiên
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BẢNG NGƯỜI DÙNG (USERS)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'student')),
    stage_level INT CHECK (stage_level BETWEEN 1 AND 6), -- Giai đoạn từ 1 đến 6 theo chuẩn Cambridge
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. BẢNG LỚP HỌC (CLASSES)
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_name VARCHAR(100) NOT NULL,
    class_code VARCHAR(20) UNIQUE NOT NULL, -- Mã lớp để học sinh tự tham gia
    teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    stage INT NOT NULL CHECK (stage BETWEEN 1 AND 6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. BẢNG LIÊN KẾT LỚP HỌC - HỌC SINH (CLASS_STUDENTS)
CREATE TABLE class_students (
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (class_id, student_id)
);

-- 4. BẢNG MẪU THÍ NGHIỆM CHUẨN (ENQUIRY_TEMPLATES)
-- Giáo viên chuẩn bị trước các bài thực hành mẫu theo khung chương trình (ví dụ: Đo Khối lượng & Trọng lượng)
CREATE TABLE enquiry_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    science_strand VARCHAR(50) NOT NULL CHECK (science_strand IN ('Biology', 'Chemistry', 'Physics', 'Earth_Space', 'Science_in_Context')),
    description TEXT,
    predefined_variables JSONB, -- Mẫu danh sách các biến số gợi ý
    safety_instructions JSONB, -- Các hướng dẫn an toàn chuẩn cho bài thí nghiệm này
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. BẢNG NHẬT KÝ HỌC SINH (STUDENT_JOURNALS)
CREATE TABLE student_journals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    enquiry_template_id UUID REFERENCES enquiry_templates(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    scientific_question TEXT NOT NULL, -- "Câu hỏi khoa học có thể điều tra" (Ví dụ: 3TWSp.01, 4TWSp.01)
    hypothesis TEXT NOT NULL, -- "Dự đoán khoa học" (Ví dụ: 5TWSp.03, 6TWSp.03)
    is_safety_confirmed BOOLEAN DEFAULT FALSE NOT NULL, -- HS phải tích chọn cam kết an toàn mới được bắt đầu
    status VARCHAR(20) DEFAULT 'draft' NOT NULL CHECK (status IN ('draft', 'submitted', 'graded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. BẢNG ĐỊNH NGHĨA BIẾN SỐ (JOURNAL_VARIABLES)
-- Phục vụ kỹ năng lập kế hoạch Fair Test (Xác định độc lập/phụ thuộc/kiểm soát) (Ví dụ: 5TWSp.04, 6TWSp.04)
CREATE TABLE journal_variables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES student_journals(id) ON DELETE CASCADE,
    variable_name VARCHAR(150) NOT NULL,
    variable_type VARCHAR(20) NOT NULL CHECK (variable_type IN ('independent', 'dependent', 'control')),
    unit VARCHAR(50), -- Đơn vị đo chuẩn hóa: g, kg, N, °C, cm2, giây, ml, v.v. (Ví dụ: 3TWSc.03, 5TWSc.05)
    control_method TEXT, -- Cách thức học sinh kiểm soát biến này (nếu là biến kiểm soát)
    CONSTRAINT unique_variable_per_journal UNIQUE (journal_id, variable_name)
);

-- 7. BẢNG ĐÁNH GIÁ RỦI RO & AN TOÀN THỰC HÀNH (JOURNAL_SAFETY_CHECKS)
-- Thực hành kỹ năng xác định rủi ro và giảm thiểu nguy hiểm (Ví dụ: 3TWSp.04, 5TWSp.05, 6TWSp.05)
CREATE TABLE journal_safety_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES student_journals(id) ON DELETE CASCADE,
    risk_description VARCHAR(255) NOT NULL, -- "Rủi ro nguy hiểm là gì?" (Ví dụ: bỏng tay)
    mitigation_plan VARCHAR(255) NOT NULL, -- "Biện pháp phòng ngừa" (Ví dụ: dùng kẹp nhựa, đeo găng)
    student_acknowledged BOOLEAN DEFAULT FALSE NOT NULL
);

-- 8. BẢNG SỐ LIỆU ĐO LƯỜNG ĐỘNG (JOURNAL_DATA_TABLES)
-- Sử dụng định dạng JSONB để lưu cấu trúc bảng linh hoạt do mỗi thí nghiệm có các tiêu chí đo đạc hoàn toàn khác nhau.
CREATE TABLE journal_data_tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL UNIQUE REFERENCES student_journals(id) ON DELETE CASCADE,
    headers JSONB NOT NULL, -- Chứa cấu trúc cột: [{ "key": "trial_1", "label": "Lần đo 1", "unit": "N" }]
    rows JSONB NOT NULL, -- Chứa các hàng số liệu: [{ "independent_value": 10, "trial_1": 1.1, "trial_2": 1.0, "average": 1.05 }]
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. BẢNG ĐỒ THỊ BIỂU DIỄN & PHÂN TÍCH (JOURNAL_GRAPHS)
-- Phục vụ việc vẽ biểu đồ cột, biểu đồ đường hoặc biểu đồ phân tán (Ví dụ: 5TWSa.05, 6TWSa.05)
CREATE TABLE journal_graphs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL UNIQUE REFERENCES student_journals(id) ON DELETE CASCADE,
    graph_type VARCHAR(20) NOT NULL CHECK (graph_type IN ('scatter', 'line', 'bar', 'dot_plot')),
    x_axis_column VARCHAR(100) NOT NULL,
    y_axis_column VARCHAR(100) NOT NULL,
    show_line_of_best_fit BOOLEAN DEFAULT FALSE NOT NULL, -- Thêm đường phù hợp nhất cho biểu đồ phân tán
    trend_analysis VARCHAR(20) CHECK (trend_analysis IN ('positive', 'negative', 'no_trend')), -- Phân tích xu hướng dương/âm/không xu hướng
    coordinates_data JSONB NOT NULL, -- Tọa độ các điểm vẽ đồ thị [{ "x": 10, "y": 1.05, "label": "Mẫu A" }]
    anomalous_points JSONB, -- Điểm bất thường cần khoanh đỏ để thảo luận cải tiến (Ví dụ: 5TWSa.02, 6TWSa.02)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. BẢNG KẾT LUẬN & ĐÁNH GIÁ (JOURNAL_EVALUATIONS)
-- Học sinh đưa ra kết luận khoa học và đề xuất cải tiến; Giáo viên nhận xét, chấm điểm năng lực (Ví dụ: 5TWSa.03, 5TWSa.04)
CREATE TABLE journal_evaluations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL UNIQUE REFERENCES student_journals(id) ON DELETE CASCADE,
    conclusion_text TEXT NOT NULL, -- Kết luận rút ra dựa trên bằng chứng khoa học
    is_prediction_correct BOOLEAN NOT NULL, -- Xác nhận dự đoán ban đầu có khớp dữ liệu thực tế hay không
    improvements_suggested TEXT, -- Đề xuất sửa đổi thiết bị hoặc cách tiến hành để tăng độ tin cậy lần sau
    teacher_feedback TEXT, -- Nhận xét năng lực thực hành khoa học của GV
    score NUMERIC(5,2) CHECK (score BETWEEN 0 AND 10), -- Điểm thực hành khoa học
    graded_at TIMESTAMP WITH TIME ZONE,
    graded_by UUID REFERENCES users(id) ON DELETE SET NULL
);

-- TẠO CÁC CHỈ MỤC (INDEX) TỐI ƯU HÓA TỐC ĐỘ TRUY VẤN
CREATE INDEX idx_student_journals_student ON student_journals(student_id);
CREATE INDEX idx_student_journals_class ON student_journals(class_id);
CREATE INDEX idx_journal_variables_journal ON journal_variables(journal_id);
CREATE INDEX idx_journal_safety_checks_journal ON journal_safety_checks(journal_id);
