import { getDrawingData, addDrawingData, getClearVersion, getHistoryVersion, getHistoryState, getDrawingDataLength } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'GET') {
    const since = parseInt(req.query.since || '0')
    const data = getDrawingData(since)
    return res.status(200).json({ 
      data, 
      clearVersion: getClearVersion(),
      historyVersion: getHistoryVersion(),
      historyState: getHistoryState(),
      totalLength: getDrawingDataLength()
    })
  }

  if (req.method === 'POST') {
    const { data } = req.body
    if (data && Array.isArray(data)) {
      addDrawingData(data)
    }
    return res.status(200).json({ 
      success: true,
      historyVersion: getHistoryVersion(),
      historyState: getHistoryState()
    })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
