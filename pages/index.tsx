import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { Message } from '../types';

const defaultModels = [
  { id: 'openai/gpt-4', label: 'GPT-4' },
  { id: 'openai/gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  { id: 'anthropic/claude-3-sonnet', label: 'Claude 3 Sonnet' },
  { id: 'mistralai/mixtral-8x7b-instruct', label: 'Mixtral 8x7B' },
];

interface AuthProps {
  theme: string;
  onToggleTheme: () => void;
}

export default function Home({ theme, onToggleTheme }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [token, setToken] = useState('');
  const [user, setUser] = useState<any>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const [chats, setChats] = useState<any[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [currentChat, setCurrentChat] = useState<any | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [model, setModel] = useState(defaultModels[0].id);
  const [loading, setLoading] = useState(false);
  const [fileAttachment, setFileAttachment] = useState<string | null>(null);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [canvasText, setCanvasText] = useState('');
  const [canvasTarget, setCanvasTarget] = useState<Message | null>(null);
  const [settings, setSettings] = useState({ systemInstructions: 'You are a helpful assistant.', templates: ['Translate this text to French'], apiKey: '' });
  const [status, setStatus] = useState('');

  const authorizedFetch = async (url: string, options: RequestInit = {}) => {
    const headers = options.headers ? { ...(options.headers as Record<string, string>) } : {};
    headers.Authorization = `Bearer ${token}`;
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    return fetch(url, { ...options, headers });
  };

  const handleAuth = async () => {
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, username }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Unable to authenticate');
      return;
    }
    setToken(data.token);
    setUser(data.user);
    setSettings(data.user.settings);
    setStatus('');
  };

  const loadHistory = async () => {
    if (!token) return;
    const res = await authorizedFetch('/api/chat/history');
    if (!res.ok) return;
    const data = await res.json();
    setChats(data.chats);
    setFolders(data.folders);
  };

  const openChat = async (chat: any) => {
    setCurrentChat(chat);
    const res = await authorizedFetch(`/api/chat/${chat.id}/messages`);
    if (!res.ok) return;
    const data = await res.json();
    setMessages(data.messages);
  };

  useEffect(() => {
    loadHistory();
  }, [token]);

  const handleNewChat = async (folderId?: string) => {
    const res = await authorizedFetch('/api/chat/new', { method: 'POST', body: JSON.stringify({ title: 'New Chat', folderId }) });
    if (!res.ok) return;
    const data = await res.json();
    setChats((prev) => [...prev, data.chat]);
    setCurrentChat(data.chat);
    setMessages([]);
  };

  const handleSend = async () => {
    if (!currentChat || !input) return;
    setLoading(true);
    const res = await authorizedFetch('/api/chat/send', {
      method: 'POST',
      body: JSON.stringify({ chatId: currentChat.id, content: input, model, apiKeyOverride: settings.apiKey, attachments: fileAttachment, systemInstructions: settings.systemInstructions }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setStatus(data.error || 'Failed to send');
      return;
    }
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), chatId: currentChat.id, role: 'user', content: input, createdAt: Date.now() }, data.message]);
    setInput('');
    setFileAttachment(null);
  };

  const handleFileUpload = async (file: File) => {
    const text = await file.text();
    const res = await authorizedFetch('/api/files/upload', { method: 'POST', body: JSON.stringify({ name: file.name, content: text }) });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'File upload failed');
      return;
    }
    setFileAttachment(data.attachment);
  };

  const startCanvas = (message: Message) => {
    setCanvasText(message.content);
    setCanvasTarget(message);
    setCanvasOpen(true);
  };

  const applyCanvas = () => {
    if (canvasTarget) {
      setMessages((prev) => prev.map((m) => (m.id === canvasTarget.id ? { ...m, content: canvasText, edited: true } : m)));
    } else {
      setInput(canvasText);
    }
    setCanvasOpen(false);
    setCanvasTarget(null);
  };

  const addTemplateToInput = (template: string) => {
    setInput((prev) => `${prev}\n${template}`);
  };

  const groupedChats = useMemo(() => {
    const grouped: Record<string, any[]> = {};
    chats.forEach((chat) => {
      const key = chat.folderId || 'root';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(chat);
    });
    return grouped;
  }, [chats]);

  const selectedFolderName = (folderId?: string) => folders.find((f) => f.id === folderId)?.name || 'Unfiled';

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Head>
        <title>Super Eazy AI Chat</title>
      </Head>
      <div className="flex h-screen">
        <aside className="w-72 border-r border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Chats</h2>
            <button onClick={onToggleTheme} className="rounded border px-2 py-1 text-sm border-gray-200 dark:border-gray-700">{theme === 'dark' ? 'Light' : 'Dark'}</button>
          </div>
          {!token ? (
            <div className="space-y-2">
              <div className="flex space-x-2 text-sm">
                <button className={`px-2 py-1 rounded ${authMode === 'login' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-800'}`} onClick={() => setAuthMode('login')}>
                  Login
                </button>
                <button className={`px-2 py-1 rounded ${authMode === 'signup' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-800'}`} onClick={() => setAuthMode('signup')}>
                  Signup
                </button>
              </div>
              <input className="w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              {authMode === 'signup' && <input className="w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />}
              <input type="password" className="w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button onClick={handleAuth} className="w-full rounded bg-blue-600 px-3 py-2 text-white">{authMode === 'login' ? 'Login' : 'Create Account'}</button>
              {status && <p className="text-xs text-red-500">{status}</p>}
            </div>
          ) : (
            <div className="space-y-3">
              <button onClick={() => handleNewChat()} className="w-full rounded bg-blue-600 px-3 py-2 text-white">New Chat</button>
              <div className="space-y-2">
                {folders.map((folder) => (
                  <div key={folder.id} className="rounded border border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between bg-gray-50 px-2 py-1 text-sm font-semibold dark:bg-gray-800">
                      <span>{folder.name}</span>
                      <button className="text-xs text-red-500" onClick={async () => {
                        await authorizedFetch('/api/folder', { method: 'DELETE', body: JSON.stringify({ id: folder.id }) });
                        loadHistory();
                      }}>
                        Delete
                      </button>
                    </div>
                    <div className="space-y-1 p-2">
                      {(groupedChats[folder.id] || []).map((chat) => (
                        <button key={chat.id} onClick={() => openChat(chat)} className={`block w-full rounded px-2 py-1 text-left text-sm ${currentChat?.id === chat.id ? 'bg-blue-100 dark:bg-blue-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                          {chat.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="rounded border border-dashed border-gray-300 p-2 text-sm dark:border-gray-800">
                  <button onClick={() => handleNewChat(undefined)} className="text-blue-600">Unfiled chats ({groupedChats['root']?.length || 0})</button>
                  <div className="space-y-1 mt-2">
                    {(groupedChats['root'] || []).map((chat) => (
                      <button key={chat.id} onClick={() => openChat(chat)} className={`block w-full rounded px-2 py-1 text-left text-sm ${currentChat?.id === chat.id ? 'bg-blue-100 dark:bg-blue-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                        {chat.title}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={async () => {
                  const name = prompt('Folder name') || 'New Folder';
                  await authorizedFetch('/api/folder', { method: 'POST', body: JSON.stringify({ name }) });
                  loadHistory();
                }} className="w-full rounded border border-gray-300 px-2 py-2 text-sm dark:border-gray-700">
                  + Add Folder
                </button>
              </div>
            </div>
          )}
        </aside>
        <main className="flex flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-900">
            <div>
              <h1 className="text-xl font-semibold">Super Eazy AI Chat</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">ChatGPT-like interface with OpenRouter</p>
            </div>
            {user && <div className="text-sm">Signed in as <span className="font-semibold">{user.username || user.email}</span></div>}
          </header>
          <div className="flex flex-1 overflow-hidden">
            <section className="flex-1 overflow-y-auto p-6 space-y-4">
              {!currentChat && <p className="text-sm text-gray-500">Select or create a chat to begin.</p>}
              {messages.map((message) => (
                <div key={message.id} className={`rounded border p-3 text-sm shadow-sm dark:border-gray-800 ${message.role === 'user' ? 'bg-blue-50 dark:bg-blue-950 border-blue-100' : 'bg-white dark:bg-gray-900'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold capitalize">{message.role}</span>
                    {message.role === 'assistant' && (
                      <button className="text-xs text-blue-600" onClick={() => startCanvas(message)}>
                        Edit in Canvas
                      </button>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.edited && <p className="text-xs text-amber-500">Edited</p>}
                </div>
              ))}
              {fileAttachment && (
                <div className="rounded border border-dashed border-gray-300 p-3 text-xs text-gray-700 dark:border-gray-700 dark:text-gray-300">
                  Attached: {fileAttachment.slice(0, 120)}...
                </div>
              )}
            </section>
            <aside className="w-80 border-l border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 overflow-y-auto space-y-3">
              <div>
                <h3 className="text-sm font-semibold">Settings</h3>
                <textarea className="mt-2 w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" rows={3} value={settings.systemInstructions} onChange={(e) => setSettings({ ...settings, systemInstructions: e.target.value })} />
                <input className="mt-2 w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" placeholder="Custom API Key (optional)" value={settings.apiKey} onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })} />
                <button onClick={async () => {
                  const res = await authorizedFetch('/api/settings', { method: 'PATCH', body: JSON.stringify(settings) });
                  if (res.ok) setStatus('Settings saved');
                }} className="mt-2 rounded bg-blue-600 px-3 py-2 text-white text-sm">Save</button>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Prompt Templates</h3>
                <div className="space-y-1 mt-1">
                  {settings.templates.map((tpl, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded border px-2 py-1 text-xs dark:border-gray-700">
                      <span>{tpl}</span>
                      <button className="text-blue-600" onClick={() => addTemplateToInput(tpl)}>Use</button>
                    </div>
                  ))}
                </div>
                <button className="mt-2 w-full rounded border border-dashed border-gray-300 px-2 py-1 text-xs dark:border-gray-700" onClick={() => {
                  const tpl = prompt('New template');
                  if (tpl) setSettings((prev) => ({ ...prev, templates: [...prev.templates, tpl] }));
                }}>
                  + Add Template
                </button>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Model</h3>
                <select className="mt-1 w-full rounded border p-2 text-sm dark:bg-gray-800 dark:border-gray-700" value={model} onChange={(e) => setModel(e.target.value)}>
                  {defaultModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Attachments</h3>
                <input type="file" className="text-xs" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }} />
              </div>
            </aside>
          </div>
          <footer className="border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-900">
            {status && <p className="text-xs text-red-500">{status}</p>}
            <div className="flex items-end space-x-3">
              <textarea className="flex-1 rounded border p-3 text-sm dark:bg-gray-800 dark:border-gray-700" rows={2} placeholder="Send a message" value={input} onChange={(e) => setInput(e.target.value)} />
              <button disabled={loading} onClick={handleSend} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{loading ? 'Sending...' : 'Send'}</button>
            </div>
            <div className="mt-2 flex items-center space-x-2 text-xs text-gray-500">
              <button onClick={() => setCanvasOpen(true)} className="rounded border px-2 py-1 dark:border-gray-700">Open Canvas</button>
              {currentChat && <span className="text-gray-400">Current folder: {selectedFolderName(currentChat.folderId)}</span>}
            </div>
          </footer>
        </main>
      </div>

      {canvasOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl rounded bg-white p-4 shadow-lg dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Canvas Editor</h3>
              <button onClick={() => setCanvasOpen(false)} className="text-sm text-gray-500">Close</button>
            </div>
            <textarea className="mt-3 w-full rounded border p-3 text-sm dark:bg-gray-800 dark:border-gray-700" rows={10} value={canvasText} onChange={(e) => setCanvasText(e.target.value)} />
            <div className="mt-2 flex justify-end space-x-2">
              <button onClick={() => setCanvasOpen(false)} className="rounded border px-3 py-2 text-sm dark:border-gray-700">Cancel</button>
              <button onClick={applyCanvas} className="rounded bg-blue-600 px-3 py-2 text-white text-sm">Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
