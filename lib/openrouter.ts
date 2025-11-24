import { Message } from '../types';

interface CompletionOptions {
  model: string;
  apiKey?: string;
}

export async function fetchCompletion(messages: Message[], options: CompletionOptions) {
  const key = options.apiKey || process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error('Missing OpenRouter API key');
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': 'http://localhost',
      'X-Title': 'Super Eazy AI Chat',
    },
    body: JSON.stringify({
      model: options.model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter error: ${text}`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content || 'No response received.';
  return content as string;
}
