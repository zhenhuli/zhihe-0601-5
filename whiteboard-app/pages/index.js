import { useState, useEffect, useRef, useCallback } from 'react'

const USER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#FF8C42', '#6C5CE7', '#A8E6CF', '#FFD93D'
]

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 400
const RECONNECT_INTERVAL = 5000

export default function Home() {
  const canvasRef = useRef(null)
  const backgroundCanvasRef = useRef(null)
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const reconnectAttemptsRef = useRef(0)

  const [userId, setUserId] = useState(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let id = localStorage.getItem('whiteboard_user_id')
      if (!id) {
        id = Math.random().toString(36).substr(2, 9)
        localStorage.setItem('whiteboard_user_id', id)
      }
      setUserId(id)
    }
  }, [])

  const [wsConnected, setWsConnected] = useState(false)
  const [isReconnecting, setIsReconnecting] = useState(false)
  const [isKicked, setIsKicked] = useState(false)

  const [currentUser, setCurrentUser] = useState(null)
  const [users, setUsers] = useState([])
  const [ownerId, setOwnerId] = useState(null)
  const [userPositions, setUserPositions] = useState({})
  const [drawingUsers, setDrawingUsers] = useState({})

  const [isLocked, setIsLocked] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [canDraw, setCanDraw] = useState(true)
  const [isOwner, setIsOwner] = useState(false)

  const [isDrawing, setIsDrawing] = useState(false)
  const [brushSize, setBrushSize] = useState(5)
  const [brushColor, setBrushColor] = useState('#000000')
  const lastPositionRef = useRef(null)
  const drawingDataRef = useRef([])
  const wasDrawingRef = useRef(false)
  const drawVersionRef = useRef(0)

  const [userHistoryState, setUserHistoryState] = useState({
    canUndo: false,
    canRedo: false,
    historyCount: 0,
    redoCount: 0,
    maxHistory: 20
  })

  const [messages, setMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const chatContainerRef = useRef(null)

  const [editName, setEditName] = useState('')
  const [isEditingName, setIsEditingName] = useState(false)

  const [vote, setVote] = useState(null)
  const [voteCountdown, setVoteCountdown] = useState(0)

  const [backgroundImage, setBackgroundImage] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(null)

  const [notifications, setNotifications] = useState([])

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now()
    setNotifications(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 3000)
  }, [])

  const connectWebSocket = useCallback(() => {
    if (isKicked) return
    if (wsRef.current && wsRef.current.readyState === 1) return

    setIsReconnecting(true)
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/ws`

    try {
      wsRef.current = new WebSocket(wsUrl)
    } catch (e) {
      console.error('WebSocket connection error:', e)
      scheduleReconnect()
      return
    }

    wsRef.current.onopen = () => {
      console.log('WebSocket connected')
      setWsConnected(true)
      setIsReconnecting(false)
      reconnectAttemptsRef.current = 0

      const savedName = localStorage.getItem('whiteboard_user_name')
      wsSend({
        type: 'JOIN',
        payload: {
          userId,
          name: savedName,
          reconnecting: reconnectAttemptsRef.current > 0
        }
      })
    }

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        handleWebSocketMessage(data)
      } catch (e) {
        console.error('WebSocket message parse error:', e)
      }
    }

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    wsRef.current.onclose = (event) => {
      console.log('WebSocket disconnected:', event.code, event.reason)
      setWsConnected(false)
      scheduleReconnect()
    }
  }, [userId, isKicked])

  const scheduleReconnect = useCallback(() => {
    if (isKicked) return
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    reconnectAttemptsRef.current++
    setIsReconnecting(true)

    const delay = Math.min(RECONNECT_INTERVAL * reconnectAttemptsRef.current, 30000)
    reconnectTimeoutRef.current = setTimeout(() => {
      connectWebSocket()
    }, delay)
  }, [connectWebSocket, isKicked])

  const wsSend = useCallback((message) => {
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify(message))
      return true
    }
    return false
  }, [])

  const handleWebSocketMessage = useCallback((data) => {
    const { type, payload, message, state } = data

    switch (type) {
      case 'JOINED':
        setCurrentUser(data.user)
        if (data.roomState) {
          applyRoomState(data.roomState)
        }
        addNotification(`欢迎 ${data.user.name}！`, 'success')
        break

      case 'ROOM_STATE':
        if (state) {
          applyRoomState(state)
        }
        break

      case 'USER_JOINED':
        setUsers(data.users || [])
        setOwnerId(data.ownerId)
        if (message) addNotification(message, 'info')
        break

      case 'USER_LEFT':
        setUsers(data.users || [])
        setOwnerId(data.ownerId)
        break

      case 'USER_UPDATED':
        setUsers(prev => prev.map(u =>
          u.id === data.userId ? data.user : u
        ))
        if (data.userId === userId) {
          setCurrentUser(data.user)
          localStorage.setItem('whiteboard_user_name', data.user.name)
        }
        break

      case 'USER_POSITIONS':
        setUserPositions(data.positions || {})
        setDrawingUsers(data.drawingUsers || {})
        break

      case 'DRAWING':
        if (data.userId !== userId) {
          drawSegments(data.data)
        }
        drawVersionRef.current = data.drawVersion
        break

      case 'DRAWING_ACK':
        drawVersionRef.current = data.drawVersion
        if (data.userHistoryState) {
          setUserHistoryState(data.userHistoryState)
        }
        break

      case 'DRAWING_UNDO':
      case 'DRAWING_REDO':
      case 'CANVAS_CLEARED':
        redrawAll()
        drawVersionRef.current = data.drawVersion
        if (data.userId === userId && data.userHistoryState) {
          setUserHistoryState(data.userHistoryState)
        }
        break

      case 'CHAT_MESSAGE':
        setMessages(prev => {
          const newMessages = [...prev, data.message]
          return newMessages.slice(-100)
        })
        setTimeout(() => scrollChatToBottom(), 10)
        break

      case 'OWNER_CHANGED':
        setOwnerId(data.ownerId)
        setIsOwner(data.ownerId === userId)
        if (data.reason === '投票通过') {
          addNotification(`${data.user.name} 成为新房主！`, 'success')
        } else {
          addNotification(`房主变更为 ${data.user.name}`, 'info')
        }
        break

      case 'LOCK_STATUS_CHANGED':
        setIsLocked(data.isLocked)
        updateCanDraw()
        addNotification(data.isLocked ? '黑板已锁定' : '黑板已解锁', 'info')
        break

      case 'DEMO_MODE_CHANGED':
        setIsDemoMode(data.isDemoMode)
        updateCanDraw()
        addNotification(data.isDemoMode ? '已进入演示模式' : '已退出演示模式', 'info')
        break

      case 'BACKGROUND_CHANGED':
        setBackgroundImage(data.backgroundImage)
        drawBackground(data.backgroundImage)
        break

      case 'VOTE_STARTED':
        setVote(data.vote)
        addNotification(`${data.candidate.name} 发起了房主投票`, 'info')
        break

      case 'VOTE_UPDATED':
        setVote(data.vote)
        break

      case 'VOTE_FAILED':
        setVote(null)
        addNotification('投票失败：同意票数不足', 'warning')
        break

      case 'USER_KICKED':
        if (message) addNotification(message, 'warning')
        break

      case 'KICKED':
        setIsKicked(true)
        if (wsRef.current) {
          wsRef.current.close()
        }
        addNotification('你被踢出了房间', 'error')
        break

      case 'ERROR':
        if (data.message) addNotification(data.message, 'error')
        break

      case 'PONG':
        break

      default:
        console.log('Unknown message type:', type)
    }
  }, [userId, addNotification])

  const applyRoomState = useCallback((state) => {
    setUsers(state.users || [])
    setOwnerId(state.ownerId)
    setIsLocked(state.isLocked)
    setIsDemoMode(state.isDemoMode)
    setBackgroundImage(state.backgroundImage)
    setMessages(state.messages || [])
    setVote(state.vote)
    setIsOwner(state.isOwner)
    setCanDraw(state.canDraw)
    if (state.userHistoryState) {
      setUserHistoryState(state.userHistoryState)
    }
    if (state.currentUser) {
      setCurrentUser(state.currentUser)
    }

    if (state.drawVersion !== undefined) {
      drawVersionRef.current = state.drawVersion
    }

    setTimeout(() => {
      drawBackground(state.backgroundImage)
      redrawAllFromData(state.drawingData || [])
      scrollChatToBottom()
    }, 100)
  }, [])

  const updateCanDraw = useCallback(() => {
    if (isOwner) {
      setCanDraw(true)
    } else if (isDemoMode || isLocked) {
      setCanDraw(false)
    } else {
      setCanDraw(true)
    }
  }, [isOwner, isDemoMode, isLocked])

  useEffect(() => {
    updateCanDraw()
  }, [updateCanDraw])

  const drawBackground = useCallback((imageData) => {
    const canvas = backgroundCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (imageData) {
      const img = new window.Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      }
      img.src = imageData
    }
  }, [])

  const drawSegments = useCallback((segments) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    segments.forEach(item => {
      ctx.strokeStyle = item.color
      ctx.lineWidth = item.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(item.x1, item.y1)
      ctx.lineTo(item.x2, item.y2)
      ctx.stroke()
    })
  }, [])

  const redrawAll = useCallback(() => {
    wsSend({ type: 'REQUEST_STATE' })
  }, [wsSend])

  const redrawAllFromData = useCallback((data) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    data.forEach(item => {
      ctx.strokeStyle = item.color
      ctx.lineWidth = item.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(item.x1, item.y1)
      ctx.lineTo(item.x2, item.y2)
      ctx.stroke()
    })
  }, [])

  const scrollChatToBottom = useCallback(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [])

  const getPosition = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    }
  }

  const sendPosition = useCallback((x, y, isDrawingState) => {
    wsSend({
      type: 'POSITION',
      payload: {
        x,
        y,
        color: currentUser?.color,
        isDrawing: isDrawingState,
        wasDrawing: wasDrawingRef.current,
        size: brushSize
      }
    })
    wasDrawingRef.current = isDrawingState
  }, [wsSend, currentUser?.color, brushSize])

  const sendDrawingData = useCallback(() => {
    if (drawingDataRef.current.length === 0) return

    const batch = drawingDataRef.current
    drawingDataRef.current = []

    wsSend({
      type: 'DRAWING',
      payload: { data: batch }
    })
  }, [wsSend])

  const startDrawing = (e) => {
    if (!canDraw || isReconnecting) return
    e.preventDefault()
    const pos = getPosition(e)
    setIsDrawing(true)
    lastPositionRef.current = pos
    sendPosition(pos.x, pos.y, true)
  }

  const draw = (e) => {
    const pos = getPosition(e)

    if (isDrawing && canDraw) {
      e.preventDefault()

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      const lastPos = lastPositionRef.current

      ctx.strokeStyle = brushColor
      ctx.lineWidth = brushSize
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(lastPos.x, lastPos.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.stroke()

      drawingDataRef.current.push({
        userId,
        x1: lastPos.x,
        y1: lastPos.y,
        x2: pos.x,
        y2: pos.y,
        color: brushColor,
        size: brushSize
      })

      lastPositionRef.current = pos

      if (drawingDataRef.current.length >= 5) {
        sendDrawingData()
      }
    }

    sendPosition(pos.x, pos.y, isDrawing && canDraw)
  }

  const stopDrawing = () => {
    if (isDrawing) {
      sendPosition(lastPositionRef.current?.x || 0, lastPositionRef.current?.y || 0, false)
    }
    setIsDrawing(false)
    wasDrawingRef.current = false
    sendDrawingData()
  }

  const handleUndo = () => {
    if (!canDraw || !userHistoryState.canUndo) return
    wsSend({ type: 'UNDO' })
  }

  const handleRedo = () => {
    if (!canDraw || !userHistoryState.canRedo) return
    wsSend({ type: 'REDO' })
  }

  const handleClearCanvas = () => {
    if (!canDraw || !window.confirm('确定要清空画布吗？')) return
    wsSend({ type: 'CLEAR_CANVAS' })
  }

  const handleBackgroundUpload = (e) => {
    if (!isOwner) {
      addNotification('只有房主可以设置背景', 'warning')
      return
    }
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const imageData = event.target.result
      wsSend({
        type: 'SET_BACKGROUND',
        payload: { imageData }
      })
    }
    reader.readAsDataURL(file)
  }

  const handleSendChat = (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    wsSend({
      type: 'CHAT',
      payload: { content: chatInput.trim() }
    })
    setChatInput('')
  }

  const handleUpdateName = () => {
    if (!editName.trim()) return
    wsSend({
      type: 'UPDATE_NAME',
      payload: { name: editName.trim() }
    })
    setIsEditingName(false)
    setEditName('')
  }

  const handleKickUser = (targetUserId) => {
    if (!window.confirm('确定要踢出该用户吗？')) return
    wsSend({
      type: 'KICK_USER',
      payload: { targetUserId }
    })
    setShowUserMenu(null)
  }

  const handleToggleLock = () => {
    wsSend({
      type: 'SET_LOCKED',
      payload: { locked: !isLocked }
    })
  }

  const handleToggleDemoMode = () => {
    wsSend({
      type: 'SET_DEMO_MODE',
      payload: { demoMode: !isDemoMode }
    })
  }

  const handleStartVote = () => {
    if (vote) {
      addNotification('已有投票进行中', 'warning')
      return
    }
    if (isOwner) {
      addNotification('你已经是房主了', 'info')
      return
    }
    wsSend({ type: 'START_VOTE' })
  }

  const handleCastVote = (agree) => {
    wsSend({
      type: 'CAST_VOTE',
      payload: { agree }
    })
  }

  useEffect(() => {
    if (userId) {
      connectWebSocket()
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [userId, connectWebSocket])

  useEffect(() => {
    if (vote && vote.remainingTime > 0) {
      const interval = setInterval(() => {
        setVoteCountdown(Math.ceil(vote.remainingTime / 1000))
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [vote])

  const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF']

  if (!userId) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '20px' }}>🎨</div>
          <p style={{ color: '#666', fontSize: '18px' }}>正在加载...</p>
        </div>
      </div>
    )
  }

  if (isKicked) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🚪</div>
          <h2 style={{ color: '#ff4444', marginBottom: '10px' }}>你已被踢出房间</h2>
          <p style={{ color: '#666', marginBottom: '20px' }}>请刷新页面重新加入</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 24px',
              background: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            重新加入
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      fontFamily: 'Arial, sans-serif',
      padding: '15px',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px'
    }}>
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {notifications.map(n => (
          <div
            key={n.id}
            style={{
              padding: '12px 20px',
              borderRadius: '6px',
              color: 'white',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              animation: 'slideIn 0.3s ease-out',
              background: n.type === 'success' ? '#4CAF50'
                : n.type === 'error' ? '#ff4444'
                : n.type === 'warning' ? '#FF9800'
                : '#2196F3'
            }}
          >
            {n.message}
          </div>
        ))}
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'white',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h1 style={{ margin: 0, fontSize: '22px', color: '#333' }}>🎨 在线教学黑板</h1>
          {isOwner && (
            <span style={{
              background: '#FFD700',
              color: '#333',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              👑 房主
            </span>
          )}
          {!wsConnected && (
            <span style={{
              background: '#ff4444',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '12px',
              animation: 'pulse 1s infinite'
            }}>
              {isReconnecting ? '🔄 重连中...' : '❌ 断开连接'}
            </span>
          )}
          {wsConnected && (
            <span style={{
              background: '#4CAF50',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '12px'
            }}>
              ✅ 已连接
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {currentUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '24px' }}>{currentUser.avatar}</span>
              {isEditingName ? (
                <div style={{ display: 'flex', gap: '5px' }}>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="输入新名字"
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      width: '100px'
                    }}
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateName()}
                  />
                  <button
                    onClick={handleUpdateName}
                    style={{
                      padding: '4px 10px',
                      background: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    确定
                  </button>
                  <button
                    onClick={() => setIsEditingName(false)}
                    style={{
                      padding: '4px 10px',
                      background: '#999',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    取消
                  </button>
                </div>
              ) : (
                <span
                  onClick={() => {
                    setEditName(currentUser.name)
                    setIsEditingName(true)
                  }}
                  style={{
                    cursor: 'pointer',
                    color: currentUser.color,
                    fontWeight: 'bold',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    transition: 'background 0.2s'
                  }}
                  title="点击修改名字"
                >
                  {currentUser.name} ✏️
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '15px',
        flex: 1,
        minHeight: 0
      }}>
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          minWidth: 0
        }}>
          <div style={{
            background: 'white',
            padding: '15px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label style={{ fontWeight: 'bold', fontSize: '14px' }}>画笔:</label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  style={{ width: '100px' }}
                  disabled={!canDraw}
                />
                <span style={{ minWidth: '40px', fontSize: '13px' }}>{brushSize}px</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setBrushColor(color)}
                    disabled={!canDraw}
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      border: brushColor === color ? '3px solid #333' : '2px solid #ddd',
                      background: color,
                      cursor: canDraw ? 'pointer' : 'not-allowed',
                      opacity: canDraw ? 1 : 0.5
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={brushColor}
                  onChange={(e) => setBrushColor(e.target.value)}
                  disabled={!canDraw}
                  style={{
                    width: '32px',
                    height: '26px',
                    cursor: canDraw ? 'pointer' : 'not-allowed',
                    opacity: canDraw ? 1 : 0.5
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={handleUndo}
                disabled={!canDraw || !userHistoryState.canUndo}
                style={{
                  padding: '6px 14px',
                  background: canDraw && userHistoryState.canUndo ? '#2196F3' : '#cccccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: canDraw && userHistoryState.canUndo ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
                title={`撤销 (${userHistoryState.historyCount}/${userHistoryState.maxHistory})`}
              >
                ↶ 撤销
              </button>
              <button
                onClick={handleRedo}
                disabled={!canDraw || !userHistoryState.canRedo}
                style={{
                  padding: '6px 14px',
                  background: canDraw && userHistoryState.canRedo ? '#2196F3' : '#cccccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: canDraw && userHistoryState.canRedo ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                ↷ 重做
              </button>
              <button
                onClick={handleClearCanvas}
                disabled={!canDraw}
                style={{
                  padding: '6px 14px',
                  background: canDraw ? '#ff4444' : '#cccccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: canDraw ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                🗑️ 清空
              </button>
            </div>
          </div>

          {isOwner && (
            <div style={{
              background: 'white',
              padding: '12px 15px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <span style={{ fontWeight: 'bold', marginRight: '10px' }}>🎛️ 房主控制:</span>
              <button
                onClick={handleToggleLock}
                style={{
                  padding: '6px 14px',
                  background: isLocked ? '#FF9800' : '#9C27B0',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                {isLocked ? '🔓 解锁黑板' : '🔒 锁定黑板'}
              </button>
              <button
                onClick={handleToggleDemoMode}
                style={{
                  padding: '6px 14px',
                  background: isDemoMode ? '#FF9800' : '#00BCD4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                {isDemoMode ? '📢 退出演示' : '📢 演示模式'}
              </button>
              <label style={{
                padding: '6px 14px',
                background: '#795548',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '13px'
              }}>
                🖼️ 上传背景
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBackgroundUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          )}

          {!isOwner && (
            <div style={{
              background: 'white',
              padding: '12px 15px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              display: 'flex',
              gap: '10px',
              alignItems: 'center'
            }}>
              <button
                onClick={handleStartVote}
                disabled={!!vote}
                style={{
                  padding: '6px 14px',
                  background: vote ? '#cccccc' : '#E91E63',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: vote ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                🗳️ 发起房主投票
              </button>
              {isLocked && (
                <span style={{ color: '#FF9800', fontSize: '13px' }}>
                  🔒 黑板已锁定 - 仅房主可画
                </span>
              )}
              {isDemoMode && (
                <span style={{ color: '#00BCD4', fontSize: '13px' }}>
                  📢 演示模式 - 仅房主可画
                </span>
              )}
              {!canDraw && !isLocked && !isDemoMode && (
                <span style={{ color: '#666', fontSize: '13px' }}>
                  你当前没有绘画权限
                </span>
              )}
            </div>
          )}

          {vote && (
            <div style={{
              background: '#FFF3E0',
              padding: '15px',
              borderRadius: '8px',
              border: '2px solid #FF9800',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontWeight: 'bold', color: '#E65100' }}>
                  🗳️ 房主投票进行中 - {voteCountdown}秒后结束
                </span>
                <span style={{ color: '#666' }}>
                  {vote.agreeCount}/{vote.totalUsers} 同意 (需要 {vote.needed} 票)
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                background: '#eee',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${(vote.agreeCount / vote.totalUsers) * 100}%`,
                  height: '100%',
                  background: vote.agreeCount >= vote.needed ? '#4CAF50' : '#FF9800',
                  transition: 'width 0.3s'
                }} />
              </div>
              {vote.votes[userId] === undefined && (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => handleCastVote(true)}
                    style={{
                      padding: '8px 20px',
                      background: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    👍 同意
                  </button>
                  <button
                    onClick={() => handleCastVote(false)}
                    style={{
                      padding: '8px 20px',
                      background: '#ff4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    👎 反对
                  </button>
                </div>
              )}
              {vote.votes[userId] !== undefined && (
                <span style={{ color: '#666', fontStyle: 'italic' }}>
                  你已投票: {vote.votes[userId] ? '👍 同意' : '👎 反对'}
                </span>
              )}
            </div>
          )}

          <div style={{
            position: 'relative',
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            display: 'flex',
            justifyContent: 'center',
            alignSelf: 'flex-start'
          }}>
            <canvas
              ref={backgroundCanvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              style={{
                position: 'absolute',
                left: '20px',
                top: '20px',
                border: '2px solid #ddd',
                borderRadius: '4px',
                pointerEvents: 'none',
                zIndex: 1
              }}
            />
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              style={{
                border: '2px solid #ddd',
                borderRadius: '4px',
                cursor: canDraw ? 'crosshair' : 'not-allowed',
                touchAction: 'none',
                position: 'relative',
                zIndex: 2,
                background: 'transparent'
              }}
            />

            {Object.entries(userPositions).map(([id, pos]) => {
              const user = users.find(u => u.id === id)
              if (!user) return null
              return (
                <div
                  key={id}
                  style={{
                    position: 'absolute',
                    left: `${20 + pos.x}px`,
                    top: `${20 + pos.y - 30}px`,
                    pointerEvents: 'none',
                    zIndex: 1000,
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'rgba(255,255,255,0.95)',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                    fontSize: '12px',
                    whiteSpace: 'nowrap'
                  }}>
                    <span style={{ fontSize: '16px' }}>{user.avatar}</span>
                    <span style={{
                      fontWeight: 'bold',
                      color: user.color
                    }}>
                      {user.name}
                      {ownerId === id && ' 👑'}
                    </span>
                  </div>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: pos.color,
                      border: '2px solid white',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
                    }}
                  />
                </div>
              )
            })}
          </div>

          <div style={{
            background: 'white',
            padding: '12px 15px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 'bold' }}>👥 在线用户 ({users.length}):</span>
              {users.map(user => (
                <div
                  key={user.id}
                  onClick={() => isOwner && user.id !== userId && setShowUserMenu(showUserMenu === user.id ? null : user.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: user.color + '20',
                    color: user.color,
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    border: `1px solid ${user.color}`,
                    cursor: isOwner && user.id !== userId ? 'pointer' : 'default',
                    position: 'relative'
                  }}
                >
                  <span style={{ fontSize: '14px' }}>{user.avatar}</span>
                  {user.name}
                  {ownerId === user.id && ' 👑'}
                  {showUserMenu === user.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        marginTop: '5px',
                        background: 'white',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                        padding: '5px',
                        zIndex: 100,
                        minWidth: '100px'
                      }}
                    >
                      <button
                        onClick={() => handleKickUser(user.id)}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          background: '#ff4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          textAlign: 'left'
                        }}
                      >
                        🚪 踢出房间
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{
          width: '300px',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '15px',
            background: '#3f51b5',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '15px'
          }}>
            💬 聊天区
          </div>

          <div
            ref={chatContainerRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              minHeight: '400px'
            }}
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  maxWidth: '85%',
                  alignSelf: msg.userId === userId ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  color: msg.userId === userId ? '#1976D2' : msg.userColor,
                  fontWeight: 'bold'
                }}>
                  <span>{msg.userAvatar}</span>
                  <span>{msg.userName}</span>
                  <span style={{ color: '#999', fontWeight: 'normal' }}>
                    {new Date(msg.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{
                  background: msg.userId === userId ? '#E3F2FD' : '#f5f5f5',
                  padding: '8px 12px',
                  borderRadius: msg.userId === userId ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                  fontSize: '13px',
                  wordBreak: 'break-word',
                  lineHeight: '1.4'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <div style={{
                textAlign: 'center',
                color: '#999',
                padding: '40px 20px',
                fontSize: '13px'
              }}>
                还没有消息，说点什么吧~
              </div>
            )}
          </div>

          <form onSubmit={handleSendChat} style={{
            padding: '10px',
            borderTop: '1px solid #eee',
            display: 'flex',
            gap: '8px'
          }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="输入消息..."
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '20px',
                fontSize: '13px',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              style={{
                padding: '8px 16px',
                background: chatInput.trim() ? '#3f51b5' : '#cccccc',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                cursor: chatInput.trim() ? 'pointer' : 'not-allowed',
                fontWeight: 'bold'
              }}
            >
              发送
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
