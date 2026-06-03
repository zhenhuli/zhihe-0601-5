import { startRecording } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { recordingId } = req.body
    if (!recordingId) {
      return res.status(400).json({ error: 'recordingId is required' })
    }
    const result = startRecording(recordingId)
    return res.status(200).json(result)
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
