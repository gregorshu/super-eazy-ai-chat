import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../../lib/auth';
import { updateChatTitle } from '../../../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const chatId = req.query.id as string;
  const { title } = req.body || {};
  const chat = updateChatTitle(chatId, auth.userId, title || 'Untitled');
  if (!chat) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }
  res.status(200).json({ chat });
}
