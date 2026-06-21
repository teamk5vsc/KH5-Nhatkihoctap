import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Google Gen AI client
const ai = new GoogleGenAI();

// Custom CORS middleware to avoid external dependencies
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Database persistence path
const DB_FILE = path.join(__dirname, 'journals_db.json');

// Interface mapping frontend state
interface VariableItem {
  id: string;
  name: string;
  type: 'independent' | 'dependent' | 'control';
  unit?: string;
  controlMethod?: string;
  checked?: boolean;
}

interface SafetyCheckItem {
  id: string;
  riskDescription: string;
  mitigationPlan: string;
  acknowledged: boolean;
}

interface DataTableRow {
  id: string;
  baseArea: number;
  trial1: number | '';
  trial2: number | '';
  average: number | null;
  status: 'floating' | 'sunk' | null;
}

interface JournalState {
  id: string;
  title: string;
  scientificQuestion: string;
  hypothesis: string;
  variables: VariableItem[];
  safetyChecks: SafetyCheckItem[];
  dataTable: DataTableRow[];
  showLineOfBestFit: boolean;
  selectedTrend: 'positive' | 'negative' | 'no_trend' | null;
  conclusionText: string;
  isPredictionCorrect: boolean | null;
  improvementsSuggested: string;
  submitted: boolean;
  score: number | null;
  teacherFeedback: string | null;
  isSafetyUnlocked: boolean;
}

// Default presets to seed if journal does not exist
const DEFAULT_JOURNAL: JournalState = {
  id: 'journal-6',
  title: 'Khảo sát ảnh hưởng của diện tích đáy thuyền nhôm đến sức chịu tải',
  scientificQuestion: 'Diện tích đáy thuyền nhôm ảnh hưởng thế nào đến số lượng đồng xu mang được trước khi chìm?',
  hypothesis: 'Dự đoán: Nếu diện tích đáy con thuyền nhôm càng lớn thì số lượng đồng xu mà nó có thể mang được trước khi chìm sẽ càng nhiều, vì thể tích thuyền lớn hơn làm tăng lực đẩy nổi.',
  variables: [
    {
      id: 'var-1',
      name: 'Diện tích đáy con thuyền nhôm (cm²)',
      type: 'independent',
      unit: 'cm²',
      checked: true,
    },
    {
      id: 'var-2',
      name: 'Số lượng đồng xu mang được trước khi chìm (chiếc)',
      type: 'dependent',
      unit: 'chiếc',
      checked: true,
    },
    {
      id: 'var-3',
      name: 'Khối lượng của từng đồng xu',
      type: 'control',
      controlMethod: 'Sử dụng các đồng xu 1000đ cùng kích thước và chất liệu đồng nhất.',
      checked: false,
    },
    {
      id: 'var-4',
      name: 'Thể tích nước trong chậu',
      type: 'control',
      controlMethod: 'Đong đúng 5 lít nước vào chậu nhựa tròn, giữ mực nước không đổi.',
      checked: false,
    },
    {
      id: 'var-5',
      name: 'Loại giấy nhôm chế tạo thuyền',
      type: 'control',
      controlMethod: 'Cắt cùng một cuộn giấy nhôm mỏng thực phẩm có độ dày tiêu chuẩn.',
      checked: false,
    }
  ],
  safetyChecks: [
    {
      id: 'safe-1',
      riskDescription: 'Mép giấy nhôm mỏng sau khi cắt bằng kéo rất sắc bén, dễ gây xước hoặc đứt tay học sinh.',
      mitigationPlan: 'Dùng găng tay bảo hộ cao su mỏng hoặc bọc viền mép gấp cẩn thận. Cầm nhẹ nhàng.',
      acknowledged: false,
    },
    {
      id: 'safe-2',
      riskDescription: 'Nước chậu thí nghiệm có thể tràn đổ ra bàn gỗ tủ điện gây trơn trượt hoặc rò điện.',
      mitigationPlan: 'Đặt khay nhựa chống tràn phía dưới chậu nước. Lau sạch ngay nước rớt bằng khăn lau cotton.',
      acknowledged: false,
    },
    {
      id: 'safe-3',
      riskDescription: 'Đồng xu rơi bắn mạnh làm vòm nước bắn vào mắt học sinh kế bên.',
      mitigationPlan: 'Đặt nhẹ từng đồng xu vào tâm thuyền nhôm từ khoảng cách thấp (dưới 1cm sát mực nước).',
      acknowledged: false,
    }
  ],
  dataTable: [
    { id: 'row-1', baseArea: 4, trial1: '', trial2: '', average: null, status: null },
    { id: 'row-2', baseArea: 8, trial1: '', trial2: '', average: null, status: null },
    { id: 'row-3', baseArea: 12, trial1: '', trial2: '', average: null, status: null },
    { id: 'row-4', baseArea: 16, trial1: '', trial2: '', average: null, status: null },
    { id: 'row-5', baseArea: 20, trial1: '', trial2: '', average: null, status: null }
  ],
  showLineOfBestFit: true,
  selectedTrend: null,
  conclusionText: '',
  isPredictionCorrect: null,
  improvementsSuggested: '',
  submitted: false,
  score: null,
  teacherFeedback: null,
  isSafetyUnlocked: false,
};

// Read database helper
function readDB(): Record<string, JournalState> {
  if (!fs.existsSync(DB_FILE)) {
    return { 'journal-6': { ...DEFAULT_JOURNAL } };
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading JSON database, returning empty object', err);
    return { 'journal-6': { ...DEFAULT_JOURNAL } };
  }
}

// Write database helper
function writeDB(data: Record<string, JournalState>) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to JSON database', err);
  }
}

// 1. POST /api/journals/ - Initialize or overwrite a journal
app.post('/api/journals', (req: Request, res: Response) => {
  const db = readDB();
  const id = req.body.id || `journal-${Date.now()}`;
  
  const newJournal: JournalState = {
    ...DEFAULT_JOURNAL,
    id,
    title: req.body.title || DEFAULT_JOURNAL.title,
    scientificQuestion: req.body.scientificQuestion || DEFAULT_JOURNAL.scientificQuestion,
    hypothesis: req.body.hypothesis || DEFAULT_JOURNAL.hypothesis,
  };

  db[id] = newJournal;
  writeDB(db);
  res.status(201).json(newJournal);
});

// 2. GET /api/journals/:id - Fetch full journal details
app.get('/api/journals/:id', (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  
  if (!db[id]) {
    // If not found, seed with default matching this ID
    db[id] = { ...DEFAULT_JOURNAL, id };
    writeDB(db);
  }
  res.json(db[id]);
});

// 3. POST /api/journals/:id/variables - Save variables (Fair Test Design)
app.post('/api/journals/:id/variables', (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  const variables = req.body; // Expecting array of variables

  if (!db[id]) {
    return res.status(404).json({ error: 'Journal not found' });
  }

  db[id].variables = variables;
  writeDB(db);
  res.json(db[id].variables);
});

// 4. POST /api/journals/:id/safety-checks and /api/journals/:id/safety - Save safety checks
const handleSafetyChecks = (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  const safetyChecks = req.body; // Expecting array of safety checks

  if (!db[id]) {
    return res.status(404).json({ error: 'Journal not found' });
  }

  db[id].safetyChecks = safetyChecks;
  // Automatically update the lock status based on whether all are acknowledged
  db[id].isSafetyUnlocked = safetyChecks.every((item: SafetyCheckItem) => item.acknowledged);
  
  writeDB(db);
  res.json(db[id].safetyChecks);
};
app.post('/api/journals/:id/safety-checks', handleSafetyChecks);
app.post('/api/journals/:id/safety', handleSafetyChecks);

// 5. PUT /api/journals/:id/data-table - Save measured data table
app.put('/api/journals/:id/data-table', (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  const dataTable = req.body; // Expecting array of data rows

  if (!db[id]) {
    return res.status(404).json({ error: 'Journal not found' });
  }

  // Ensure student has acknowledged safety checks
  if (!db[id].isSafetyUnlocked) {
    return res.status(400).json({ error: 'Bạn phải hoàn thành và cam kết an toàn phòng thí nghiệm trước khi nhập dữ liệu!' });
  }

  db[id].dataTable = dataTable;
  writeDB(db);
  res.json(db[id].dataTable);
});

// 6. PUT /api/journals/:id/graph - Save graph parameters and selection
app.put('/api/journals/:id/graph', (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  const { showLineOfBestFit, selectedTrend } = req.body;

  if (!db[id]) {
    return res.status(404).json({ error: 'Journal not found' });
  }

  if (showLineOfBestFit !== undefined) {
    db[id].showLineOfBestFit = showLineOfBestFit;
  }
  if (selectedTrend !== undefined) {
    db[id].selectedTrend = selectedTrend;
  }

  writeDB(db);
  res.json({
    showLineOfBestFit: db[id].showLineOfBestFit,
    selectedTrend: db[id].selectedTrend,
  });
});

// 7. PUT /api/journals/:id/evaluation - Save evaluation and trigger Gemini automated teacher assessment
app.put('/api/journals/:id/evaluation', async (req: Request, res: Response) => {
  const db = readDB();
  const { id } = req.params;
  const { conclusionText, isPredictionCorrect, improvementsSuggested } = req.body;

  const journal = db[id];
  if (!journal) {
    return res.status(404).json({ error: 'Journal not found' });
  }

  // Update evaluation texts
  if (conclusionText !== undefined) journal.conclusionText = conclusionText;
  if (isPredictionCorrect !== undefined) journal.isPredictionCorrect = isPredictionCorrect;
  if (improvementsSuggested !== undefined) journal.improvementsSuggested = improvementsSuggested;
  
  journal.submitted = true;

  // Perform AI Grading using the Gemini API
  try {
    const activeDataPoints = journal.dataTable.filter(r => r.average !== null);
    
    const prompt = `
Bạn là một giáo viên khoa học giàu kinh nghiệm giảng dạy chương trình Khoa học Tiểu học Cambridge (Cambridge Primary Science - Stage 6).
Hãy đánh giá bài thực hành "Nhật ký khoa học số" của học sinh sau đây và cho điểm (thang điểm 10) cùng nhận xét ngắn gọn, mang tính sư phạm cao bằng tiếng Việt.

ĐỀ BÀI THỰC HÀNH:
- Tiêu đề: ${journal.title}
- Câu hỏi nghiên cứu: ${journal.scientificQuestion}
- Giả thuyết ban đầu của học sinh: "${journal.hypothesis}"

DỮ LIỆU BÀI LÀM CỦA HỌC SINH:
1. Biến số đã thiết lập (Fair Test Design):
${JSON.stringify(journal.variables.map(v => ({ name: v.name, type: v.type, selected: v.checked })), null, 2)}

2. Cam kết an toàn phòng thí nghiệm:
${JSON.stringify(journal.safetyChecks.map(s => ({ hazard: s.riskDescription, ack: s.acknowledged })), null, 2)}

3. Bảng số liệu đo lường thu thập (Diện tích đáy thuyền nhôm vs Số đồng xu trước khi chìm):
${JSON.stringify(activeDataPoints.map(d => ({ diện_tích: d.baseArea, lần_đo_1: d.trial1, lần_đo_2: d.trial2, trung_bình: d.average })), null, 2)}

4. Nhận diện xu hướng trên đồ thị:
- Học sinh chọn xu hướng: "${journal.selectedTrend}" (Lưu ý: Xu hướng đúng là "positive" - diện tích đáy lớn thì tải trọng lớn)
- Trạng thái đối chiếu dự đoán ban đầu: ${journal.isPredictionCorrect ? "Khớp với dự đoán" : "Không khớp với dự đoán"}

5. Kết luận khoa học của học sinh:
"${journal.conclusionText}"

6. Đề xuất cải tiến phương pháp đo:
"${journal.improvementsSuggested}"

YÊU CẦU ĐÁNH GIÁ:
- Điểm số: Từ 0 đến 10 (chọn số nguyên). Cho điểm cao (8-10) nếu học sinh xác định đúng xu hướng dương (positive), viết kết luận khoa học rõ ràng nhắc đến lực đẩy nổi (upthrust) hoặc lượng nước chiếm chỗ (displaced), và đề xuất cải tiến thiết thực.
- Nhận xét: Viết khoảng 2-3 câu bằng tiếng Việt. Nhận xét cần chỉ rõ ưu điểm của bài làm (ví dụ: thu thập số liệu đầy đủ, giải thích khoa học tốt) và chỉ dẫn thêm giải pháp để tiến hành thực nghiệm chính xác hơn (đảm bảo tính công bằng "Fair Test", cách thả đồng xu...). Hãy viết thân thiện, khích lệ tư duy học tập.

Trả về phản hồi định dạng JSON duy nhất như sau:
{
  "score": number,
  "teacherFeedback": "chuỗi nhận xét tiếng Việt"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            score: { type: 'INTEGER' },
            teacherFeedback: { type: 'STRING' }
          },
          required: ['score', 'teacherFeedback']
        }
      }
    });

    if (response.text) {
      const evaluation = JSON.parse(response.text);
      journal.score = evaluation.score;
      journal.teacherFeedback = evaluation.teacherFeedback;
    } else {
      throw new Error('Empty AI response');
    }
  } catch (error) {
    console.error('Error generating AI feedback, falling back to local grading:', error);
    
    // Fallback logic in case API fails or key is missing
    let computedScore = 6;
    let feedback = '';

    const isTrendCorrect = journal.selectedTrend === 'positive';
    if (isTrendCorrect) computedScore += 2;
    if (journal.isPredictionCorrect) computedScore += 1;
    if (journal.improvementsSuggested.trim().length > 15) computedScore += 1;
    computedScore = Math.min(10, computedScore);

    if (computedScore === 10) {
      feedback = 'Xuất sắc! Bài báo cáo của em hoàn hảo và đạt chuẩn năng lực TWS Cambridge Giai đoạn 6. Em giải thích rất tốt về lực đẩy nổi (upthrust) tăng theo thể tích chiếm chỗ.';
    } else if (computedScore >= 8) {
      feedback = 'Rất tốt! Em đã điền đầy đủ số liệu và xác định đúng xu hướng. Cần lưu ý gấp thành thuyền phẳng đáy hơn để tăng tính chính xác.';
    } else {
      feedback = 'Đã hoàn thành báo cáo. Tuy nhiên cần xem kỹ lại xu hướng trên biểu đồ và củng cố giải thích kết luận khoa học dựa trên mối liên hệ lực đẩy nổi và trọng lượng.';
    }

    journal.score = computedScore;
    journal.teacherFeedback = feedback;
  }

  writeDB(db);
  res.json({
    conclusionText: journal.conclusionText,
    isPredictionCorrect: journal.isPredictionCorrect,
    improvementsSuggested: journal.improvementsSuggested,
    submitted: journal.submitted,
    score: journal.score,
    teacherFeedback: journal.teacherFeedback,
  });
});

// Serve frontend static assets in production mode
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
});
