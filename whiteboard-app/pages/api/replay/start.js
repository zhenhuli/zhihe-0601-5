import { startReplay, getClearVersion } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { recordingId, speed } = req.body
    if (!recordingId) {
      return res.status(400).json({ error: 'recordingId is required' })
    }
    const result = startReplay(recordingId, speed || 1)
    return res.status(200).json({
      ...result,
      clearVersion: getClearVersion()
    })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
