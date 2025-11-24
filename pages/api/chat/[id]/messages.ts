import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../../lib/auth';
import { listMessages } from '../../../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const chatId = req.query.id as string;
  const messages = listMessages(chatId, auth.userId);
  res.status(200).json({ messages });
}
