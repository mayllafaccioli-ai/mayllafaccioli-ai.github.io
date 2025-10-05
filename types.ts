
export interface Analysis {
  productName: string;
  sellingPoint: string;
  targetAudience: string;
  scenario: string;
  cameraSetup: string;
  outfit: string;
}

export interface Scene {
  sceneNumber: number;
  type: string;
  duration: number;
  scriptLine: string;
  veo3Prompt: string;
  scenarioPrompt: string;
  framePrompt: string;
}

export interface GeneratedScript {
  analysis: Analysis;
  scenes: Scene[];
}

export type AppStep =
  | 'upload_product'
  | 'confirm_product'
  | 'upload_influencer'
  | 'confirm_influencer'
  | 'select_commercial_style'
  | 'select_filming_style'
  | 'generating'
  | 'results';

export type CommercialStyle = 'Profissional' | 'Caseiro';
export type FilmingStyle = 'Selfie' | 'Alguém filmando' | 'Tripe' | 'Selfie + Alguém filmando';
