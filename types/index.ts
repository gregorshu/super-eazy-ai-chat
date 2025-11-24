export type Role = 'system' | 'user' | 'assistant';

export interface Message {
  id: string;
  chatId: string;
  role: Role;
  content: string;
  createdAt: number;
  edited?: boolean;
}

export interface Chat {
  id: string;
  userId: string;
  title: string;
  folderId?: string;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
}

export interface UserSettings {
  systemInstructions: string;
  templates: string[];
  apiKey?: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  settings: UserSettings;
}
