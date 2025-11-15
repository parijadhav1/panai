
export interface AnalysisResult {
  verdict: 'Authentic Image' | 'Likely Deepfake' | 'Authentic Video' | 'Likely Deepfake Video' | string;
  confidence: number;
  reasoning: string;
  manipulations: string;
}

export interface AnalysisHistoryItem {
  id: string;
  userEmail: string;
  type: 'image' | 'video';
  previewUrl: string;
  result: AnalysisResult;
  date: string;
}

export interface LoginRecord {
  userEmail: string;
  loginDate: string;
}
