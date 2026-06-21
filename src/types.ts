export type VariableType = 'independent' | 'dependent' | 'control';

export interface VariableItem {
  id: string;
  name: string;
  type: VariableType;
  unit?: string;
  controlMethod?: string;
  checked?: boolean; // Track check state
}

export interface SafetyCheckItem {
  id: string;
  riskDescription: string;
  mitigationPlan: string;
  acknowledged: boolean;
}

export interface DataTableRow {
  id: string;
  baseArea: number; // Independent variable: Area in cm²
  trial1: number | ''; // Trial 1 count
  trial2: number | ''; // Trial 2 count
  average: number | null; // Calculated average
  status: 'floating' | 'sunk' | null;
}

export type TrendSelectorType = 'positive' | 'negative' | 'no_trend';

export interface JournalState {
  id: string;
  title: string;
  scientificQuestion: string;
  hypothesis: string;
  variables: VariableItem[];
  safetyChecks: SafetyCheckItem[];
  dataTable: DataTableRow[];
  showLineOfBestFit: boolean;
  selectedTrend: TrendSelectorType | null;
  conclusionText: string;
  isPredictionCorrect: boolean | null;
  improvementsSuggested: string;
  submitted: boolean;
  score: number | null;
  teacherFeedback: string | null;
  isSafetyUnlocked: boolean;
}
