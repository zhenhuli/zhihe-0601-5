import { getReplayState } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'GET') {
    const state = getReplayState()
    return res.status(200).json({ state })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
