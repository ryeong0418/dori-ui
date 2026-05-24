export interface Message {
  id: string;
  sender: 'dori' | 'user' | 'system';
  text: string;
  timestamp: string;
}

export type AppPhase = 'onboarding' | 'egg_care' | 'hatching' | 'user_naming' | 'chat_main';

export interface AlertReport {
  id: string;
  timestamp: string;
  messageSnippet: string;
  category: string; // '갈등/싸움' | '슬픔/우울' | '위험/사고' | '기타'
  description: string;
  status: 'pending' | 'reviewed';
}

export interface CharacterConfig {
  doriName: string;
  userName: string;
  guardianEmail: string;
}
