import { getRecording, deleteRecording } from '../../../lib/store'

export default function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    const result = getRecording(id)
    return res.status(200).json(result)
  }

  if (req.method === 'DELETE') {
    const result = deleteRecording(id)
    return res.status(200).json(result)
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
