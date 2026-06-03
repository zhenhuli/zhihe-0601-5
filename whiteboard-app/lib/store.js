global.whiteboardData = global.whiteboardData || {}

const store = global.whiteboardData

store.users = store.users || {}
store.ownerId = store.ownerId || null
store.isLocked = store.isLocked || false
store.isDemoMode = store.isDemoMode || false

store.backgroundImage = store.backgroundImage || null
store.drawingData = store.drawingData || []
store.userHistories = store.userHistories || {}
store.userRedoStacks = store.userRedoStacks || {}
const MAX_USER_HISTORY = 20

store.messages = store.messages || []
const MAX_MESSAGES = 100

store.vote = store.vote || null
store.voteTimeout = store.voteTimeout || null
const VOTE_DURATION = 30000

store.userPositions = store.userPositions || {}
store.userDrawingStates = store.userDrawingStates || {}
store.previewStrokes = store.previewStrokes || {}

store.drawVersion = store.drawVersion || 0

const USER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#FF8C42', '#6C5CE7', '#A8E6CF', '#FFD93D'
]

const AVATARS = ['🐱', '🐶', '🐼', '🦊', '🐯', '🦁', '🐸', '🐵', '🐰', '🐻']

export function getNextColor(index) {
  return USER_COLORS[index % USER_COLORS.length]
}

export function getNextAvatar(index) {
  return AVATARS[index % AVATARS.length]
}

function broadcast(wss, message) {
  if (!wss) return
  const data = JSON.stringify(message)
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data)
    }
  })
}

function sendToUser(wss, userId, message) {
  if (!wss) return
  const data = JSON.stringify(message)
  wss.clients.forEach((client) => {
    if (client.readyState === 1 && client.userId === userId) {
      client.send(data)
    }
  })
}

export function addUser(userId, name, ws) {
  const userCount = Object.keys(store.users).length
  const color = getNextColor(userCount)
  const avatar = getNextAvatar(userCount)

  store.users[userId] = {
    id: userId,
    name: name || `用户${userCount + 1}`,
    color,
    avatar,
    joinedAt: Date.now(),
    isOnline: true,
    ws
  }

  if (!store.ownerId) {
    store.ownerId = userId
  }

  if (!store.userHistories[userId]) {
    store.userHistories[userId] = []
  }
  if (!store.userRedoStacks[userId]) {
    store.userRedoStacks[userId] = []
  }

  return store.users[userId]
}

export function removeUser(userId, wss) {
  const user = store.users[userId]
  if (!user) return

  if (store.vote && store.vote.candidateId === userId) {
    cancelVote()
  }

  delete store.users[userId]
  delete store.userPositions[userId]
  delete store.userDrawingStates[userId]
  delete store.previewStrokes[userId]

  if (store.ownerId === userId) {
    const remainingUsers = Object.keys(store.users)
    if (remainingUsers.length > 0) {
      store.ownerId = remainingUsers[0]
      broadcast(wss, {
        type: 'OWNER_CHANGED',
        ownerId: store.ownerId,
        user: store.users[store.ownerId]
      })
    } else {
      store.ownerId = null
      store.isLocked = false
      store.isDemoMode = false
      store.backgroundImage = null
      store.drawingData = []
      store.messages = []
      store.drawVersion++
    }
  }

  broadcast(wss, {
    type: 'USER_LEFT',
    userId,
    users: getPublicUsers(),
    ownerId: store.ownerId
  })
}

export function updateUserName(userId, name) {
  if (!store.users[userId]) return null
  store.users[userId].name = name
  return store.users[userId]
}

export function getPublicUsers() {
  return Object.values(store.users).map(u => ({
    id: u.id,
    name: u.name,
    color: u.color,
    avatar: u.avatar,
    isOnline: u.isOnline
  }))
}

export function getUser(userId) {
  return store.users[userId] || null
}

export function getOwnerId() {
  return store.ownerId
}

export function isOwner(userId) {
  return store.ownerId === userId
}

export function canDraw(userId) {
  if (store.isDemoMode) {
    return isOwner(userId)
  }
  if (store.isLocked) {
    return isOwner(userId)
  }
  return true
}

export function kickUser(requesterId, targetUserId, wss) {
  if (!isOwner(requesterId)) {
    return { success: false, message: '只有房主可以踢人' }
  }
  if (!store.users[targetUserId]) {
    return { success: false, message: '用户不存在' }
  }
  if (targetUserId === requesterId) {
    return { success: false, message: '不能踢自己' }
  }

  const user = store.users[targetUserId]
  broadcast(wss, {
    type: 'USER_KICKED',
    userId: targetUserId,
    message: `${user.name} 被房主踢出房间`
  })

  sendToUser(wss, targetUserId, {
    type: 'KICKED',
    message: '你被房主踢出了房间'
  })

  if (user.ws && user.ws.close) {
    user.ws.close()
  }

  return { success: true }
}

export function setLocked(requesterId, locked, wss) {
  if (!isOwner(requesterId)) {
    return { success: false, message: '只有房主可以操作' }
  }
  store.isLocked = locked
  broadcast(wss, {
    type: 'LOCK_STATUS_CHANGED',
    isLocked: locked,
    userId: requesterId
  })
  return { success: true, isLocked: locked }
}

export function setDemoMode(requesterId, demoMode, wss) {
  if (!isOwner(requesterId)) {
    return { success: false, message: '只有房主可以操作' }
  }
  store.isDemoMode = demoMode
  broadcast(wss, {
    type: 'DEMO_MODE_CHANGED',
    isDemoMode: demoMode,
    userId: requesterId
  })
  return { success: true, isDemoMode: demoMode }
}

export function startVote(candidateId, wss) {
  if (store.vote) {
    return { success: false, message: '已有投票进行中' }
  }
  if (!store.users[candidateId]) {
    return { success: false, message: '用户不存在' }
  }
  if (candidateId === store.ownerId) {
    return { success: false, message: '该用户已是房主' }
  }

  store.vote = {
    candidateId,
    initiatorId: candidateId,
    votes: {},
    startTime: Date.now(),
    endTime: Date.now() + VOTE_DURATION
  }
  store.vote.votes[candidateId] = true

  if (store.voteTimeout) {
    clearTimeout(store.voteTimeout)
  }
  store.voteTimeout = setTimeout(() => {
    checkVoteResult(wss)
  }, VOTE_DURATION)

  broadcast(wss, {
    type: 'VOTE_STARTED',
    vote: getPublicVote(),
    candidate: store.users[candidateId]
  })

  return { success: true, vote: getPublicVote() }
}

export function castVote(voterId, agree, wss) {
  if (!store.vote) {
    return { success: false, message: '没有进行中的投票' }
  }
  if (!store.users[voterId]) {
    return { success: false, message: '用户不存在' }
  }

  store.vote.votes[voterId] = agree

  broadcast(wss, {
    type: 'VOTE_UPDATED',
    vote: getPublicVote(),
    voterId,
    agree
  })

  checkVoteResult(wss)

  return { success: true, vote: getPublicVote() }
}

function checkVoteResult(wss) {
  if (!store.vote) return

  const totalUsers = Object.keys(store.users).length
  const agreeCount = Object.values(store.vote.votes).filter(v => v).length
  const needed = Math.ceil(totalUsers / 2)

  if (agreeCount >= needed) {
    transferOwner(store.vote.candidateId, wss)
    cancelVote()
  } else if (Date.now() >= store.vote.endTime) {
    broadcast(wss, {
      type: 'VOTE_FAILED',
      vote: getPublicVote(),
      reason: '同意票数不足'
    })
    cancelVote()
  }
}

function transferOwner(newOwnerId, wss) {
  store.ownerId = newOwnerId
  broadcast(wss, {
    type: 'OWNER_CHANGED',
    ownerId: newOwnerId,
    user: store.users[newOwnerId],
    reason: '投票通过'
  })
}

function cancelVote() {
  if (store.voteTimeout) {
    clearTimeout(store.voteTimeout)
    store.voteTimeout = null
  }
  store.vote = null
}

export function getPublicVote() {
  if (!store.vote) return null
  const totalUsers = Object.keys(store.users).length
  const agreeCount = Object.values(store.vote.votes).filter(v => v).length
  const disagreeCount = Object.values(store.vote.votes).filter(v => v === false).length
  return {
    candidateId: store.vote.candidateId,
    initiatorId: store.vote.initiatorId,
    votes: store.vote.votes,
    agreeCount,
    disagreeCount,
    totalUsers,
    needed: Math.ceil(totalUsers / 2),
    endTime: store.vote.endTime,
    remainingTime: Math.max(0, store.vote.endTime - Date.now())
  }
}

export function getVote() {
  return store.vote
}

export function addDrawingData(userId, data, wss) {
  if (!canDraw(userId)) {
    return { success: false, message: '你没有绘画权限' }
  }

  store.drawingData = [...store.drawingData, ...data]
  if (store.drawingData.length > 50000) {
    store.drawingData = store.drawingData.slice(-50000)
  }
  store.drawVersion++

  if (!store.userHistories[userId]) {
    store.userHistories[userId] = []
  }
  store.userHistories[userId].push({
    type: 'draw',
    data,
    timestamp: Date.now(),
    dataStartIndex: store.drawingData.length - data.length
  })
  if (store.userHistories[userId].length > MAX_USER_HISTORY) {
    store.userHistories[userId].shift()
  }
  if (store.userRedoStacks[userId]) {
    store.userRedoStacks[userId] = []
  }

  broadcast(wss, {
    type: 'DRAWING',
    data,
    userId,
    drawVersion: store.drawVersion
  })

  return { success: true }
}

export function undo(userId, wss) {
  if (!canDraw(userId)) {
    return { success: false, message: '你没有操作权限' }
  }
  const history = store.userHistories[userId]
  if (!history || history.length === 0) {
    return { success: false, message: '没有可撤销的操作' }
  }

  const command = history.pop()
  if (!store.userRedoStacks[userId]) {
    store.userRedoStacks[userId] = []
  }
  store.userRedoStacks[userId].push(command)

  if (command.type === 'draw') {
    const removeCount = command.data.length
    store.drawingData = store.drawingData.slice(0, -removeCount)
  }
  store.drawVersion++

  broadcast(wss, {
    type: 'DRAWING_UNDO',
    userId,
    drawVersion: store.drawVersion,
    userHistoryState: getUserHistoryState(userId)
  })

  return { success: true, drawVersion: store.drawVersion }
}

export function redo(userId, wss) {
  if (!canDraw(userId)) {
    return { success: false, message: '你没有操作权限' }
  }
  const redoStack = store.userRedoStacks[userId]
  if (!redoStack || redoStack.length === 0) {
    return { success: false, message: '没有可重做的操作' }
  }

  const command = redoStack.pop()

  if (command.type === 'draw') {
    store.drawingData = [...store.drawingData, ...command.data]
    if (!store.userHistories[userId]) {
      store.userHistories[userId] = []
    }
    store.userHistories[userId].push(command)
  }
  store.drawVersion++

  broadcast(wss, {
    type: 'DRAWING_REDO',
    userId,
    data: command.data,
    drawVersion: store.drawVersion,
    userHistoryState: getUserHistoryState(userId)
  })

  return { success: true, drawVersion: store.drawVersion }
}

export function getUserHistoryState(userId) {
  return {
    canUndo: (store.userHistories[userId]?.length || 0) > 0,
    canRedo: (store.userRedoStacks[userId]?.length || 0) > 0,
    historyCount: store.userHistories[userId]?.length || 0,
    redoCount: store.userRedoStacks[userId]?.length || 0,
    maxHistory: MAX_USER_HISTORY
  }
}

export function setBackgroundImage(userId, imageData, wss) {
  if (!isOwner(userId)) {
    return { success: false, message: '只有房主可以设置背景' }
  }
  store.backgroundImage = imageData
  broadcast(wss, {
    type: 'BACKGROUND_CHANGED',
    backgroundImage: imageData,
    userId
  })
  return { success: true }
}

export function getBackgroundImage() {
  return store.backgroundImage
}

export function clearDrawing(userId, wss) {
  if (!canDraw(userId)) {
    return { success: false, message: '你没有权限清空' }
  }
  store.drawingData = []
  store.drawVersion++

  Object.keys(store.userHistories).forEach(uid => {
    store.userHistories[uid] = []
    store.userRedoStacks[uid] = []
  })

  broadcast(wss, {
    type: 'CANVAS_CLEARED',
    userId,
    drawVersion: store.drawVersion
  })

  return { success: true }
}

export function getDrawingData() {
  return store.drawingData
}

export function getDrawVersion() {
  return store.drawVersion
}

export function addMessage(userId, content) {
  const user = store.users[userId]
  if (!user) return null

  const message = {
    id: Date.now() + Math.random(),
    userId,
    userName: user.name,
    userColor: user.color,
    userAvatar: user.avatar,
    content,
    timestamp: Date.now()
  }

  store.messages.push(message)
  if (store.messages.length > MAX_MESSAGES) {
    store.messages = store.messages.slice(-MAX_MESSAGES)
  }

  return message
}

export function getMessages() {
  return store.messages
}

export function updateUserPosition(userId, x, y, color) {
  store.userPositions[userId] = { x, y, color, timestamp: Date.now() }
  cleanupInactiveUsers()
}

export function getUserPositions(excludeUserId) {
  cleanupInactiveUsers()
  const positions = {}
  Object.keys(store.userPositions).forEach(userId => {
    if (userId !== excludeUserId) {
      positions[userId] = store.userPositions[userId]
    }
  })
  return positions
}

function cleanupInactiveUsers() {
  const now = Date.now()
  Object.keys(store.userPositions).forEach(userId => {
    if (now - store.userPositions[userId].timestamp > 10000) {
      delete store.userPositions[userId]
      delete store.userDrawingStates[userId]
      delete store.previewStrokes[userId]
    }
  })
}

export function setUserDrawingState(userId, isDrawing, x, y, color, size) {
  if (isDrawing) {
    store.userDrawingStates[userId] = { isDrawing, color, size, startTime: Date.now() }
    store.previewStrokes[userId] = [{ x, y }]
  } else {
    delete store.userDrawingStates[userId]
    delete store.previewStrokes[userId]
  }
}

export function addPreviewPoint(userId, x, y) {
  if (store.previewStrokes[userId]) {
    store.previewStrokes[userId].push({ x, y })
    if (store.previewStrokes[userId].length > 100) {
      store.previewStrokes[userId] = store.previewStrokes[userId].slice(-100)
    }
  }
}

export function getDrawingUsers(excludeUserId) {
  const users = {}
  Object.keys(store.userDrawingStates).forEach(userId => {
    if (userId !== excludeUserId) {
      users[userId] = {
        ...store.userDrawingStates[userId],
        preview: store.previewStrokes[userId] || []
      }
    }
  })
  return users
}

export function getRoomState(userId) {
  return {
    users: getPublicUsers(),
    ownerId: store.ownerId,
    isLocked: store.isLocked,
    isDemoMode: store.isDemoMode,
    backgroundImage: store.backgroundImage,
    drawingData: store.drawingData,
    drawVersion: store.drawVersion,
    messages: store.messages,
    vote: getPublicVote(),
    isOwner: isOwner(userId),
    canDraw: canDraw(userId),
    userHistoryState: getUserHistoryState(userId),
    currentUser: store.users[userId] ? {
      id: store.users[userId].id,
      name: store.users[userId].name,
      color: store.users[userId].color,
      avatar: store.users[userId].avatar
    } : null
  }
}
