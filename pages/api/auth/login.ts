import type { NextApiRequest, NextApiResponse } from 'next';
import { signToken } from '../../../lib/auth';
import { validateUser } from '../../../lib/store';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { email, password } = req.body || {};
  if (!email || !password) {
    res.status(400).json({ error: 'Missing fields' });
    return;
  }

  const user = await validateUser(email, password);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email });
  res.status(200).json({ token, user: { id: user.id, email: user.email, username: user.username, settings: user.settings } });
}
