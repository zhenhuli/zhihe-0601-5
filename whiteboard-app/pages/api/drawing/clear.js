import { clearDrawingData, getHistoryVersion, getHistoryState } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    clearDrawingData()
    return res.status(200).json({ 
      success: true,
      historyVersion: getHistoryVersion(),
      historyState: getHistoryState()
    })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
