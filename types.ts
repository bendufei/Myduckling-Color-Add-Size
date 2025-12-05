export interface Dimension {
  id: string;
  label: string;
  type: 'vertical' | 'horizontal' | 'diagonal';
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  length: number; // percentage 0-100 (visual length of the line)
  rotation?: number; // degrees, for diagonal lines
}

export enum EditorTab {
  UPLOAD = 'UPLOAD',
  AI_EDIT = 'AI_EDIT',
  DIMENSIONS = 'DIMENSIONS',
}

export interface GeneratedImage {
  data: string; // base64
  mimeType: string;
}