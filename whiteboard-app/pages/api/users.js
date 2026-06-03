import { getUserCount, joinUser, leaveUser } from '../../lib/store'

export default function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ count: getUserCount() })
  }

  if (req.method === 'POST') {
    if (req.query.join) {
      const color = joinUser()
      return res.status(200).json({ count: getUserCount(), color })
    } else if (req.query.leave) {
      const userId = req.query.userId
      leaveUser(userId)
    }
    return res.status(200).json({ count: getUserCount() })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
