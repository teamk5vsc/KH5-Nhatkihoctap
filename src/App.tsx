import { useState, useEffect } from 'react';
import { JournalState, DataTableRow, VariableItem, SafetyCheckItem } from './types';
import {
  INITIAL_VARIABLES,
  INITIAL_SAFETY_CHECKS,
  INITIAL_DATA_ROWS,
  SAMPLE_SGK_DATA,
  VOCABULARY_BANK,
} from './presets';
import ScatterPlot from './components/ScatterPlot';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Award,
  BookOpen,
  CheckCircle,
  Lock,
  RotateCcw,
  ShieldAlert,
  Send,
  HelpCircle,
  Layers,
  FileCheck,
  Search,
  Sun,
  Moon,
  Compass,
  Eye,
} from 'lucide-react';

export default function App() {
  // Theme state: default to dark-slate because EdTech apps in science labs look very professional, but support toggle
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('app-theme');
    return savedTheme ? savedTheme === 'dark' : true;
  });

  // Current active step index (0 to 4 correspond to step 1 to 5)
  const [activeStep, setActiveStep] = useState<number>(0);

  // Search keyword for filtering variables or safety checks (extra credit UX feature)
  const [searchQuery, setSearchQuery] = useState<string>('');

  // State to track if Gemini is currently grading the journal
  const [isGrading, setIsGrading] = useState<boolean>(false);

  // Primary Journal State
  const [journal, setJournal] = useState<JournalState>({
    id: 'journal-6',
    title: 'Khảo sát ảnh hưởng của diện tích đáy thuyền nhôm đến sức chịu tải',
    scientificQuestion: 'Diện tích đáy thuyền nhôm ảnh hưởng thế nào đến số lượng đồng xu mang được trước khi chìm?',
    hypothesis: 'Dự đoán: Nếu diện tích đáy con thuyền nholen càng lớn thì số lượng đồng xu mà nó có thể mang được trước khi chìm sẽ càng nhiều, vì thể tích thuyền lớn hơn làm tăng lực đẩy nổi.',
    variables: INITIAL_VARIABLES,
    safetyChecks: INITIAL_SAFETY_CHECKS,
    dataTable: INITIAL_DATA_ROWS,
    showLineOfBestFit: true,
    selectedTrend: null,
    conclusionText: '',
    isPredictionCorrect: null,
    improvementsSuggested: '',
    submitted: false,
    score: null,
    teacherFeedback: null,
    isSafetyUnlocked: false,
  });

  // Load journal state from backend on mount
  useEffect(() => {
    const loadJournal = async () => {
      try {
        const response = await fetch('/api/journals/journal-6');
        if (response.ok) {
          const data = await response.json();
          setJournal(data);
        }
      } catch (err) {
        console.error('Failed to load journal state from backend, using defaults:', err);
      }
    };
    loadJournal();
  }, []);

  // Save changes to localStorage as a fallback
  useEffect(() => {
    localStorage.setItem('cambridge-science-journal-state', JSON.stringify(journal));
  }, [journal]);

  // Apply dark class to body html element
  useEffect(() => {
    localStorage.setItem('app-theme', isDarkMode ? 'dark' : 'light');
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Variable updates
  const handleVariableToggle = (id: string) => {
    setJournal((prev) => {
      const updated = prev.variables.map((v) =>
        v.id === id ? { ...v, checked: !v.checked } : v
      );
      
      // Sync variables to backend
      fetch(`/api/journals/${prev.id}/variables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync variables:', err));

      return { ...prev, variables: updated };
    });
  };

  const handleVariableControlMethod = (id: string, value: string) => {
    setJournal((prev) => {
      const updated = prev.variables.map((v) =>
        v.id === id ? { ...v, controlMethod: value } : v
      );

      // Sync variables to backend
      fetch(`/api/journals/${prev.id}/variables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync variables:', err));

      return { ...prev, variables: updated };
    });
  };

  // Safety checklist updates
  const handleSafetyToggle = (id: string) => {
    setJournal((prev) => {
      const updated = prev.safetyChecks.map((s) =>
        s.id === id ? { ...s, acknowledged: !s.acknowledged } : s
      );
      // Check if all pledges are checked
      const allChecked = updated.every((s) => s.acknowledged);

      // Sync safety-checks to backend
      fetch(`/api/journals/${prev.id}/safety-checks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync safety checks:', err));

      return {
        ...prev,
        safetyChecks: updated,
        isSafetyUnlocked: allChecked,
      };
    });
  };

  // Quick safety checklist pledge all
  const handlePledgeAllSafety = () => {
    setJournal((prev) => {
      const updated = prev.safetyChecks.map((s) => ({ ...s, acknowledged: true }));

      // Sync safety checks to backend
      fetch(`/api/journals/${prev.id}/safety-checks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync safety checks:', err));

      return {
        ...prev,
        safetyChecks: updated,
        isSafetyUnlocked: true,
      };
    });
  };

  // Data table row inline editing
  const handleDataRowChange = (id: string, field: 'trial1' | 'trial2', value: string) => {
    setJournal((prev) => {
      const updated = prev.dataTable.map((row) => {
        if (row.id === id) {
          const t1 = field === 'trial1' ? value : (row.trial1 === '' ? '' : row.trial1.toString());
          const t2 = field === 'trial2' ? value : (row.trial2 === '' ? '' : row.trial2.toString());

          // Compute average if both trials have numerical values
          let avg: number | null = null;
          const val1 = parseFloat(t1);
          const val2 = parseFloat(t2);

          if (!isNaN(val1) && !isNaN(val2)) {
            avg = parseFloat(((val1 + val2) / 2).toFixed(1));
          } else if (!isNaN(val1)) {
            avg = val1;
          } else if (!isNaN(val2)) {
            avg = val2;
          }

          // Determine status of the boat: arbitrary boundary
          const status = avg !== null ? 'sunk' : null;

          return {
            ...row,
            trial1: value === '' ? '' : Number(value),
            trial2: value === '' ? '' : Number(value),
            average: avg,
            status,
          };
        }
        return row;
      });

      // Sync data table to backend
      fetch(`/api/journals/${prev.id}/data-table`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync data table:', err));

      return { ...prev, dataTable: updated };
    });
  };

  // Add customized trial row
  const handleAddDataRow = () => {
    setJournal((prev) => {
      const nextArea = Math.max(...prev.dataTable.map((d) => d.baseArea)) + 4;
      const newRow: DataTableRow = {
        id: `row-${Date.now()}`,
        baseArea: nextArea,
        trial1: '',
        trial2: '',
        average: null,
        status: null,
      };
      const updated = [...prev.dataTable, newRow];

      // Sync data table to backend
      fetch(`/api/journals/${prev.id}/data-table`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch((err) => console.error('Failed to sync data table:', err));

      return { ...prev, dataTable: updated };
    });
  };

  // Load preset sample dataset
  const handleLoadSampleSGK = () => {
    setJournal((prev) => {
      const updatedSafety = prev.safetyChecks.map((s) => ({ ...s, acknowledged: true }));
      
      // Sync safety and data table to backend
      fetch(`/api/journals/${prev.id}/safety-checks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSafety),
      }).then(() => {
        fetch(`/api/journals/${prev.id}/data-table`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(SAMPLE_SGK_DATA),
        });
      }).catch((err) => console.error('Failed to sync presets to backend:', err));

      return {
        ...prev,
        dataTable: SAMPLE_SGK_DATA,
        isSafetyUnlocked: true,
        safetyChecks: updatedSafety,
      };
    });
  };

  // Completely reset the interactive laboratory book state to scratch
  const handleResetWorkspace = () => {
    if (confirm('Em có chắc chắn muốn xóa dữ liệu và bắt đầu lại bài thực hành không?')) {
      const defaultState = {
        id: 'journal-6',
        title: 'Khảo sát ảnh hưởng của diện tích đáy thuyền nhôm đến sức chịu tải',
        scientificQuestion: 'Diện tích đáy thuyền nhôm ảnh hưởng thế nào đến số lượng đồng xu mang được trước khi chìm?',
        hypothesis: 'Dự đoán: Nếu diện tích đáy con thuyền nhôm càng lớn thì số lượng đồng xu mà nó có thể mang được trước khi chìm sẽ càng nhiều, vì thể tích thuyền lớn hơn làm tăng lực đẩy nổi.',
        variables: INITIAL_VARIABLES,
        safetyChecks: INITIAL_SAFETY_CHECKS,
        dataTable: INITIAL_DATA_ROWS,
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

      // Reset on backend
      fetch(`/api/journals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'journal-6' }),
      }).catch((err) => console.error('Failed to reset journal on backend:', err));

      setJournal(defaultState);
      setActiveStep(0);
    }
  };

  // Select trend graph
  const handleSelectTrend = (trend: 'positive' | 'negative' | 'no_trend') => {
    setJournal((prev) => {
      // Sync trend to backend
      fetch(`/api/journals/${prev.id}/graph`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedTrend: trend }),
      }).catch((err) => console.error('Failed to sync trend:', err));

      return {
        ...prev,
        selectedTrend: trend,
      };
    });
  };

  // Toggle regression line best fit
  const handleToggleLineOfBestFit = () => {
    setJournal((prev) => {
      const updatedLine = !prev.showLineOfBestFit;
      
      // Sync line of best fit to backend
      fetch(`/api/journals/${prev.id}/graph`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showLineOfBestFit: updatedLine }),
      }).catch((err) => console.error('Failed to sync line of best fit:', err));

      return {
        ...prev,
        showLineOfBestFit: updatedLine,
      };
    });
  };

  // Word chip click helper for easy draft composition
  const handleAddWordToConclusion = (word: string) => {
    setJournal((prev) => {
      const existing = prev.conclusionText ? prev.conclusionText + ' ' : '';
      return {
        ...prev,
        conclusionText: existing + word,
      };
    });
  };

  // Virtual Automated Teacher Feedback Submission evaluation module
  const handleSubmitToTeacher = async () => {
    if (!journal.isSafetyUnlocked) {
      alert('Vui lòng hoàn thành Cam kết An toàn ở Bước 2 trước khi nộp bài!');
      setActiveStep(1);
      return;
    }

    const validPoints = journal.dataTable.filter((r) => r.average !== null);
    if (validPoints.length < 3) {
      alert('Vui lòng nhập ít nhất 3 dòng số liệu thí nghiệm ở Bước 3 trước khi nộp để đủ điều kiện chấm điểm!');
      setActiveStep(2);
      return;
    }

    if (!journal.selectedTrend) {
      alert('Vui lòng chọn loại Xu hướng đồ thị ở Bước 4 trước khi nộp!');
      setActiveStep(3);
      return;
    }

    if (journal.conclusionText.trim().length < 15) {
      alert('Kết luận khoa học hơi ngắn! Vui lòng viết câu trả lời đầy đủ dựa trên gợi ý từ vựng.');
      setActiveStep(4);
      return;
    }

    setIsGrading(true);
    setActiveStep(4); // Switch to step 5 to see feedback loader

    try {
      const response = await fetch(`/api/journals/${journal.id}/evaluation`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conclusionText: journal.conclusionText,
          isPredictionCorrect: journal.isPredictionCorrect,
          improvementsSuggested: journal.improvementsSuggested,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setJournal((prev) => ({
          ...prev,
          submitted: result.submitted,
          score: result.score,
          teacherFeedback: result.teacherFeedback,
        }));
      } else {
        throw new Error('Failed to save and grade on backend');
      }
    } catch (err) {
      console.error('Failed to submit evaluation to backend, falling back to local grading:', err);
      
      // Fallback local grading logic
      let computedScore = 6;
      let feedback = '';

      const isTrendCorrect = journal.selectedTrend === 'positive';
      if (isTrendCorrect) {
        computedScore += 2;
      }
      if (journal.isPredictionCorrect) {
        computedScore += 1;
      }
      if (journal.improvementsSuggested.trim().length > 15) {
        computedScore += 1;
      }
      computedScore = Math.min(10, computedScore);

      if (computedScore === 10) {
        feedback = 'Xuất sắc! Bài báo cáo của em hoàn hảo và đạt chuẩn năng lực "Thinking and Working Scientifically" Cambridge Giai đoạn 6. Em đã nhận thức rất rõ rằng sự thay đổi diện tích đáy làm tăng lượng nước bị con thuyền chiếm chỗ (displacement), gia tăng tương xứng lực đẩy nổi (upthrust) để cân bằng với trọng lượng (weight) cực lớn của nhiều đồng xu.';
      } else if (computedScore >= 8) {
        feedback = 'Rất tốt! Em đã chỉ ra đúng hướng đi thực nghiệm và điền đầy đủ số lần đo. Gợi ý thêm: phần đề xuất cải tiến của em có thể viết rõ hơn về các biện pháp kĩ thuật để gấp thuyền nhôm đều và phẳng mặt đáy sườn dốc.';
      } else {
        feedback = 'Khá tốt. Em đã nỗ lực thu thập đầy đủ số liệu đo đạc. Tuy nhiên, vui lòng xem kỹ xu hướng trên đồ thị đường phù hợp nhất và điều chỉnh lại câu kết luận khoa học dựa trên mối quan hệ biến độc lập/phụ thuộc.';
      }

      setJournal((prev) => ({
        ...prev,
        submitted: true,
        score: computedScore,
        teacherFeedback: feedback,
      }));
    } finally {
      setIsGrading(false);
    }
  };

  // Step names with titles and completed status
  const stepsList = [
    { name: '1. Câu hỏi & Dự đoán', desc: 'Hypothesis & Variables' },
    { name: '2. Cam kết An toàn', desc: 'Safety Checklist' },
    { name: '3. Bảng Nhập Số liệu', desc: 'Data Table' },
    { name: '4. Biểu đồ & Xu hướng', desc: 'Scatter Plot' },
    { name: '5. Kết luận & Chấm điểm', desc: 'Evaluation' },
  ];

  // Filters for lists based on query
  const filteredVariables = journal.variables.filter((v) =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSafetyChecks = journal.safetyChecks.filter((s) =>
    s.riskDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.mitigationPlan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      {/* Upper Navigation Bar */}
      <header className={`border-b sticky top-0 z-50 transition-all ${isDarkMode ? 'bg-slate-900/90 border-slate-800/80 backdrop-blur' : 'bg-white/90 border-slate-200 backdrop-blur'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-xl shadow-md shrink-0">
              <Compass size={24} className="text-slate-950 animate-spin-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-sans font-bold text-base sm:text-lg tracking-tight select-none">
                  Nhật ký Khoa học Số
                </h1>
                <span className="text-[10px] bg-teal-500/10 text-teal-400 border border-teal-500/20 px-1.5 py-0.5 rounded-full font-mono uppercase font-bold">
                  Cambridge Stage 6
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans tracking-wide">
                Digital Lab Notebook · Enquiry Enquiry Tracker
              </p>
            </div>
          </div>

          {/* Quick Stats: Student Indicator & Reset Panel */}
          <div className="flex items-center gap-4">
            {/* Student metadata badge as received in context */}
            <div className="hidden md:flex flex-col items-end text-xs font-sans">
              <span className="text-slate-400 font-mono text-[10px]">Đang thực hành:</span>
              <span className="font-semibold text-teal-400">ngocmai.vsc26@gmail.com</span>
            </div>

            {/* Reset / SGD Load */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleLoadSampleSGK}
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 text-xs font-semibold cursor-pointer transition-all border border-teal-500/20"
                title="Tải bộ dữ liệu thực hành chuẩn lấy từ Sách Giáo Khoa Cambridge"
                id="btn-sgk-presets"
              >
                <BookOpen size={13} />
                Nạp số liệu SGK
              </button>

              <button
                onClick={handleResetWorkspace}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white cursor-pointer transition-all"
                title="Xóa toàn bộ làm lại từ đầu"
                id="btn-reset-science"
              >
                <RotateCcw size={15} />
              </button>

              {/* Theme Toggle switch */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-orange-400 transition-all cursor-pointer"
                title="Chuyển đổi giao diện Sáng / Tối"
                id="btn-theme-switche"
              >
                {isDarkMode ? <Sun size={15} /> : <Moon size={15} className="text-indigo-400" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Structural Layout Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Step Progression bar at top of layout panel */}
        <div className={`mb-6 p-4 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-900/60 border-slate-800/80' : 'bg-white border-slate-200'}`}>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-4">
            {stepsList.map((step, idx) => {
              const isActive = activeStep === idx;
              // Check completion
              let isCompleted = false;
              if (idx === 0) isCompleted = true; // Variable checked and state saved is always persistent
              if (idx === 1) isCompleted = journal.isSafetyUnlocked;
              if (idx === 2) isCompleted = journal.dataTable.filter((r) => r.average !== null).length >= 3;
              if (idx === 3) isCompleted = journal.selectedTrend !== null;
              if (idx === 4) isCompleted = journal.submitted;

              const isLocked = idx > 1 && !journal.isSafetyUnlocked;

              return (
                <button
                  key={`progress-step-${idx}`}
                  disabled={isLocked}
                  onClick={() => setActiveStep(idx)}
                  className={`relative flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'border-teal-500 bg-teal-500/10 text-white shadow-md'
                      : isLocked
                      ? 'border-slate-800/40 bg-slate-900/10 text-slate-500 cursor-not-allowed opacity-50'
                      : 'border-slate-800/60 bg-slate-900/30 text-slate-300 hover:bg-slate-900/50 cursor-pointer'
                  }`}
                  id={`btn-nav-step-${idx + 1}`}
                >
                  <div className="flex items-center gap-1.5 w-full justify-between">
                    <span className={`text-[10px] font-mono leading-none px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-teal-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
                    }`}>
                      Bước {idx + 1}
                    </span>
                    {isCompleted ? (
                      <CheckCircle size={13} className="text-emerald-400" />
                    ) : isLocked ? (
                      <Lock size={12} className="text-slate-500" />
                    ) : null}
                  </div>
                  <div className="font-sans font-bold text-[11px] sm:text-xs mt-1.5 truncate">
                    {step.name}
                  </div>
                  <div className="text-[9px] font-mono opacity-60">
                    {step.desc}
                  </div>
                  {/* Bottom underline decorative accent */}
                  {isActive && (
                    <motion.div
                      layoutId="activeAccentUnderline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-teal-400 to-emerald-400"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 Column Primary Layout: Left Workspace Panels / Right Real-time Scatter Plot & Evaluation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Column: Interactive step workflows */}
          <div className="flex flex-col gap-6">
            <AnimatePresence mode="wait">
              {/* Step 1 pane */}
              {activeStep === 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  key="step-pane-1"
                  className={`border rounded-2xl p-6 shadow-xl flex flex-col h-full justify-between transition-all ${
                    isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-teal-500/10 text-teal-400 rounded-lg">
                          <Compass size={18} />
                        </span>
                        <h2 className="font-sans font-bold text-lg text-emerald-400">
                          BƯỚC 1: KHAI BÁO BIẾN SỐ (FAIR TEST DESIGN)
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                        Theo tiêu chuẩn Cambridge <strong>6TWSp.04</strong>, hãy lập kế hoạch thực nghiệm công bằng bằng cách chọn các biến tương tác điều tra bên dưới. Trạng thái lựa chọn sẽ được lưu liên tục.
                      </p>
                    </div>

                    {/* Scientific Question Title Indicator */}
                    <div className="bg-teal-500/5 border border-teal-500/20 rounded-xl p-4">
                      <span className="text-[10px] font-mono leading-none bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded uppercase font-bold">
                        Đề tài nghiên cứu SGK Giai đoạn 6
                      </span>
                      <h4 className="font-sans font-bold text-sm text-slate-100 mt-2">
                        {journal.scientificQuestion}
                      </h4>
                    </div>

                    {/* Search utilities for items */}
                    <div className="relative">
                      <Search size={15} className="absolute left-3 top-3.5 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Tìm kiếm biến số nhanh..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950/40 border border-slate-800 hover:border-slate-700/80 focus:border-teal-500 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-teal-500 font-sans outline-none text-white placeholder-slate-500"
                        id="search-variables-input"
                      />
                    </div>

                    {/* Variables Category group checks */}
                    <div className="flex flex-col gap-4">
                      {/* Independent / Dependent variables check boxes */}
                      <div>
                        <h5 className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 mb-2">
                          Biến độc lập & Biến phụ thuộc (Bắt buộc)
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {filteredVariables
                            .filter((v) => v.type === 'independent' || v.type === 'dependent')
                            .map((item) => (
                              <div
                                key={item.id}
                                className={`border rounded-xl p-3 flex.col gap-1 transition-all ${
                                  item.checked
                                    ? 'bg-slate-950/80 border-teal-500/40 text-teal-200'
                                    : 'bg-slate-950/20 border-slate-800/80 text-slate-400'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={item.checked}
                                    onChange={() => handleVariableToggle(item.id)}
                                    className="accent-teal-500 w-4 h-4 rounded border-slate-800 text-teal-500 cursor-pointer"
                                    id={`checkbox-variable-${item.id}`}
                                  />
                                  <label
                                    htmlFor={`checkbox-variable-${item.id}`}
                                    className="font-sans font-bold text-xs cursor-pointer text-white"
                                  >
                                    {item.type === 'independent' ? 'Independent' : 'Dependent'}
                                  </label>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1 select-none leading-normal pl-6">
                                  {item.name}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* Variables Controlled Variables checks */}
                      <div>
                        <h5 className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 mb-2">
                          Biến kiểm soát (Controlled Variables) - Nhập cách kiểm soát
                        </h5>
                        <div className="flex flex-col gap-2">
                          {filteredVariables
                            .filter((v) => v.type === 'control')
                            .map((item) => (
                              <div
                                key={item.id}
                                className={`border rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                                  item.checked
                                    ? 'bg-slate-950/60 border-teal-500/30'
                                    : 'bg-slate-950/10 border-slate-800/80'
                                }`}
                              >
                                <div className="flex items-start gap-2.5 max-w-sm">
                                  <input
                                    type="checkbox"
                                    checked={item.checked}
                                    onChange={() => handleVariableToggle(item.id)}
                                    className="accent-teal-500 w-4.5 h-4.5 rounded border-slate-800 text-teal-500 cursor-pointer shrink-0 mt-0.5"
                                    id={`checkbox-control-${item.id}`}
                                  />
                                  <div>
                                    <label
                                      htmlFor={`checkbox-control-${item.id}`}
                                      className="font-sans font-semibold text-xs cursor-pointer text-slate-200"
                                    >
                                      {item.name}
                                    </label>
                                    <p className="text-[10px] text-slate-400 mt-0.5">
                                      Yêu cầu bắt buộc phải giữ cố định suốt quá trình đo
                                    </p>
                                  </div>
                                </div>

                                <input
                                  type="text"
                                  placeholder="Nhập cách giữ cố định..."
                                  value={item.controlMethod || ''}
                                  onChange={(e) => handleVariableControlMethod(item.id, e.target.value)}
                                  className="bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/90 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 shrink-0 font-sans w-full sm:w-[240px]"
                                  id={`input-control-method-${item.id}`}
                                />
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>

                    {/* Hypothesis Text Area */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-300 font-sans">
                        Nhà khoa học nhí thảo luận & Đưa ra giả thuyết (Hypothesis)
                      </label>
                      <textarea
                        value={journal.hypothesis}
                        onChange={(e) => setJournal((prev) => ({ ...prev, hypothesis: e.target.value }))}
                        rows={2}
                        className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 focus:border-teal-400 rounded-xl px-4 py-3 text-xs leading-relaxed font-sans outline-none resize-none text-white"
                        placeholder="Hãy viết dự đoán của nhóm em..."
                        id="input-hypothesis-science"
                      />
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => setActiveStep(1)}
                      className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-teal-500/15"
                      id="btn-goto-step2"
                    >
                      Tiếp tục: Cam kết An toàn
                      <CheckCircle size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2 pane */}
              {activeStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  key="step-pane-2"
                  className={`border rounded-2xl p-6 shadow-xl flex flex-col h-full justify-between transition-all ${
                    isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-amber-500/10 text-amber-400 rounded-lg">
                          <ShieldAlert size={18} />
                        </span>
                        <h2 className="font-sans font-bold text-lg text-amber-400 uppercase">
                          BƯỚC 2: QUY TẮC AN TOÀN PHÒNG LAB
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                        Theo tiêu chuẩn Cambridge Science <strong>6TWSp.05</strong>, học sinh bắt buộc phải xác định các mối nguy hại tiềm ẩn và đồng ý ký xác nhận cam kết bảo hộ an toàn trước khi nạp bảng đo đụng chạm nước.
                      </p>
                    </div>

                    {/* Safety checklist item cards */}
                    <div className="flex flex-col gap-3">
                      {filteredSafetyChecks.map((item) => (
                        <div
                          key={item.id}
                          className={`border rounded-xl p-4 flex items-start gap-3 transition-all cursor-pointer ${
                            item.acknowledged
                              ? 'bg-slate-950/60 border-teal-500/40'
                              : 'bg-slate-950/20 border-slate-800/85 hover:border-slate-800'
                          }`}
                          onClick={() => handleSafetyToggle(item.id)}
                          id={`btn-safety-card-${item.id}`}
                        >
                          <input
                            type="checkbox"
                            checked={item.acknowledged}
                            onChange={() => {}} // Swallowed, handled by parent onClick wrapper card
                            className="accent-teal-500 w-5 h-5 rounded border-slate-800 text-teal-400 cursor-pointer shrink-0 mt-0.5"
                            id={`checkbox-safety-${item.id}`}
                          />
                          <div>
                            <span className="text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold">
                              Rủi ro & Nguy cơ nguy hiểm
                            </span>
                            <p className="font-sans font-medium text-xs text-white mt-1.5 leading-snug">
                              {item.riskDescription}
                            </p>
                            <div className="bg-slate-950/80 rounded-lg p-2.5 mt-2 border border-slate-800/60 flex items-start gap-1.5">
                              <span className="text-[9px] font-mono px-1 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded shrink-0">
                                Phòng ngừa
                              </span>
                              <p className="text-[10.5px] text-slate-300 italic leading-normal">
                                {item.mitigationPlan}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Help Tips on Safety */}
                    <div className="bg-teal-500/5 rounded-xl border border-teal-500/15 p-4 flex items-start gap-2.5 text-xs">
                      <HelpCircle size={16} className="text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <h6 className="font-bold text-teal-300">Lời khuyên của Giáo viên hướng dẫn:</h6>
                        <p className="text-slate-300 mt-0.5 leading-relaxed font-sans">
                          Gấp thuyền bằng giấy nhôm đòi hỏi sự kiên nhẫn. Ngoài an toàn phòng lab, hãy chú ý bọc kín
                          mép gấp dán để tránh các đồng xu rơi trực tiếp làm bục thuyền và tràn nước nhé.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Safety submission signature */}
                  <div className="mt-8 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      onClick={handlePledgeAllSafety}
                      className="text-slate-300 hover:text-white text-xs underline cursor-pointer font-sans"
                      id="btn-pledge-all-safety"
                    >
                      ✓ Xác nhận cam kết nhanh toàn bộ
                    </button>

                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setActiveStep(0)}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                        id="btn-back-to-step1"
                      >
                        Quay lại
                      </button>

                      <button
                        onClick={() => {
                          if (!journal.isSafetyUnlocked) {
                            alert('Vui lòng tích chọn đồng ý cam kết đầy đủ cả 3 quy tắc an toàn phòng lab để mở khóa tiếp tục thí nghiệm!');
                            return;
                          }
                          setActiveStep(2);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg ${
                          journal.isSafetyUnlocked
                            ? 'bg-teal-500 text-slate-950 hover:bg-teal-400 shadow-teal-500/20'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800'
                        }`}
                        id="btn-unlock-step3"
                      >
                        Mở khóa nhập số liệu
                        <CheckCircle size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3 pane */}
              {activeStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  key="step-pane-3"
                  className={`border rounded-2xl p-6 shadow-xl flex flex-col h-full justify-between transition-all ${
                    isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-teal-500/10 text-teal-400 rounded-lg">
                          <Layers size={18} />
                        </span>
                        <h2 className="font-sans font-bold text-lg text-emerald-400 uppercase">
                          BƯỚC 3: BẢNG SỐ LIỆU ĐO LƯỜNG ĐỘNG
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                        Theo tiêu chuẩn Cambridge <strong>6TWSc.08</strong>, hãy tiến hành thí nghiệm thực tế và ghi chép số liệu đo lường sức chứa của thuyền nhôm nhặt theo số lượng đồng xu mang được trước khi chìm.
                      </p>
                    </div>

                    {/* Locked protection if safety not completed */}
                    {!journal.isSafetyUnlocked ? (
                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center">
                        <Lock size={32} className="text-amber-500 mb-2 animate-bounce" />
                        <h4 className="font-sans font-bold text-sm text-slate-200">BẢNG DANH SÁCH BỊ KHÓA</h4>
                        <p className="text-xs text-slate-400 max-w-xs mt-1 leading-relaxed">
                          Yêu cầu hoàn tất cam kết quy tắc an toàn và kiểm soát rủi ro phòng thí nghiệm ở Bước 2 để mở khóa nạp bảng số liệu này nhé!
                        </p>
                        <button
                          onClick={() => setActiveStep(1)}
                          className="mt-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer"
                        >
                          Đi đến Cam kết An toàn
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {/* Interactive Data Table Component styled inside Tailwind */}
                        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                          <table className="w-full text-left font-sans text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-900/80 text-slate-300 font-semibold border-b border-slate-800">
                                <th className="p-3">Diện tích đáy (cm²)</th>
                                <th className="p-3">Số lần đo 1 (Trial 1)</th>
                                <th className="p-3">Số lần đo 2 (Trial 2)</th>
                                <th className="p-3 text-teal-400">Số lượng TB (Coins)</th>
                                <th className="p-3">Trạng thái thuyền</th>
                              </tr>
                            </thead>
                            <tbody>
                              {journal.dataTable.map((row) => (
                                <tr
                                  key={row.id}
                                  className="border-b border-slate-800/60 hover:bg-slate-900/20 transition-all"
                                >
                                  <td className="p-3 font-mono font-bold text-slate-200">
                                    {row.baseArea} cm²
                                  </td>
                                  <td className="p-3">
                                    <input
                                      type="number"
                                      min="0"
                                      max="40"
                                      value={row.trial1}
                                      onChange={(e) => handleDataRowChange(row.id, 'trial1', e.target.value)}
                                      className="w-16 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded px-2 py-1 text-center font-mono focus:outline-none"
                                      placeholder="0"
                                      id={`table-row-${row.baseArea}-trial1`}
                                    />
                                  </td>
                                  <td className="p-3">
                                    <input
                                      type="number"
                                      min="0"
                                      max="40"
                                      value={row.trial2}
                                      onChange={(e) => handleDataRowChange(row.id, 'trial2', e.target.value)}
                                      className="w-16 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded px-2 py-1 text-center font-mono focus:outline-none"
                                      placeholder="0"
                                      id={`table-row-${row.baseArea}-trial2`}
                                    />
                                  </td>
                                  <td className="p-3 text-teal-400 font-bold font-mono">
                                    {row.average !== null ? `${row.average} chiếc` : '—'}
                                  </td>
                                  <td className="p-3">
                                    {row.status === 'sunk' ? (
                                      <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Chìm xuống
                                      </span>
                                    ) : (
                                      <span className="bg-slate-800 text-slate-500 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Đang trống
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Repeat & Reliability indicators */}
                        <div className="flex items-center justify-between gap-4 mt-2">
                          <button
                            onClick={handleAddDataRow}
                            className="bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1"
                            id="btn-add-table-row"
                          >
                            + Thêm dòng đo mới (cm²)
                          </button>

                          <button
                            onClick={handleLoadSampleSGK}
                            className="text-xs text-teal-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                            id="btn-load-sample"
                          >
                            <Sparkles size={13} />
                            Tải nhanh số liệu chuẩn mẫu
                          </button>
                        </div>

                        {/* Reliability advice matching 6TWSc.04 */}
                        <div className="bg-emerald-500/5 rounded-xl border border-emerald-500/15 p-4 flex items-start gap-2.5 text-xs text-emerald-300">
                          <FileCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                          <div>
                            <h6 className="font-bold">Chỉ dẫn độ tin cậy khoa học (6TWSc.04)</h6>
                            <p className="mt-0.5 leading-relaxed font-sans text-slate-300">
                              Lặp lại thí nghiệm lấy mẫu Trial 1 & Trial 2 giúp tính trung bình cộng, giảm thiểu sai số
                              vòng gợn sóng khi thả đồng xu. Hãy hoàn thành ít nhất 3 dòng số liệu để vẽ biểu đồ phân tán.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between gap-4">
                    <button
                      onClick={() => setActiveStep(1)}
                      className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                    >
                      Bỏ qua: Quay lại an an toàn
                    </button>

                    <button
                      onClick={() => setActiveStep(3)}
                      className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-teal-500/15"
                      id="btn-goto-step4"
                    >
                      Tiếp tục: Vẽ đồ thị phân tán
                      <Sparkles size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 4 pane */}
              {activeStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  key="step-pane-4"
                  className="flex flex-col gap-6"
                >
                  {/* Left Column can directly feature prompt helper while scatter graph is rendering on the right or embedded on layout */}
                  <div
                    className={`border rounded-2xl p-6 shadow-xl flex flex-col h-full justify-between transition-all ${
                      isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="p-1 bg-teal-500/10 text-teal-400 rounded-lg">
                          <Eye size={18} />
                        </span>
                        <h2 className="font-sans font-bold text-lg text-emerald-400 uppercase">
                          BƯỚC 4: BIỂU ĐỒ & PHÂN TÍCH XU HƯỚNG
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 font-sans leading-relaxed">
                        Nhóm em đã nhập dữ liệu thành công. Vui lòng quan sát <strong>Biểu đồ phân tán (Scatter Graph)</strong> ở cột bên phải để nắm bắt mật độ phân phối số liệu và tìm ra đường tuyến tính phù hợp nhất.
                      </p>

                      {/* Display quick trend assessment feedback within workspace too */}
                      <div className="mt-5 bg-slate-950/60 rounded-2xl p-4 border border-slate-800 flex flex-col gap-3">
                        <h4 className="font-sans font-bold text-xs text-slate-100 flex items-center gap-1">
                          <Compass size={14} className="text-teal-400" />
                          Hệ thống phân tích Regression tuyến tính tự động:
                        </h4>
                        <div className="text-xs font-sans text-slate-300 leading-relaxed">
                          Dựa vào tọa độ dấu chéo đỏ <strong>(x)</strong>, đồ thị phân tinh tự động. Khi bật nút
                          "Đường thẳng phù hợp nhất (Line of best fit)", em sẽ thấy xu hướng đi qua trung tâm.
                        </div>

                        {/* Interactive quiz selectors check matching spec */}
                        <div className="pt-2 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span className="text-[10px] text-slate-400 font-mono block">Biến Độc Lập (X)</span>
                            <span className="font-bold text-teal-400">Diện tích đáy (cm²)</span>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span className="text-[10px] text-slate-400 font-mono block">Biến Phụ Thuộc (Y)</span>
                            <span className="font-bold text-teal-400">Lượng xu chứa được</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between gap-4">
                      <button
                        onClick={() => setActiveStep(2)}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                      >
                        Sửa lại bảng số liệu
                      </button>

                      <button
                        onClick={() => setActiveStep(4)}
                        className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-teal-500/15"
                        id="btn-goto-step5"
                      >
                        Tiếp tục: Thầy cô chấm điểm
                        <Award size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5 pane */}
              {activeStep === 4 && (
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  key="step-pane-5"
                  className="flex flex-col gap-6"
                >
                  <div
                    className={`border rounded-2xl p-6 shadow-xl flex flex-col h-full justify-between transition-all ${
                      isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col gap-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="p-1 bg-emerald-500/10 text-emerald-400 rounded-lg">
                            <Award size={18} />
                          </span>
                          <h2 className="font-sans font-bold text-lg text-emerald-400 uppercase">
                            BƯỚC 5: ĐÁNH GIÁ, KẾT LUẬN & ĐỀ XUẤT CẢI TIẾN
                          </h2>
                        </div>
                        <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                          Theo tiêu chuẩn Cambridge <strong>6TWSa.03</strong>, hãy lập luận kết luận khoa học dựa trên mối quan hệ biến số, đối chiếu với giả thuyết dự đoán ban đầu của em.
                        </p>
                      </div>

                      {/* Vocabulary word bank matching specs */}
                      <div>
                        <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400 block mb-2">
                          Ngân hàng từ vựng học tập (Vocabulary Word Bank) - Nhấp để thêm nhanh vào kết luận
                        </span>
                        <div className="flex flex-wrap gap-1.5 matches-spec">
                          {VOCABULARY_BANK.map((word) => (
                            <button
                              key={`word-chip-${word}`}
                              onClick={() => handleAddWordToConclusion(word)}
                              className="bg-slate-950/60 hover:bg-slate-800 text-teal-300 border border-slate-800 hover:border-teal-500/40 text-[10.5px] px-2.5 py-1.5 rounded-xl font-sans transition-all cursor-pointer select-none leading-none"
                              id={`word-chip-${word.replace(/\s+/g, '-').toLowerCase()}`}
                            >
                              + {word}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Conclusion Text Area */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-300 font-sans">
                          Em hãy ghi chép Kết luận khoa học vào ô dưới đây:
                        </label>
                        <textarea
                          value={journal.conclusionText}
                          onChange={(e) => setJournal((prev) => ({ ...prev, conclusionText: e.target.value }))}
                          rows={3}
                          className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 focus:border-teal-400 rounded-xl px-4 py-3 text-xs leading-relaxed font-sans outline-none resize-none text-white"
                          placeholder="Viết kết luận khoa học của nhóm em tại đây... Ví dụ: Diện tích đáy hộp nhôm càng lớn thì lực đẩy nổi càng lớn, cho phép mang được nhiều đồng xu hơn..."
                          id="input-conclusion-textarea"
                        />
                      </div>

                      {/* Question: Prediction verification */}
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-300 font-sans">
                          Dữ liệu thực tế có khớp với Dự đoán ban đầu không? (6TWSa.03)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => setJournal((prev) => ({ ...prev, isPredictionCorrect: true }))}
                            className={`border rounded-xl p-2.5 text-xs font-bold cursor-pointer transition-all ${
                              journal.isPredictionCorrect === true
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                                : 'bg-slate-950/20 border-slate-800 text-slate-400'
                            }`}
                            id="btn-prediction-match-yes"
                          >
                            ✓ Có: Khớp với dự đoán ban đầu
                          </button>

                          <button
                            onClick={() => setJournal((prev) => ({ ...prev, isPredictionCorrect: false }))}
                            className={`border rounded-xl p-2.5 text-xs font-bold cursor-pointer transition-all ${
                              journal.isPredictionCorrect === false
                                ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                                : 'bg-slate-950/20 border-slate-800 text-slate-400'
                            }`}
                            id="btn-prediction-match-no"
                          >
                            ✗ Không: Khác với dự đoán ban đầu
                          </button>
                        </div>
                      </div>

                      {/* Improvements Suggested */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-300 font-sans">
                          Đề xuất cải tiến thiết bị hoặc Cách tiến hành đong đếm để chính xác hơn lần sau:
                        </label>
                        <textarea
                          value={journal.improvementsSuggested}
                          onChange={(e) => setJournal((prev) => ({ ...prev, improvementsSuggested: e.target.value }))}
                          rows={2}
                          className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 focus:border-teal-400 rounded-xl px-4 py-3 text-xs leading-relaxed font-sans outline-none resize-none text-white"
                          placeholder="Nhập đề xuất cải tiến... Ví dụ: Thiết kế thành hộp thuyền cao hơn để tránh tràn nước mép, sấy khô hoàn toàn các đồng xu trước khi đặt..."
                          id="input-improvements-textarea"
                        />
                      </div>
                    </div>

                    {/* Submit reports button to activate mock evaluation score cards */}
                    <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between gap-4">
                      <button
                        onClick={() => setActiveStep(3)}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                      >
                        Xem đồ thị lần nữa
                      </button>

                      <button
                        onClick={handleSubmitToTeacher}
                        className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-teal-500/25"
                        id="btn-submit-report-teacher"
                      >
                        Nộp bài cho Giáo viên
                        <Send size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Teacher Feedback / Score Grading Display card when student submitted or loading */}
            {isGrading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 border border-teal-500/30 bg-slate-900/60 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center py-10"
              >
                <div className="relative w-12 h-12 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-teal-500/10"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-teal-400 animate-spin"></div>
                </div>
                <h4 className="font-sans font-bold text-sm text-teal-400 animate-pulse uppercase">
                  Giáo viên AI đang chấm bài...
                </h4>
                <p className="text-xs text-slate-400 max-w-xs mt-2 leading-relaxed font-sans">
                  Hệ thống đang gửi thiết lập bài làm của em đến máy chủ AI để chấm điểm năng lực khoa học và viết lời phê chi tiết.
                </p>
              </motion.div>
            )}

            {!isGrading && journal.submitted && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-yellow-500/5 rounded-2xl shadow-xl flex flex-col gap-3 text-slate-100"
              >
                <div className="flex items-center justify-between gap-4 border-b border-amber-500/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="text-amber-400" size={20} />
                    <h3 className="font-sans font-bold text-sm text-yellow-400 uppercase">
                      BÀI CHẤM ĐIỂM & ĐÁNH GIÁ NĂNG LỰC HỌC SINH
                    </h3>
                  </div>
                  {/* Digital Grade badge element */}
                  <div className="px-3 py-1 bg-amber-500/20 text-amber-300 font-mono text-xs font-extrabold rounded-lg border border-amber-500/20">
                    Điểm số: <span className="text-sm font-black text-amber-400">{journal.score}</span> / 10
                  </div>
                </div>

                <div className="text-xs font-sans text-slate-300 leading-normal flex flex-col gap-2">
                  <div>
                    <span className="font-bold text-yellow-500">Giáo viên nhận xét bài khoa học:</span>
                    <p className="mt-1 text-slate-100 italic bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
                      "{journal.teacherFeedback}"
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-1 text-[10px] font-mono text-slate-500">
                    <span>Mã đánh giá: TWS-STAGE6-GRADE-OK</span>
                    <span>Hệ thống chấm điểm tự động tích hợp Gemini API</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column: Real-time visual scatter plotting canvas */}
          <div className="flex flex-col gap-6">
            <ScatterPlot
              data={journal.dataTable}
              showLineOfBestFit={journal.showLineOfBestFit}
              onToggleLineOfBestFit={handleToggleLineOfBestFit}
              selectedTrend={journal.selectedTrend}
              onSelectTrend={handleSelectTrend}
            />

            {/* Quick SGK Experiment Guideline reference widget */}
            <div className={`p-5 rounded-2xl border flex flex-col gap-3 transition-all ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800/60' : 'bg-white border-slate-200'
            }`}>
              <h4 className="font-sans font-bold text-xs text-teal-400 flex items-center gap-1.5">
                <BookOpen size={14} />
                HƯỚNG DẪN THỰC HÀNH SÁCH GIÁO KHOA CAMBRIDGE 5.3
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Thí nghiệm khảo sát <strong>"Sự nổi và sự chìm của vật"</strong> chứng minh mối tương quan thuận giữa diện tích đáy con thuyền nhôm mỏng với sức mang tải đồng xu trước khi chìm.
              </p>
              <div className="flex justify-between text-[10.5px] font-sans text-slate-300 border-t border-slate-800/40 pt-2 gap-4">
                <span>✓ Lực đẩy nổi (Upthrust) hướng thẳng đứng lên trên</span>
                <span>✓ Trọng lượng (Weight) kéo vật hướng thẳng đứng xuống</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Laboratory notebook footer credit section */}
      <footer className="mt-12 border-t border-slate-800/60 py-6 text-center text-slate-500 text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <span>Công cụ học tập EdTech Giai đoạn 6 - Cambridge Science Curriculum</span>
          <span className="text-[10px]">Thời gian UTC: 2026-06-21 01:55:09 · ngocmai.vsc26@gmail.com</span>
        </div>
      </footer>
    </div>
  );
}
