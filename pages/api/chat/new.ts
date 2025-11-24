import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../lib/auth';
import { createChat } from '../../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const { title = 'New Chat', folderId } = req.body || {};
  const chat = createChat(auth.userId, title, folderId);
  res.status(201).json({ chat });
}
