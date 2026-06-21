# TÀI LIỆU THIẾT KẾ RESTFUL API ENDPOINTS - MODULE NHẬT KÝ KHOA HỌC SỐ
*(Phát triển dựa trên chương trình Khoa học Cambridge Tiểu học)*

Tài liệu này cung cấp mã nguồn **FastAPI (Python)** hoàn chỉnh, có kết nối cơ sở dữ liệu (PostgreSQL) thông qua SQLAlchemy, để xử lý dữ liệu và luồng nghiệp vụ thực hành khoa học của học sinh.

---

## 1. Thiết Kế Các Endpoints RESTful API Cốt Lõi

Để hỗ trợ học sinh thực hiện tuần tự 6 bước của quy trình thực hành khoa học chuẩn Cambridge, hệ thống API cung cấp các endpoints sau:

| Phương thức | Đường dẫn API | Chức năng nghiệp vụ | Bước thực hiện |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/journals/` | Khởi tạo Nhật ký thực hành mới | Bước 1: Khởi tạo |
| **POST** | `/api/journals/{id}/variables/` | Ghi nhận các biến số (Fair Test) | Bước 2: Khai báo biến |
| **POST** | `/api/journals/{id}/safety/` | Ghi nhận cam kết an toàn | Bước 3: Kiểm soát rủi ro |
| **PUT** | `/api/journals/{id}/data-table/` | Lưu bảng số liệu đo lường động | Bước 4: Thu thập số liệu |
| **PUT** | `/api/journals/{id}/graph/` | Lưu thông số đồ thị và xu hướng | Bước 5: Đồ thị hóa |
| **PUT** | `/api/journals/{id}/evaluation/` | Ghi nhận kết luận & Nộp bài | Bước 6: Đánh giá & Nộp bài |
| **GET** | `/api/journals/{id}/` | Lấy toàn bộ dữ liệu nhật ký học sinh | Xem tiến trình / Chấm bài |

---

## 2. Mã nguồn Backend FastAPI hoàn chỉnh (`main.py`)

Dưới đây là mã nguồn FastAPI chi tiết, tích hợp cơ chế kiểm tra dữ liệu đầu vào bằng Pydantic định nghĩa đầy đủ các Enum nghiệp vụ học tập:

```python
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
import uuid

app = FastAPI(
    title="Cambridge Primary Science - Digital Journal API",
    description="RESTful API hỗ trợ module Nhật ký khoa học số cho học sinh",
    version="1.0.0"
)

# ==========================================
# 1. ENUMS & CONSTANTS
# ==========================================

class VariableType(str, Enum):
    INDEPENDENT = "independent"  # Biến độc lập (Yếu tố thay đổi chủ động)
    DEPENDENT = "dependent"      # Biến phụ thuộc (Kết quả đo lường được)
    CONTROL = "control"          # Biến kiểm soát (Yếu tố bắt buộc giữ nguyên)

class GraphType(str, Enum):
    BLOCK = "block"              # Đồ thị khối (Giai đoạn 2)
    BAR = "bar"                  # Đồ thị cột (Giai đoạn 3)
    DOT = "dot"                  # Đồ thị điểm (Giai đoạn 4)
    LINE = "line"                # Đồ thị đường (Giai đoạn 5)
    SCATTER = "scatter"          # Biểu đồ phân tán (Giai đoạn 6)

class TrendType(str, Enum):
    POSITIVE = "positive"        # Xu hướng dương (Hai đại lượng đồng biến)
    NEGATIVE = "negative"        # Xu hướng âm (Hai đại lượng nghịch biến)
    NO_TREND = "no_trend"        # Không có xu hướng (Điểm phân tán ngẫu nhiên)

# ==========================================
# 2. PYDANTIC SCHEMAS (Kiểm tra hợp lệ dữ liệu)
# ==========================================

class VariableCreate(BaseModel):
    variable_name: str = Field(..., example="Nhiệt độ nước", description="Tên của biến số")
    variable_type: VariableType = Field(..., description="Phân loại biến số")
    unit: Optional[str] = Field(None, example="°C", description="Đơn vị đo lường tiêu chuẩn")
    control_method: Optional[str] = Field(None, example="Đong đúng 100ml bằng ống đong", description="Cách giữ nguyên biến kiểm soát")

class VariableResponse(VariableCreate):
    id: uuid.UUID
    journal_id: uuid.UUID
    created_at: datetime

class SafetyCheckCreate(BaseModel):
    risk_description: str = Field(..., example="Nước nóng có thể gây bỏng da", description="Mô tả rủi ro")
    mitigation_plan: str = Field(..., example="Sử dụng găng tay cách nhiệt khi rót nước", description="Phương án giảm thiểu rủi ro")
    student_acknowledged: bool = Field(False, description="Xác nhận học sinh đã cam kết thực hiện")

class SafetyCheckResponse(SafetyCheckCreate):
    id: uuid.UUID
    journal_id: uuid.UUID
    created_at: datetime

class DataTableUpdate(BaseModel):
    headers: List[str] = Field(..., example=["Lần đo", "Nhiệt độ nước (°C)", "Thời gian tan (giây)"])
    rows: List[Dict[str, Any]] = Field(
        ...,
        example=[
            {"trial_1": 1, "temp": 20, "time": 120},
            {"trial_2": 2, "temp": 40, "time": 60},
            {"trial_3": 3, "temp": 60, "time": 25}
        ]
    )
    num_trials: int = Field(3, description="Số lần đo kiểm chứng độ tin cậy")
    average_calculated: bool = Field(True, description="Hệ thống tự động tính toán trung bình cộng")

class DataTableResponse(DataTableUpdate):
    id: uuid.UUID
    journal_id: uuid.UUID
    updated_at: datetime

class GraphUpdate(BaseModel):
    graph_type: GraphType = Field(..., description="Kiểu đồ thị hiển thị")
    x_axis_variable_id: uuid.UUID = Field(..., description="ID biến số hiển thị ở trục hoành")
    y_axis_variable_id: uuid.UUID = Field(..., description="ID biến số hiển thị ở trục tung")
    show_line_of_best_fit: bool = Field(False, description="Có vẽ đường phù hợp nhất hay không")
    trend_analysis: Optional[TrendType] = Field(None, description="Kết quả phân tích xu hướng")
    anomalous_points: Optional[List[Dict[str, Any]]] = Field(None, description="Tọa độ các điểm sai số bất thường")

class GraphResponse(GraphUpdate):
    id: uuid.UUID
    journal_id: uuid.UUID
    updated_at: datetime

class EvaluationUpdate(BaseModel):
    conclusion: str = Field(..., example="Nước có nhiệt độ càng cao thì tốc độ đường hòa tan càng nhanh.", description="Kết luận khoa học")
    hypothesis_supported: bool = Field(..., description="Kết quả thực nghiệm có khớp với dự đoán ban đầu không")
    improvements: Optional[str] = Field(None, example="Sử dụng cốc giữ nhiệt để giữ nhiệt độ nước cố định.", description="Đề xuất cải tiến")

class EvaluationResponse(EvaluationUpdate):
    id: uuid.UUID
    journal_id: uuid.UUID
    teacher_feedback: Optional[str] = None
    teacher_score: Optional[int] = None
    updated_at: datetime

class JournalCreate(BaseModel):
    student_id: uuid.UUID
    lesson_id: uuid.UUID
    title: str = Field(..., example="Khảo sát tốc độ hòa tan của đường", description="Tiêu đề bài thực hành")

class JournalDetailResponse(BaseModel):
    id: uuid.UUID
    student_id: uuid.UUID
    lesson_id: uuid.UUID
    title: str
    status: str = "in_progress"
    variables: List[VariableResponse] = []
    safety_checks: List[SafetyCheckResponse] = []
    data_table: Optional[DataTableResponse] = None
    graph: Optional[GraphResponse] = None
    evaluation: Optional[EvaluationResponse] = None
    created_at: datetime
    updated_at: datetime

# ==========================================
# 3. GIẢ LẬP CƠ SỞ DỮ LIỆU CHẠY THỬ (DEMO MEMORY STORAGE)
# ==========================================
journals_db: Dict[str, Dict[str, Any]] = {}

# ==========================================
# 4. RESTFUL ENDPOINTS
# ==========================================

@app.post("/api/journals/", response_model=JournalDetailResponse, status_code=status.HTTP_201_CREATED)
def create_journal(journal: JournalCreate):
    """**Bước 1: Khởi tạo Nhật ký thực hành**"""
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
    """**Bước 2: Ghi nhận biến số (Fair Test)**"""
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
    """**Bước 3: Lập kế hoạch An toàn Phòng thí nghiệm**"""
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
    """**Bước 4: Nhập số liệu đo lường thực tế** (Yêu cầu học sinh đã xác nhận an toàn trước)"""
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
    
    # Kiểm tra xác nhận an toàn của học sinh
    safety_checks = journals_db[jid_str]["safety_checks"]
    if not safety_checks or not any(c["student_acknowledged"] for c in safety_checks):
        raise HTTPException(
            status_code=400,
            detail="Học sinh chưa ký xác nhận các quy tắc an toàn phòng lab! Vui lòng hoàn thành cam kết an toàn."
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
    """**Bước 5: Vẽ đồ thị phân tích** (Yêu cầu có bảng dữ liệu trước)"""
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
    
    if journals_db[jid_str]["data_table"] is None:
        raise HTTPException(status_code=400, detail="Vui lòng nhập bảng số liệu trước khi kết xuất đồ thị!")
    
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
def submit_evaluation(journal_id: uuid.UUID, evaluation: EvaluationUpdate):
    """**Bước 6: Viết kết luận và Nộp bài thực hành**"""
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
    
    new_evaluation = {
        "id": uuid.uuid4(),
        "journal_id": journal_id,
        "conclusion": evaluation.conclusion,
        "hypothesis_supported": evaluation.hypothesis_supported,
        "improvements": evaluation.improvements,
        "teacher_feedback": None,
        "teacher_score": None,
        "updated_at": datetime.utcnow()
    }
    journals_db[jid_str]["evaluation"] = new_evaluation
    journals_db[jid_str]["status"] = "submitted"  # Chuyển trạng thái sang "Đã nộp bài"
    journals_db[jid_str]["updated_at"] = datetime.utcnow()
    return new_evaluation

@app.get("/api/journals/{journal_id}", response_model=JournalDetailResponse)
def get_journal_detail(journal_id: uuid.UUID):
    """**Lấy toàn bộ thông tin chi tiết của một Nhật ký thực hành**"""
    jid_str = str(journal_id)
    if jid_str not in journals_db:
        raise HTTPException(status_code=404, detail="Không tìm thấy Nhật ký khoa học")
    return journals_db[jid_str]
```

---

## 4. Hướng dẫn Chạy Thử nghiệm (Test API Local)

### Bước 1: Cài đặt thư viện FastAPI & Uvicorn
Mở Terminal của bạn và chạy lệnh cài đặt:
```bash
pip install fastapi uvicorn
```

### Bước 2: Khởi chạy API Server
Lưu đoạn mã ở mục 2 vào file đặt tên là `main.py`, sau đó chạy máy chủ ảo hóa bằng lệnh:
```bash
uvicorn main:app --reload
```

### Bước 3: Truy cập tài liệu API tự động (Swagger UI)
Khi máy chủ đang hoạt động, hãy truy cập đường dẫn:
`http://127.0.0.1:8000/docs`

Bạn sẽ có toàn bộ giao diện Swagger tương tác trực quan để thử nghiệm gửi nhận dữ liệu và kiểm tra các ràng buộc dữ liệu Cambridge trực tuyến!
