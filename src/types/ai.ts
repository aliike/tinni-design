/**
 * AI entegrasyon tip tanımları.
 * Gemini render ve kitchen analyzer için.
 */

export interface AIModel {
  id: string;
  label: string;
}

export interface RenderState {
  apiKey: string;
  chatHistory: ChatMessage[];
  isGenerating: boolean;
  lastResultBase64: string | null;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: ChatPart[];
}

export interface ChatPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}
