const {
  addUser,
  removeUser,
  updateUserName,
  getPublicUsers,
  getRoomState,
  updateUserPosition,
  setUserDrawingState,
  addPreviewPoint,
  addDrawingData,
  undo,
  redo,
  clearDrawing,
  setBackgroundImage,
  addMessage,
  getMessages,
  kickUser,
  setLocked,
  setDemoMode,
  startVote,
  castVote,
  getPublicVote,
  getUserHistoryState,
  getOwnerId,
  getUserPositions,
  getDrawingUsers
} = require('./store')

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

function sendToClient(ws, message) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(message))
  }
}

function handleMessage(ws, message, wss) {
  try {
    const data = JSON.parse(message)
    const { type, payload } = data
    const userId = ws.userId

    if (!userId && type !== 'JOIN') {
      sendToClient(ws, { type: 'ERROR', message: '请先加入房间' })
      return
    }

    switch (type) {
      case 'JOIN':
        handleJoin(ws, payload, wss)
        break
      case 'UPDATE_NAME':
        handleUpdateName(userId, payload, wss)
        break
      case 'POSITION':
        handlePosition(userId, payload, wss)
        break
      case 'DRAWING':
        handleDrawing(userId, payload, wss)
        break
      case 'UNDO':
        handleUndo(userId, wss)
        break
      case 'REDO':
        handleRedo(userId, wss)
        break
      case 'CLEAR_CANVAS':
        handleClearCanvas(userId, wss)
        break
      case 'SET_BACKGROUND':
        handleSetBackground(userId, payload, wss)
        break
      case 'CHAT':
        handleChat(userId, payload, wss)
        break
      case 'KICK_USER':
        handleKickUser(userId, payload, wss)
        break
      case 'SET_LOCKED':
        handleSetLocked(userId, payload, wss)
        break
      case 'SET_DEMO_MODE':
        handleSetDemoMode(userId, payload, wss)
        break
      case 'START_VOTE':
        handleStartVote(userId, wss)
        break
      case 'CAST_VOTE':
        handleCastVote(userId, payload, wss)
        break
      case 'REQUEST_STATE':
        handleRequestState(userId, ws)
        break
      case 'PING':
        sendToClient(ws, { type: 'PONG', timestamp: Date.now() })
        break
      default:
        sendToClient(ws, { type: 'ERROR', message: '未知消息类型' })
    }
  } catch (e) {
    console.error('WebSocket message error:', e)
    sendToClient(ws, { type: 'ERROR', message: '消息处理失败' })
  }
}

function handleJoin(ws, payload, wss) {
  const { userId, name, reconnecting } = payload || {}

  if (!userId) {
    sendToClient(ws, { type: 'ERROR', message: 'userId 是必需的' })
    return
  }

  ws.userId = userId
  const user = addUser(userId, name, ws)

  sendToClient(ws, {
    type: 'JOINED',
    user: {
      id: user.id,
      name: user.name,
      color: user.color,
      avatar: user.avatar
    },
    roomState: getRoomState(userId)
  })

  if (!reconnecting) {
    broadcast(wss, {
      type: 'USER_JOINED',
      user: {
        id: user.id,
        name: user.name,
        color: user.color,
        avatar: user.avatar
      },
      users: getPublicUsers(),
      ownerId: getOwnerId(),
      message: `${user.name} 加入了房间`
    })

    const chatMessage = addMessage(userId, `大家好，我是${user.name}！`)
    if (chatMessage) {
      broadcast(wss, {
        type: 'CHAT_MESSAGE',
        message: chatMessage
      })
    }
  }
}

function handleUpdateName(userId, payload, wss) {
  const { name } = payload || {}
  if (!name || name.trim().length === 0) {
    sendToUser(wss, userId, { type: 'ERROR', message: '名字不能为空' })
    return
  }

  const user = updateUserName(userId, name.trim())
  if (user) {
    broadcast(wss, {
      type: 'USER_UPDATED',
      userId,
      user: {
        id: user.id,
        name: user.name,
        color: user.color,
        avatar: user.avatar
      }
    })
  }
}

function handlePosition(userId, payload, wss) {
  const { x, y, color, isDrawing, size } = payload || {}

  if (x === undefined || y === undefined) return

  updateUserPosition(userId, x, y, color)

  if (isDrawing !== undefined && size !== undefined) {
    const wasDrawing = payload.wasDrawing
    if (isDrawing) {
      if (!wasDrawing) {
        setUserDrawingState(userId, true, x, y, color, size)
      } else {
        addPreviewPoint(userId, x, y)
      }
    } else {
      setUserDrawingState(userId, false)
    }
  }

  const positions = getUserPositions(userId)
  const drawingUsers = getDrawingUsers(userId)

  broadcast(wss, {
    type: 'USER_POSITIONS',
    positions,
    drawingUsers,
    timestamp: Date.now()
  })
}

function handleDrawing(userId, payload, wss) {
  const { data } = payload || {}
  if (!data || !Array.isArray(data) || data.length === 0) return

  const result = addDrawingData(userId, data, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  } else {
    sendToUser(wss, userId, {
      type: 'DRAWING_ACK',
      success: true,
      drawVersion: require('./store').drawVersion,
      userHistoryState: getUserHistoryState(userId)
    })
  }
}

function handleUndo(userId, wss) {
  const result = undo(userId, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleRedo(userId, wss) {
  const result = redo(userId, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleClearCanvas(userId, wss) {
  const result = clearDrawing(userId, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleSetBackground(userId, payload, wss) {
  const { imageData } = payload || {}
  const result = setBackgroundImage(userId, imageData, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleChat(userId, payload, wss) {
  const { content } = payload || {}
  if (!content || content.trim().length === 0) return

  const message = addMessage(userId, content.trim())
  if (message) {
    broadcast(wss, {
      type: 'CHAT_MESSAGE',
      message
    })
  }
}

function handleKickUser(userId, payload, wss) {
  const { targetUserId } = payload || {}
  const result = kickUser(userId, targetUserId, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleSetLocked(userId, payload, wss) {
  const { locked } = payload || {}
  const result = setLocked(userId, locked, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleSetDemoMode(userId, payload, wss) {
  const { demoMode } = payload || {}
  const result = setDemoMode(userId, demoMode, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleStartVote(userId, wss) {
  const result = startVote(userId, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleCastVote(userId, payload, wss) {
  const { agree } = payload || {}
  const result = castVote(userId, agree, wss)
  if (!result.success) {
    sendToUser(wss, userId, {
      type: 'ERROR',
      message: result.message
    })
  }
}

function handleRequestState(userId, ws) {
  sendToClient(ws, {
    type: 'ROOM_STATE',
    state: getRoomState(userId)
  })
}

function handleWebSocketConnection(ws, req, wss) {
  console.log('New WebSocket connection')

  ws.isAlive = true
  ws.userId = null

  ws.on('message', (message) => {
    ws.isAlive = true
    handleMessage(ws, message, wss)
  })

  ws.on('close', () => {
    console.log('WebSocket disconnected:', ws.userId)
    if (ws.userId) {
      removeUser(ws.userId, wss)
    }
  })

  ws.on('error', (error) => {
    console.error('WebSocket error:', error)
  })

  ws.on('pong', () => {
    ws.isAlive = true
  })
}

const HEARTBEAT_INTERVAL = 30000

function startHeartbeat(wss) {
  setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.isAlive) {
        console.log('Heartbeat timeout, closing connection:', ws.userId)
        if (ws.userId) {
          removeUser(ws.userId, wss)
        }
        ws.terminate()
        return
      }

      ws.isAlive = false
      try {
        ws.ping()
      } catch (e) {
        console.error('Ping error:', e)
      }
    })
  }, HEARTBEAT_INTERVAL)
}

module.exports = {
  handleWebSocketConnection,
  startHeartbeat,
  broadcast,
  sendToUser
}
