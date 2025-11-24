import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../lib/auth';
import { addMessage, getUser, listMessages } from '../../../lib/store';
import { fetchCompletion } from '../../../lib/openrouter';
import { Message } from '../../../types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { chatId, content, model, apiKeyOverride, attachments, systemInstructions } = req.body || {};
  if (!chatId || !content || !model) {
    res.status(400).json({ error: 'Missing chat parameters' });
    return;
  }

  const user = getUser(auth.userId);
  if (!user) {
    res.status(401).json({ error: 'Invalid user' });
    return;
  }

  const userMessage = addMessage(chatId, 'user', String(content));

  const history = listMessages(chatId, auth.userId);
  const baseMessages: Message[] = [...history];

  const systemMessage: Message = {
    id: 'system',
    chatId,
    role: 'system',
    content: systemInstructions || user.settings.systemInstructions,
    createdAt: Date.now(),
  };

  const attachmentMessage: Message | null = attachments
    ? {
        id: 'attachment',
        chatId,
        role: 'system',
        content: `The user provided the following context files: ${attachments}`,
        createdAt: Date.now(),
      }
    : null;

  const messagesToSend = [systemMessage, ...(attachmentMessage ? [attachmentMessage] : []), ...baseMessages, userMessage];

  try {
    const contentResponse = await fetchCompletion(messagesToSend, { model, apiKey: apiKeyOverride || user.settings.apiKey });
    const assistantMessage = addMessage(chatId, 'assistant', contentResponse);
    res.status(200).json({ message: assistantMessage });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to contact model' });
  }
}
