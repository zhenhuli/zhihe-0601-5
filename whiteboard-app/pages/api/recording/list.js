import { listRecordings } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'GET') {
    const recordings = listRecordings()
    return res.status(200).json({ recordings })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
