import { replayStep, getClearVersion } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const result = replayStep()
    return res.status(200).json({
      ...result,
      clearVersion: getClearVersion()
    })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
