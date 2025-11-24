import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '../../../lib/auth';
import { deleteFolder, listFolders, upsertFolder } from '../../../lib/store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const auth = verifyRequest(req);
  if (!auth) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (req.method === 'POST') {
    const { name } = req.body || {};
    const folder = upsertFolder(auth.userId, name || 'New Folder');
    res.status(201).json({ folder });
    return;
  }

  if (req.method === 'GET') {
    const folders = listFolders(auth.userId);
    res.status(200).json({ folders });
    return;
  }

  if (req.method === 'DELETE') {
    const { id } = req.body || {};
    const removed = deleteFolder(id, auth.userId);
    if (!removed) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }
    res.status(204).end();
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
