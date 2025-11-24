import type { NextApiRequest, NextApiResponse } from 'next';
import { createUser } from '../../../lib/store';
import { signToken } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { email, username, password } = req.body || {};
  if (!email || !username || !password) {
    res.status(400).json({ error: 'Missing fields' });
    return;
  }

  try {
    const user = await createUser(email, username, password);
    const token = signToken({ userId: user.id, email: user.email });
    res.status(201).json({ token, user: { id: user.id, email: user.email, username: user.username, settings: user.settings } });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Unable to create user' });
  }
}
