import bcrypt from 'bcryptjs';
import { Chat, Folder, Message, User } from '../types';

const users: User[] = [];
const chats: Chat[] = [];
const messages: Message[] = [];
const folders: Folder[] = [];

function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function getUserByEmail(email: string) {
  return users.find((u) => u.email === email);
}

export async function createUser(email: string, username: string, password: string) {
  const existing = getUserByEmail(email);
  if (existing) {
    throw new Error('Email already registered');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: createId('user'),
    email,
    username,
    passwordHash,
    settings: {
      systemInstructions: 'You are a helpful assistant.',
      templates: ['Translate this text to French', 'Write a concise summary'],
    },
  };
  users.push(user);
  return user;
}

export async function validateUser(email: string, password: string) {
  const user = getUserByEmail(email);
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  return valid ? user : null;
}

export function getUser(id: string) {
  return users.find((u) => u.id === id) || null;
}

export function createChat(userId: string, title: string, folderId?: string) {
  const chat: Chat = { id: createId('chat'), userId, title, folderId };
  chats.push(chat);
  return chat;
}

export function listChats(userId: string) {
  return chats.filter((c) => c.userId === userId);
}

export function updateChatTitle(chatId: string, userId: string, title: string) {
  const chat = chats.find((c) => c.id === chatId && c.userId === userId);
  if (!chat) return null;
  chat.title = title;
  return chat;
}

export function deleteChat(chatId: string, userId: string) {
  const idx = chats.findIndex((c) => c.id === chatId && c.userId === userId);
  if (idx === -1) return false;
  chats.splice(idx, 1);
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].chatId === chatId) {
      messages.splice(i, 1);
    }
  }
  return true;
}

export function addMessage(chatId: string, role: Message['role'], content: string) {
  const message: Message = {
    id: createId('msg'),
    chatId,
    role,
    content,
    createdAt: Date.now(),
  };
  messages.push(message);
  return message;
}

export function listMessages(chatId: string, userId: string) {
  const chat = chats.find((c) => c.id === chatId && c.userId === userId);
  if (!chat) return [];
  return messages.filter((m) => m.chatId === chatId).sort((a, b) => a.createdAt - b.createdAt);
}

export function upsertFolder(userId: string, name: string) {
  const folder: Folder = { id: createId('folder'), userId, name };
  folders.push(folder);
  return folder;
}

export function listFolders(userId: string) {
  return folders.filter((f) => f.userId === userId);
}

export function deleteFolder(folderId: string, userId: string) {
  const idx = folders.findIndex((f) => f.id === folderId && f.userId === userId);
  if (idx === -1) return false;
  folders.splice(idx, 1);
  chats.forEach((c) => {
    if (c.folderId === folderId) {
      c.folderId = undefined;
    }
  });
  return true;
}

export function updateSettings(userId: string, settings: Partial<User['settings']>) {
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  user.settings = { ...user.settings, ...settings };
  return user.settings;
}
