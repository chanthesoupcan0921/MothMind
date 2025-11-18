export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
}

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  imageUrl?: string; // If the moth decides to send a picture
  timestamp: number;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isLampOn: boolean;
}

export enum MothMood {
  CALM = 'calm', // Dark mode, philosophical
  MANIC = 'manic', // Light mode, obsessed
}