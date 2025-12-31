
export enum Language {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  MARATHI = 'Marathi'
}

export enum Context {
  PERSONAL = 'Personal / Paperwork / Banking',
  CAREER = 'Career / Education Opportunities',
  BUSINESS = 'Business / Work Decisions',
  GENERAL = 'General Consultation / Advice'
}

export type ViewType = 'dashboard' | 'strategy' | 'history' | 'resources';

export interface Step {
  action: string;
  priority: number;
  details: string;
}

export interface AnalysisResult {
  category: Context;
  visualData?: string; // Base64 image data from Gemini
  understand: {
    summary: string;
    criticalPoints: string[];
    risks: string[];
  };
  grow: {
    opportunity: string;
    growthFactors: string[];
    strategicInsight: string;
  };
  act: {
    prioritySteps: Step[];
  };
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  input: string;
  result: AnalysisResult;
}

export interface AppState {
  isLoading: boolean;
  error: string | null;
  result: AnalysisResult | null;
  language: Language;
  history: HistoryItem[];
  activeView: ViewType;
}
