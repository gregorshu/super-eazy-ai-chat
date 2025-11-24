import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../../lib/auth';
import { deleteChat } from '../../../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const chatId = req.query.id as string;
  const removed = deleteChat(chatId, auth.userId);
  if (!removed) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }
  res.status(204).end();
}
