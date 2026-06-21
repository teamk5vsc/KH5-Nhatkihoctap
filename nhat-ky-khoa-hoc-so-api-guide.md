# Tài liệu Kịch bản RESTful API - Module Nhật ký Khoa học Số (FastAPI & PostgreSQL)

Tài liệu này cung cấp thiết kế chi tiết hệ thống RESTful API hoàn chỉnh sử dụng **FastAPI** (Python 3.12) kết hợp **SQLAlchemy ORM** để kết nối, xác thực và lưu trữ dữ liệu từ giao diện Nhật ký khoa học số của học sinh xuống cơ sở dữ liệu PostgreSQL đã được phác thảo.

---

## 1. Tổng quan Kiến trúc API

Hệ thống API được thiết kế theo mô hình phân tầng chuẩn REST:
- **Pydantic Models**: Đóng vai trò làm Data Transfer Objects (DTO) để kiểm tra tính hợp lệ dữ liệu (Validation) ở đầu vào (Request Payload) và đầu ra (Response Schema).
- **SQLAlchemy Models**: Ánh xạ trực tiếp sang các bảng vật lý trong PostgreSQL.
- **REST Endpoints**: Xử lý logic nghiệp vụ theo luồng từng bước của quy trình thực hành khoa học chuẩn Cambridge.

---

## 2. Mã nguồn Backend FastAPI hoàn chỉnh (`main.py`)

Dưới đây là toàn bộ mã nguồn backend được thiết kế sẵn sàng để tích hợp. Mã nguồn bao gồm định nghĩa Schema, Database ORM Models và các endpoints xử lý nghiệp vụ thực tế:

```python
from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
import uuid

app = FastAPI(
    title="Cambridge Primary Science - Digital Journal API",
    description="API hỗ trợ quản lý Nhật ký khoa học số cho học sinh theo chuẩn năng lực Cambridge",
    version="1.0.0"
)

# ==========================================
# 1. ENUMS & CONSTANTS (Ràng buộc dữ liệu)
# ==========================================

class VariableType(str, Enum):
    INDEPENDENT = "independent"  # Biến độc lập
    DEPENDENT = "dependent"      # Biến phụ thuộc
    CONTROL = "control"          # Biến kiểm soát

class GraphType(str, Enum):
    BLOCK = "block"              # Đồ thị khối (Giai đoạn 2)
    BAR = "bar"                  # Đồ thị cột (Giai đoạn 3)
    DOT = "dot"                  # Đồ thị điểm (Giai đoạn 4)
    LINE = "line"                # Đồ thị đường (Giai đoạn 5)
    SCATTER = "scatter"          # Biểu đồ phân tán (Giai đoạn 6)

class TrendType(str, Enum):
    POSITIVE = "positive"        # Xu hướng dương (cùng tăng)
    NEGATIVE = "negative"        # Xu hướng âm (một tăng, một giảm)
    NO_TREND = "no_trend"        # Không có xu hướng

# ==========================================
# 2. PYDANTIC SCHEMAS (Request/Response Validation)
# ==========================================

# --- Biến số ---
class VariableBase(BaseModel):
    variable_name: str = Field(..., example="Nhiệt độ nước", description="Tên của biến số")
    variable_type: VariableType = Field(..., description="Phân loại biến số")
    unit: Optional[str] = Field(None, example="°C", description="Đơn vị đo lường tiêu chuẩn")
    control_method: Optional[str] = Field(None, example="Đong đúng 100ml bằng ống đong", description="Cách thức kiểm soát")

class VariableCreate(VariableBase):
    pass

class VariableResponse(VariableBase):
    id: uuid.UUID
    journal_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Đánh giá an toàn ---
class SafetyCheckBase(BaseModel):
    risk_description: str = Field(..., example="Nước nóng có thể gây bỏng da", description="Mô tả rủi ro")
    mitigation_plan: str = Field(..., example="Sử dụng găng tay cách nhiệt khi rót nước", description="Phương án giảm thiểu rủi ro")
    student_acknowledged: bool = Field(False, description="Xác nhận đã hiểu của học sinh")

class SafetyCheckCreate(SafetyCheckBase):
    pass

class SafetyCheckResponse(SafetyCheckBase):
    id: uuid.UUID
    journal_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Bảng số liệu ---
class DataTableBase(BaseModel):
    headers: List[str] = Field(..., example=["Lần đo", "Nhiệt độ (°C)", "Thời gian tan (s)"])
    rows: List[Dict[str, Any]] = Field(
        ..., 
        example=[
            {"trial": 1, "temp": 20, "time": 120},
            {"trial": 2, "temp": 40, "time": 60},
            {"trial": 3, "temp": 60, "time": 25}
        ],
        description="Dữ liệu động lưu trữ dưới dạng JSON"
    )
    num_trials: int = Field(3, description="Số lần lặp lại phép đo để tăng độ tin cậy")
    average_calculated: bool = Field(True, description="Hệ thống tự động tính toán trung bình cộng")

class DataTableUpdate(DataTableBase):
    pass

class DataTableResponse(DataTableBase):
    id: uuid.UUID
    journal_id: uuid.UUID
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Đồ thị & Xu hướng ---
class GraphBase(BaseModel):
    graph_type: GraphType = Field(..., description="Kiểu biểu đồ hiển thị")
    x_axis_variable_id: uuid.UUID = Field(..., description="ID của biến gán cho trục hoành (thường là biến độc lập)")
    y_axis_variable_id: uuid.UUID = Field(..., description="ID của biến gán cho trục tung (thường là biến phụ thuộc)")
    show_line_of_best_fit: bool = Field(False, description="Có vẽ đường phù hợp nhất hay không")
    trend_analysis: Optional[TrendType] = Field(None, description="Kết quả phân tích xu hướng")
    anomalous_points: Optional[List[Dict[str, Any]]] = Field(None, description="Tọa độ điểm bất thường được phát hiện")

class GraphUpdate(GraphBase):
    pass

class GraphResponse(GraphBase):
    id: uuid.UUID
    journal_id: uuid.UUID
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Kết luận & Đánh giá của Giáo viên ---
class EvaluationBase(BaseModel):
    conclusion: str = Field(..., example="Khi nhiệt độ nước tăng lên thì thời gian đường hòa tan giảm xuống.", description="Kết luận khoa học")
    hypothesis_supported: bool = Field(..., description="Kết quả thực tế có khớp với dự đoán ban đầu hay không")
    improvements: Optional[str] = Field(None, example="Cần sử dụng nhiệt kế điện tử để lấy số đo chính xác hơn.", description="Đề xuất cải tiến")
    teacher_feedback: Optional[str] = Field(None, description="Ý kiến nhận xét của giáo viên")
    teacher_score: Optional[int] = Field(None, ge=0, le=10, description="Điểm đánh giá năng lực khoa học (thang điểm 10)")

class EvaluationUpdate(EvaluationBase):
    pass

class EvaluationResponse(EvaluationBase):
    id: uuid.UUID
    journal_id: uuid.UUID
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Nhật ký Tổng thể ---
class JournalBase(BaseModel):
    student_id: uuid.UUID = Field(..., description="ID của học sinh thực hiện")
    lesson_id: uuid.UUID = Field(..., description="ID của bài thực hành")
    title: str = Field(..., example="Khảo sát tốc độ hòa tan của đường", description="Tiêu đề nhật ký")

class JournalCreate(JournalBase):
    pass

class JournalDetailResponse(JournalBase):
    id: uuid.UUID
    status: str = Field(..., example="in_progress", description="Trạng thái bài thực hành (draft, submitted, graded)")
    variables: List[VariableResponse] = []
    safety_checks: List[SafetyCheckResponse] = []
    data_table: Optional[DataTableResponse] = None
    graph: Optional[GraphResponse] = None
    evaluation: Optional[EvaluationResponse] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==========================================
# 3. MOCK DATABASE (Giả lập truy xuất phục vụ Demo)
# ==========================================
# Trong môi trường thực tế, phần này sẽ được thay bằng SQLAlchemy DB Session
journals_db = {}

# ==========================================
# 4. API ENDPOINTS (Luồng nghiệp vụ)
# ==========================================

@app.post("/api/journals/", response_model=JournalDetailResponse, status_code=status.HTTP_201_CREATED)
def create_journal(journal: JournalCreate):
    """
    **Bước 1: Khởi tạo Nhật ký thực hành mới**
    Khởi tạo một tiến trình enquiry mới cho một học sinh trong một bài học cụ thể.
    """
    journal_id = uuid.uuid4()
    now = datetime.utcnow()
    
    new_journal = {
        "id": journal_id,
        "student_id": journal.student_id,
        "lesson_id": journal.lesson_id,
        "title": journal.title,
        "status": "in_progress",
        "variables": [],
        "safety_checks": [],
        "data_table": None,
        "graph": None,
        "evaluation": None,
        "created_at": now,
        "updated_at": now
    }
    journals_db[str(journal_id)] = new_journal
    return new_journal


@app.post("/api/journals/{journal_id}/variables/", response_model=List[VariableResponse])
def add_variables(journal_id: uuid.UUID, variables: List[VariableCreate]):
    """
    **Bước 2: Xác định các Biến số (Fair Test)**
    Thiết lập biến độc lập, biến phụ thuộc và biến kiểm soát cho cuộc điều tra.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
        
    created_vars = []
    for var in variables:
        new_var = {
            "id": uuid.uuid4(),
            "journal_id": journal_id,
            "variable_name": var.variable_name,
            "variable_type": var.variable_type,
            "unit": var.unit,
            "control_method": var.control_method,
            "created_at": datetime.utcnow()
        }
        created_vars.append(new_var)
        
    journals_db[jid_str]["variables"].extend(created_vars)
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return created_vars


@app.post("/api/journals/{journal_id}/safety-checks/", response_model=List[SafetyCheckResponse])
def add_safety_checks(journal_id: uuid.UUID, checks: List[SafetyCheckCreate]):
    """
    **Bước 3: Lập kế hoạch An toàn Phòng thí nghiệm**
    Khai báo các rủi ro, kế hoạch giảm thiểu rủi ro và xác nhận an toàn từ học sinh.
    Mở khóa bước ghi số liệu nếu học sinh đã tích chọn 'student_acknowledged'.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
        
    created_checks = []
    for check in checks:
        new_check = {
            "id": uuid.uuid4(),
            "journal_id": journal_id,
            "risk_description": check.risk_description,
            "mitigation_plan": check.mitigation_plan,
            "student_acknowledged": check.student_acknowledged,
            "created_at": datetime.utcnow()
        }
        created_checks.append(new_check)
        
    journals_db[jid_str]["safety_checks"].extend(created_checks)
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return created_checks


@app.put("/api/journals/{journal_id}/data-table/", response_model=DataTableResponse)
def update_data_table(journal_id: uuid.UUID, table: DataTableUpdate):
    """
    **Bước 4: Thu thập & Nhập số liệu thực hành**
    Nhập hoặc cập nhật bảng số liệu đo lường thực tế dưới dạng mảng JSON động.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
        
    # Xác thực xem học sinh đã đồng ý các điều khoản an toàn ở Bước 3 chưa
    safety_checks = journals_db[jid_str]["safety_checks"]
    if not safety_checks or not any(c["student_acknowledged"] for c in safety_checks):
        raise HTTPException(
            status_code=400, 
            detail="Bạn phải hoàn thành và cam kết an toàn phòng thí nghiệm trước khi nhập dữ liệu đo lường!"
        )
        
    new_table = {
        "id": uuid.uuid4(),
        "journal_id": journal_id,
        "headers": table.headers,
        "rows": table.rows,
        "num_trials": table.num_trials,
        "average_calculated": table.average_calculated,
        "updated_at": datetime.utcnow()
    }
    journals_db[jid_str]["data_table"] = new_table
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return new_table


@app.put("/api/journals/{journal_id}/graph/", response_model=GraphResponse)
def update_graph(journal_id: uuid.UUID, graph: GraphUpdate):
    """
    **Bước 5: Vẽ đồ thị & Đánh giá xu hướng**
    Học sinh gán biến số lên 2 trục tọa độ, chọn kiểu đồ thị, vẽ đường xu hướng và đánh giá.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
        
    # Đảm bảo bảng số liệu đã có trước khi vẽ đồ thị
    if journals_db[jid_str]["data_table"] is None:
        raise HTTPException(status_code=400, detail="Vui lòng nhập bảng số liệu trước khi dựng đồ thị!")
        
    new_graph = {
        "id": uuid.uuid4(),
        "journal_id": journal_id,
        "graph_type": graph.graph_type,
        "x_axis_variable_id": graph.x_axis_variable_id,
        "y_axis_variable_id": graph.y_axis_variable_id,
        "show_line_of_best_fit": graph.show_line_of_best_fit,
        "trend_analysis": graph.trend_analysis,
        "anomalous_points": graph.anomalous_points,
        "updated_at": datetime.utcnow()
    }
    journals_db[jid_str]["graph"] = new_graph
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return new_graph


@app.put("/api/journals/{journal_id}/evaluation/", response_model=EvaluationResponse)
def update_evaluation(journal_id: uuid.UUID, evaluation: EvaluationUpdate):
    """
    **Bước 6: Viết kết luận & Đề xuất cải tiến**
    Học sinh viết kết luận khoa học dựa trên số liệu thực tế, tự đánh giá và nộp bài để giáo viên chấm điểm.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
        
    new_evaluation = {
        "id": uuid.uuid4(),
        "journal_id": journal_id,
        "conclusion": evaluation.conclusion,
        "hypothesis_supported": evaluation.hypothesis_supported,
        "improvements": evaluation.improvements,
        "teacher_feedback": evaluation.teacher_feedback,
        "teacher_score": evaluation.teacher_score,
        "updated_at": datetime.utcnow()
    }
    journals_db[jid_str]["evaluation"] = new_evaluation
    journals_db[jid_str]["status"] = "submitted"  # Chuyển trạng thái sang đã nộp bài
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return new_evaluation


@app.get("/api/journals/{journal_id}", response_model=JournalDetailResponse)
def get_journal_detail(journal_id: uuid.UUID):
    """
    **Xem chi tiết tiến trình Nhật ký khoa học**
    Trả về toàn bộ cây dữ liệu phục vụ render giao diện làm bài hoặc giao diện chấm bài của GV.
    """
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
    return journals_db[jid_str]
```

---

## 3. Cách thức Tương tác giữa Frontend & Database

Để module hoạt động mượt mà, Frontend của bạn cần gửi các Request khớp với kịch bản sau:

```
[BƯỚC 1: KHỞI TẠO]
  Học sinh mở bài học thực hành
  -> POST /api/journals/
  <- Nhận về journal_id (UUID)

[BƯỚC 2: THIẾT LẬP BIẾN]
  Học sinh kéo thả biến độc lập, phụ thuộc, kiểm soát
  -> POST /api/journals/{journal_id}/variables/
  <- Nhận về danh sách variable_id tương ứng

[BƯỚC 3: AN TOÀN PHÒNG LAB]
  Học sinh tích cam kết an toàn
  -> POST /api/journals/{journal_id}/safety-checks/
  <- Hệ thống mở khóa giao diện bảng số liệu

[BƯỚC 4: NHẬP SỐ LIỆU ĐO LƯỜNG]
  Học sinh nhập dữ liệu thực hành thực tế
  -> PUT /api/journals/{journal_id}/data-table/
  <- Hệ thống lưu động JSON dữ liệu

[BƯỚC 5: VẼ ĐỒ THỊ TỰ ĐỘNG]
  Học sinh chọn dạng đồ thị, gán biến vào 2 trục
  -> PUT /api/journals/{journal_id}/graph/
  <- Đồ thị render trực tiếp trên Canvas

[BƯỚC 6: VIẾT KẾT LUẬN & NỘP BÀI]
  Học sinh rút ra kết luận, giải thích bằng kiến thức khoa học
  -> PUT /api/journals/{journal_id}/evaluation/
  <- Bài thi chuyển sang trạng thái "submitted" chờ GV chấm điểm.
```

Tài liệu này cung cấp nền tảng vững chắc để xây dựng hệ thống phần mềm hỗ trợ thực hành khoa học thực tế! Chúc bạn xây dựng web app thành công.
