import { updateUserPosition, getUserPositions, setUserDrawingState, addPreviewPoint, getDrawingUsers } from '../../../lib/store'

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { userId, x, y, color, isDrawing, size } = req.body
    
    if (userId === undefined) {
      return res.status(400).json({ error: 'userId is required' })
    }
    
    updateUserPosition(userId, x, y, color)
    
    if (isDrawing !== undefined && size !== undefined) {
      if (isDrawing) {
        const wasDrawing = req.body.wasDrawing
        if (!wasDrawing) {
          setUserDrawingState(userId, true, x, y, color, size)
        } else {
          addPreviewPoint(userId, x, y)
        }
      } else {
        setUserDrawingState(userId, false)
      }
    }
    
    return res.status(200).json({ success: true })
  }
  
  if (req.method === 'GET') {
    const excludeUserId = req.query.exclude
    const positions = getUserPositions(excludeUserId)
    const drawingUsers = getDrawingUsers(excludeUserId)
    return res.status(200).json({ positions, drawingUsers })
  }
  
  return res.status(405).json({ error: 'Method not allowed' })
}
