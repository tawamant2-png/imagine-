export enum AppMode {
  CHAT = 'CHAT',
  VISION = 'VISION',
  IMAGE_GEN = 'IMAGE_GEN',
  TTS = 'TTS'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  image?: string; // For vision inputs or image generation outputs
  isError?: boolean;
}

export interface LatencyMetric {
  id: number;
  latencyMs: number;
  tokenCount: number; // Rough estimate
}

export interface AudioState {
  isPlaying: boolean;
  audioContext: AudioContext | null;
}
