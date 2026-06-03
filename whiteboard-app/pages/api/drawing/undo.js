import { undo, getHistoryState, getHistoryVersion, getClearVersion } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const result = undo()
    return res.status(200).json({
      ...result,
      historyState: getHistoryState(),
      clearVersion: getClearVersion()
    })
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      historyState: getHistoryState(),
      historyVersion: getHistoryVersion()
    })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
