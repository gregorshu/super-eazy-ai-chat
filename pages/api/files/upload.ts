import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../lib/auth';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '2mb',
    },
  },
};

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

  const { name, content } = req.body || {};
  if (!name || !content) {
    res.status(400).json({ error: 'Missing file payload' });
    return;
  }

  const preview = typeof content === 'string' ? content.slice(0, 8000) : '';
  res.status(200).json({ attachment: `${name}: ${preview}` });
}
