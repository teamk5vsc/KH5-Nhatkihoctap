import { useState, useRef, useEffect } from 'react';
import { DataTableRow } from '../types';
import { motion } from 'motion/react';
import { AlertCircle, Eye, EyeOff, Sparkles } from 'lucide-react';

interface ScatterPlotProps {
  data: DataTableRow[];
  showLineOfBestFit: boolean;
  onToggleLineOfBestFit: () => void;
  selectedTrend: 'positive' | 'negative' | 'no_trend' | null;
  onSelectTrend: (trend: 'positive' | 'negative' | 'no_trend') => void;
}

export default function ScatterPlot({
  data,
  showLineOfBestFit,
  onToggleLineOfBestFit,
  selectedTrend,
  onSelectTrend,
}: ScatterPlotProps) {
  const [hoveredPoint, setHoveredPoint] = useState<DataTableRow | null>(null);
  const [chartType, setChartType] = useState<'scatter' | 'line' | 'bar'>('scatter');
  const [anomalousId, setAnomalousId] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 500, height: 350 });
  const containerRef = useRef<HTMLDivElement>(null);

  // ResizeObserver for canvas container as per guidelines
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({
          width: Math.max(width, 300),
          height: Math.max(height, 280),
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Filter out points with valid computed average
  const validPoints = data.filter(
    (row) => row.average !== null && row.average !== undefined
  );

  // SVG Margin configuration
  const margin = { top: 30, right: 30, bottom: 50, left: 60 };
  const plotWidth = containerSize.width - margin.left - margin.right;
  const plotHeight = containerSize.height - margin.top - margin.bottom;

  // X scale: Area range (0 to 24 by default)
  const maxArea = Math.max(22, ...data.map((r) => r.baseArea || 0)) + 2;
  const minArea = 0;
  const xDomain = { min: minArea, max: maxArea };

  // Y scale: Coins range (0 to 18 by default)
  const maxCoins = Math.max(16, ...validPoints.map((r) => Number(r.average || 0))) + 2;
  const minCoins = 0;
  const yDomain = { min: minCoins, max: maxCoins };

  // Helper functions to map domain coordinates to SVG SVG pixels
  const getXPixel = (val: number) => {
    return margin.left + ((val - xDomain.min) / (xDomain.max - xDomain.min)) * plotWidth;
  };

  const getYPixel = (val: number) => {
    return margin.top + plotHeight - ((val - yDomain.min) / (yDomain.max - yDomain.min)) * plotHeight;
  };

  // Linear Regression (y = mx + c)
  let regression: { m: number; c: number; r2: number } | null = null;
  if (validPoints.length >= 2) {
    const n = validPoints.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    let sumY2 = 0;

    validPoints.forEach((p) => {
      const x = p.baseArea;
      const y = Number(p.average || 0);
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
      sumY2 += y * y;
    });

    const num = n * sumXY - sumX * sumY;
    const den = n * sumX2 - sumX * sumX;

    if (den !== 0) {
      const m = num / den;
      const c = (sumY - m * sumX) / n;

      // Calculate R2 correlation coefficient
      const numR = (n * sumXY - sumX * sumY);
      const denR = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
      const r2 = denR !== 0 ? Math.pow(numR / denR, 2) : 0;

      regression = { m, c, r2 };
    }
  }

  // Auto detect potential anomalous data points
  useEffect(() => {
    if (regression && validPoints.length >= 3) {
      // Find the point with highest deviation from the line of best fit
      let maxDev = 0;
      let worstPointId: string | null = null;

      validPoints.forEach((p) => {
        const x = p.baseArea;
        const yActual = Number(p.average || 0);
        const yExpected = regression!.m * x + regression!.c;
        const dev = Math.abs(yActual - yExpected);

        // Threshold is 1.8 coin deviation
        if (dev > maxDev && dev > 1.8) {
          maxDev = dev;
          worstPointId = p.id;
        }
      });

      setAnomalousId(worstPointId);
    } else {
      setAnomalousId(null);
    }
  }, [validPoints.length, regression]);

  // Construct ticks
  const xTicks = [];
  const xStep = 4;
  for (let i = xDomain.min; i <= xDomain.max; i += xStep) {
    xTicks.push(i);
  }

  const yTicks = [];
  const yStep = 2;
  for (let i = yDomain.min; i <= yDomain.max; i += yStep) {
    yTicks.push(i);
  }

  // Check custom correctness of student's trend selection
  // The true relationship is positive correlation (as baseArea increases, average coins carried increases)
  const isTrendCorrect = selectedTrend === 'positive';

  // Toggle point anomalous selection manually
  const [userAnomalousMarked, setUserAnomalousMarked] = useState<{ [key: string]: boolean }>({});
  const toggleUserAnomalous = (id: string) => {
    setUserAnomalousMarked((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden flex flex-col h-full text-white">
      {/* Visual Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-sans font-semibold text-base sm:text-lg text-teal-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse"></span>
            3. TRỰC QUAN HÓA SỐ LIỆU ({chartType === 'scatter' ? 'SCATTER GRAPH' : chartType === 'line' ? 'LINE CHART' : 'BAR CHART'})
          </h3>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">
            TWS Cambridge Stage 6 · Trực quan hóa dữ liệu đo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Chart Type Tabs */}
          <div className="flex gap-1 bg-slate-950/65 p-1 rounded-xl border border-slate-800/80">
            {(['scatter', 'line', 'bar'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  chartType === type
                    ? 'bg-teal-500 text-slate-950 font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type === 'scatter' ? 'Phân tán' : type === 'line' ? 'Đường' : 'Cột'}
              </button>
            ))}
          </div>

          {/* Toggle Line of Best Fit */}
          {chartType !== 'bar' && (
            <button
              onClick={onToggleLineOfBestFit}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-sans text-xs font-semibold cursor-pointer transition-all duration-300 ${
                showLineOfBestFit
                  ? 'bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/25 hover:bg-teal-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              {showLineOfBestFit ? <Eye size={14} /> : <EyeOff size={14} />}
              Đường phù hợp nhất
            </button>
          )}
        </div>
      </div>

      {/* SVG Canvas Scatter Area */}
      <div
        ref={containerRef}
        className="relative bg-slate-950/80 rounded-xl border border-slate-800/80 p-2 flex-grow min-h-[300px] select-none shadow-inner"
      >
        <svg width={containerSize.width} height={containerSize.height} className="overflow-visible">
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="lineChartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="lineGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          {/* Main Grids & Ticks */}
          <g className="text-slate-700 font-mono text-[10px]">
            {/* Draw Horizontal Grid Lines */}
            {yTicks.map((tick) => {
              const yPos = getYPixel(tick);
              return (
                <g key={`y-grid-${tick}`}>
                  <line
                    x1={margin.left}
                    y1={yPos}
                    x2={margin.left + plotWidth}
                    y2={yPos}
                    stroke="rgba(51, 65, 85, 0.3)"
                    strokeDasharray="2 4"
                  />
                  <text x={margin.left - 12} y={yPos + 4} textAnchor="end" className="fill-slate-400">
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Draw Vertical Grid Lines */}
            {xTicks.map((tick) => {
              const xPos = getXPixel(tick);
              return (
                <g key={`x-grid-${tick}`}>
                  <line
                    x1={xPos}
                    y1={margin.top}
                    x2={xPos}
                    y2={margin.top + plotHeight}
                    stroke="rgba(51, 65, 85, 0.3)"
                    strokeDasharray="2 4"
                  />
                  <text x={xPos} y={margin.top + plotHeight + 15} textAnchor="middle" className="fill-slate-400">
                    {tick}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Plot Axes */}
          <line
            x1={margin.left}
            y1={margin.top + plotHeight}
            x2={margin.left + plotWidth}
            y2={margin.top + plotHeight}
            stroke="#475569"
            strokeWidth="1.5"
          />
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={margin.top + plotHeight}
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Dynamic regression line (Line of best fit) */}
          {showLineOfBestFit && regression && validPoints.length >= 2 && (
            <g>
              {/* Calculate end positions within the domain range */}
              {(() => {
                const xStartVal = 0;
                const yStartVal = regression.m * xStartVal + regression.c;
                const xEndVal = xDomain.max - 2;
                const yEndVal = regression.m * xEndVal + regression.c;

                const x1Pixel = getXPixel(xStartVal);
                const y1Pixel = getYPixel(Math.max(0, yStartVal));
                const x2Pixel = getXPixel(xEndVal);
                const y2Pixel = getYPixel(Math.max(0, yEndVal));

                return (
                  <>
                    {/* Pulsing glow underlay */}
                    <motion.line
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1 }}
                      x1={x1Pixel}
                      y1={y1Pixel}
                      x2={x2Pixel}
                      y2={y2Pixel}
                      stroke="#14b8a6"
                      strokeWidth="6"
                      strokeOpacity="0.2"
                      strokeLinecap="round"
                    />
                    {/* Actual trendline line */}
                    <motion.line
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                      x1={x1Pixel}
                      y1={y1Pixel}
                      x2={x2Pixel}
                      y2={y2Pixel}
                      stroke="url(#lineGlow)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </>
                );
              })()}
            </g>
          )}

          {/* SVG Bar Chart Drawing */}
          {chartType === 'bar' && validPoints.map((point) => {
            const xVal = point.baseArea;
            const yVal = Number(point.average || 0);
            const xPixel = getXPixel(xVal);
            const yPixel = getYPixel(yVal);
            const barWidth = Math.min(28, plotWidth / (data.length * 1.5));
            const barHeight = margin.top + plotHeight - yPixel;
            return (
              <motion.rect
                key={`bar-${point.id}`}
                initial={{ height: 0, y: margin.top + plotHeight }}
                animate={{ height: Math.max(0, barHeight), y: yPixel }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                x={xPixel - barWidth / 2}
                width={barWidth}
                fill="url(#barGradient)"
                rx={3}
                opacity="0.8"
              />
            );
          })}

          {/* SVG Line Chart Drawing */}
          {chartType === 'line' && (() => {
            const sortedPoints = [...validPoints].sort((a, b) => a.baseArea - b.baseArea);
            if (sortedPoints.length < 2) return null;
            const pointsStr = sortedPoints
              .map((p) => `${getXPixel(p.baseArea)},${getYPixel(Number(p.average || 0))}`)
              .join(' ');
            return (
              <motion.polyline
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
                points={pointsStr}
                fill="none"
                stroke="url(#lineChartGradient)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })()}

          {/* Plot Data points (Red Crosses matching specs) */}
          {validPoints.map((point) => {
            const xVal = point.baseArea;
            const yVal = Number(point.average || 0);
            const xPixel = getXPixel(xVal);
            const yPixel = getYPixel(yVal);

            // Is flagged anomalous automatically or manually
            const isAnomalous = point.id === anomalousId || userAnomalousMarked[point.id];

            return (
              <g
                key={`point-${point.id}`}
                onClick={() => toggleUserAnomalous(point.id)}
                className="cursor-pointer group"
                onMouseEnter={() => setHoveredPoint(point)}
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Circular hover/click target (Invisible) */}
                <circle cx={xPixel} cy={yPixel} r="16" fill="transparent" />

                {/* Highlight anomalous background circle */}
                {isAnomalous && (
                  <circle
                    cx={xPixel}
                    cy={yPixel}
                    r="12"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                    className="animate-spin"
                    style={{ transformOrigin: `${xPixel}px ${yPixel}px`, animationDuration: '4s' }}
                  />
                )}

                {/* Hover pulsing halo */}
                <circle
                  cx={xPixel}
                  cy={yPixel}
                  r="10"
                  fill="#ef4444"
                  fillOpacity="0"
                  className="group-hover:fill-opacity-10 group-hover:scale-150 transition-all duration-300"
                  style={{ transformOrigin: `${xPixel}px ${yPixel}px` }}
                />

                {/* Standard Red Cross (X) Marks as per specification */}
                <g stroke={isAnomalous ? '#f97316' : '#ef4444'} strokeWidth="2.5" strokeLinecap="round">
                  <line x1={xPixel - 6} y1={yPixel - 6} x2={xPixel + 6} y2={yPixel + 6} />
                  <line x1={xPixel + 6} y1={yPixel - 6} x2={xPixel - 6} y2={yPixel + 6} />
                </g>

                {/* Micro tooltip point dot */}
                <circle cx={xPixel} cy={yPixel} r="2.5" fill="#ffffff" />
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Indicator */}
        {hoveredPoint && (
          <div
            className="absolute z-10 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 shadow-xl pointer-events-none"
            style={{
              left: `${Math.min(containerSize.width - 150, getXPixel(hoveredPoint.baseArea) + 10)}px`,
              top: `${Math.max(10, getYPixel(Number(hoveredPoint.average || 0)) - 60)}px`,
            }}
          >
            <div className="font-semibold text-teal-300 font-sans border-b border-slate-700 pb-1 mb-1">
              Diện tích: {hoveredPoint.baseArea} cm²
            </div>
            <div className="grid grid-cols-2 gap-x-2 font-mono text-[11px] text-slate-300">
              <span>Trial 1:</span>
              <span className="text-right text-white font-semibold">{hoveredPoint.trial1}</span>
              <span>Trial 2:</span>
              <span className="text-right text-white font-semibold">{hoveredPoint.trial2}</span>
              <span className="text-teal-400">Trung bình:</span>
              <span className="text-right text-teal-400 font-bold">{hoveredPoint.average}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1 italic leading-none">
              Click để bật/tắt đánh dấu điểm bất thường
            </div>
          </div>
        )}

        {/* Alert on Anomalous item */}
        {anomalousId && (
          <div className="absolute bottom-3 left-4 right-4 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2 flex items-center gap-2 text-amber-200 text-xs">
            <AlertCircle size={14} className="text-amber-400 animate-bounce shrink-0" />
            <span className="leading-tight font-sans">
              Phát hiện điểm đo lệch cao (cm²:{' '}
              {data.find((d) => d.id === anomalousId)?.baseArea}). Nhấp vào điểm để thảo luận/đo lại.
            </span>
          </div>
        )}

        {/* Empty placeholder */}
        {validPoints.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-center p-4">
            <Sparkles size={24} className="text-slate-600 mb-2 animate-pulse" />
            <p className="font-sans text-sm font-medium">Chưa có số liệu đo đạc nào</p>
            <p className="font-sans text-xs max-w-xs mt-1">
              Vui lòng hoàn thành cam kết an toàn ở Bước 2 và nhập số liệu vào bảng để vẽ đồ thị tự động!
            </p>
          </div>
        )}
      </div>

      {/* Axis Titles */}
      <div className="flex justify-between items-center text-slate-400 text-xs font-mono mt-2">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-0.5 bg-slate-500"></span>
          Trục hoành (X): Diện tích đáy (cm²)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-0.5 h-2.5 bg-slate-500"></span>
          Trục tung (Y): Số đồng xu trung bình trước khi chìm
        </span>
      </div>

      {/* Section 4: Trend selection matching spec */}
      <div className="mt-5 bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 flex flex-col gap-3">
        <div>
          <h4 className="text-slate-200 text-xs font-semibold font-sans tracking-wide uppercase">
            NHẬN DIỆN MẪU HÌNH & XU HƯỚNG ĐỒ THỊ (Cambridge 6TWSa.02)
          </h4>
          <p className="text-slate-400 text-xs font-sans mt-0.5 leading-snug">
            Em có nhận xét gì về xu hướng thay đổi trên biểu đồ?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Positive Trend Option */}
          <button
            onClick={() => onSelectTrend('positive')}
            className={`border rounded-xl p-2.5 cursor-pointer text-left transition-all duration-300 relative overflow-hidden ${
              selectedTrend === 'positive'
                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 text-slate-400'
            }`}
          >
            <div className="font-sans font-semibold text-xs text-white">Xu hướng Dương (Positive)</div>
            <div className="text-[10px] mt-0.5 leading-tight">Khi X tăng thì Y tăng (Diện tích lớn, chở nhiều)</div>
            {selectedTrend === 'positive' && (
              <div className="absolute right-1 bottom-1 text-[10px] bg-emerald-500 text-emerald-950 px-1 rounded font-bold">
                ✓ Chọn
              </div>
            )}
          </button>

          {/* Negative Trend Option */}
          <button
            onClick={() => onSelectTrend('negative')}
            className={`border rounded-xl p-2.5 cursor-pointer text-left transition-all duration-300 relative overflow-hidden ${
              selectedTrend === 'negative'
                ? 'border-red-500 bg-red-500/10 text-red-300'
                : 'border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 text-slate-400'
            }`}
          >
            <div className="font-sans font-semibold text-xs text-white">Xu hướng Âm (Negative)</div>
            <div className="text-[10px] mt-0.5 leading-tight">Khi X tăng thì Y giảm (Tỉ lệ nghịch)</div>
            {selectedTrend === 'negative' && (
              <div className="absolute right-1 bottom-1 text-[10px] bg-red-500 text-slate-950 px-1 rounded font-bold">
                ✓ Chọn
              </div>
            )}
          </button>

          {/* No Trend Option */}
          <button
            onClick={() => onSelectTrend('no_trend')}
            className={`border rounded-xl p-2.5 cursor-pointer text-left transition-all duration-300 relative overflow-hidden ${
              selectedTrend === 'no_trend'
                ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                : 'border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 text-slate-400'
            }`}
          >
            <div className="font-sans font-semibold text-xs text-white">Không có xu hướng (No Trend)</div>
            <div className="text-[10px] mt-0.5 leading-tight">Các điểm nằm rải rác, không liên quan</div>
            {selectedTrend === 'no_trend' && (
              <div className="absolute right-1 bottom-1 text-[10px] bg-amber-500 text-amber-950 px-1 rounded font-bold">
                ✓ Chọn
              </div>
            )}
          </button>
        </div>

        {/* Feedback Area */}
        {selectedTrend && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-xs p-2 rounded-lg font-sans flex items-center gap-1.5 leading-snug ${
              isTrendCorrect ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'
            }`}
          >
            {isTrendCorrect ? (
              <>
                <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <span>
                  <strong>Đúng rồi!</strong> Đồ thị hiển thị mối quan hệ tuyến tính cùng tăng. Diện tích đáy thuyền
                  càng lớn thì thể tích thuyền lớn hơn, đẩy nước nhiều hơn (lực đẩy nổi lớn hơn) dẫn đến thuyền chịu được
                  trọng lượng lớn hơn !
                </span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>
                  <strong>Chưa chính xác:</strong> Thử kiểm định lại xem nhé. Khi diện tích đáy thuyền nhôm tăng lên từ
                  4cm² đến 20cm², số đồng xu trung bình mang được tăng dần hay giảm dần? Hãy suy nghĩ kỹ và chọn lại.
                </span>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
