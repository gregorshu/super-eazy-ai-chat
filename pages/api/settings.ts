import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../lib/auth';
import { getUser, updateSettings } from '../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (req.method === 'GET') {
    const user = getUser(auth.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.status(200).json({ settings: user.settings });
    return;
  }

  if (req.method === 'PATCH') {
    const settings = updateSettings(auth.userId, req.body || {});
    if (!settings) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.status(200).json({ settings });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
