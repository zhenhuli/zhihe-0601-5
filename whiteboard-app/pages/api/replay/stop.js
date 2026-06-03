import { stopReplay } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const result = stopReplay()
    return res.status(200).json(result)
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
