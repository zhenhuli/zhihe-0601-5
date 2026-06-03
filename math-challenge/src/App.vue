<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

const TOTAL_TIME = 60
const SCORE_WRONG = -5
const TIME_PENALTY = 3
const MAX_HISTORY = 5

const DIFFICULTY_CONFIG = {
  easy: { label: '简单', maxNum: 20, ops: ['+', '-'], scoreCorrect: 5, desc: '加减法 · 1~20', color: '#10b981', emoji: '😊' },
  medium: { label: '中等', maxNum: 50, ops: ['+', '-'], scoreCorrect: 10, desc: '加减法 · 1~50', color: '#f59e0b', emoji: '🤔' },
  hard: { label: '困难', maxNum: 100, ops: ['+', '-', '×', '÷'], scoreCorrect: 20, desc: '加减乘除 · 1~100', color: '#ef4444', emoji: '🔥' },
}

const GAME_MODES = {
  single: { label: '单人模式', icon: '👤' },
  duo: { label: '双人轮换', icon: '👥' },
}

const gameMode = ref('single')
const difficulty = ref('easy')
const score = ref(0)
const timeLeft = ref(TOTAL_TIME)
const isPlaying = ref(false)
const isGameOver = ref(false)
const userAnswer = ref('')
const feedback = ref('')
const feedbackType = ref('')
const num1 = ref(0)
const num2 = ref(0)
const operator = ref('+')
const scoreHistory = ref([])

const player1Score = ref(0)
const player2Score = ref(0)
const currentPlayer = ref(1)

const comboCount = ref(0)
const showComboEffect = ref(false)
const comboEffectType = ref('')

let timerInterval = null
let feedbackTimeout = null
let comboEffectTimeout = null
const inputRef = ref(null)

let audioContext = null

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioContext
}

function playTone(frequency, duration, type = 'sine', volume = 0.3) {
  try {
    const ctx = initAudio()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    oscillator.frequency.value = frequency
    oscillator.type = type
    
    gainNode.gain.setValueAtTime(volume, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration)
  } catch (e) {
    console.log('Audio not supported')
  }
}

function playCorrectSound() {
  playTone(523.25, 0.1, 'sine', 0.3)
  setTimeout(() => playTone(659.25, 0.1, 'sine', 0.3), 100)
  setTimeout(() => playTone(783.99, 0.15, 'sine', 0.3), 200)
}

function playWrongSound() {
  playTone(200, 0.15, 'sawtooth', 0.2)
  setTimeout(() => playTone(150, 0.2, 'sawtooth', 0.2), 150)
}

function playTickSound() {
  playTone(800, 0.05, 'square', 0.15)
}

function playWinSound() {
  const notes = [523.25, 659.25, 783.99, 1046.50]
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.2, 'sine', 0.3), i * 150)
  })
}

const currentConfig = computed(() => DIFFICULTY_CONFIG[difficulty.value])

const correctAnswer = computed(() => {
  switch (operator.value) {
    case '+': return num1.value + num2.value
    case '-': return num1.value - num2.value
    case '×': return num1.value * num2.value
    case '÷': return num2.value !== 0 ? num1.value / num2.value : 0
    default: return num1.value + num2.value
  }
})

const questionText = computed(() => {
  return `${num1.value} ${operator.value} ${num2.value}`
})

const timePercent = computed(() => {
  return (timeLeft.value / TOTAL_TIME) * 100
})

const isTimeLow = computed(() => {
  return timeLeft.value <= 10
})

const isLastFiveSeconds = computed(() => {
  return timeLeft.value <= 5 && timeLeft.value > 0
})

const isDuoMode = computed(() => gameMode.value === 'duo')

const currentPlayerScore = computed(() => {
  return currentPlayer.value === 1 ? player1Score.value : player2Score.value
})

const gameWinner = computed(() => {
  if (!isDuoMode.value || !isGameOver.value) return null
  if (player1Score.value > player2Score.value) return 1
  if (player2Score.value > player1Score.value) return 2
  return 0
})

function loadHistory() {
  try {
    const data = localStorage.getItem('math-challenge-history')
    if (data) {
      scoreHistory.value = JSON.parse(data)
    }
  } catch (e) {
    scoreHistory.value = []
  }
}

function saveHistory(finalScore, player = null) {
  const entry = {
    score: finalScore,
    difficulty: difficulty.value,
    mode: gameMode.value,
    player: player,
    date: new Date().toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
  }
  scoreHistory.value.push(entry)
  if (scoreHistory.value.length > MAX_HISTORY) {
    scoreHistory.value = scoreHistory.value.slice(-MAX_HISTORY)
  }
  try {
    localStorage.setItem('math-challenge-history', JSON.stringify(scoreHistory.value))
  } catch (e) {}
}

function generateQuestion() {
  const config = currentConfig.value
  const ops = config.ops
  const op = ops[Math.floor(Math.random() * ops.length)]
  let a, b

  if (op === '+') {
    a = Math.floor(Math.random() * config.maxNum) + 1
    b = Math.floor(Math.random() * (config.maxNum - a)) + 1
  } else if (op === '-') {
    a = Math.floor(Math.random() * (config.maxNum - 1)) + 2
    b = Math.floor(Math.random() * (a - 1)) + 1
  } else if (op === '×') {
    a = Math.floor(Math.random() * 9) + 1
    b = Math.floor(Math.random() * 9) + 1
  } else if (op === '÷') {
    b = Math.floor(Math.random() * 9) + 1
    const quotient = Math.floor(Math.random() * 9) + 1
    a = b * quotient
  }

  num1.value = a
  num2.value = b
  operator.value = op
}

function startGame() {
  if (isDuoMode.value) {
    player1Score.value = 0
    player2Score.value = 0
    currentPlayer.value = 1
  } else {
    score.value = 0
  }
  
  comboCount.value = 0
  timeLeft.value = TOTAL_TIME
  isPlaying.value = true
  isGameOver.value = false
  userAnswer.value = ''
  feedback.value = ''
  feedbackType.value = ''

  generateQuestion()
  startTimer()

  nextTick(() => {
    inputRef.value?.focus()
  })
}

function startTimer() {
  clearTimer()
  let lastTickSecond = -1
  
  timerInterval = setInterval(() => {
    timeLeft.value--
    
    if (isTimeLow.value && timeLeft.value <= 5 && timeLeft.value !== lastTickSecond) {
      lastTickSecond = timeLeft.value
      playTickSound()
    }
    
    if (timeLeft.value <= 0) {
      timeLeft.value = 0
      endTurn()
    }
  }, 1000)
}

function clearTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

function clearFeedbackTimeout() {
  if (feedbackTimeout) {
    clearTimeout(feedbackTimeout)
    feedbackTimeout = null
  }
}

function clearComboEffectTimeout() {
  if (comboEffectTimeout) {
    clearTimeout(comboEffectTimeout)
    comboEffectTimeout = null
  }
}

function triggerComboEffect() {
  if (comboCount.value >= 3) {
    clearComboEffectTimeout()
    showComboEffect.value = true
    
    if (comboCount.value >= 10) {
      comboEffectType.value = 'legendary'
    } else if (comboCount.value >= 7) {
      comboEffectType.value = 'epic'
    } else if (comboCount.value >= 5) {
      comboEffectType.value = 'great'
    } else {
      comboEffectType.value = 'good'
    }
    
    comboEffectTimeout = setTimeout(() => {
      showComboEffect.value = false
    }, 1200)
  }
}

function endTurn() {
  clearTimer()
  clearFeedbackTimeout()
  
  if (isDuoMode.value) {
    if (currentPlayer.value === 1) {
      switchPlayer()
    } else {
      endGame()
    }
  } else {
    endGame()
  }
}

function switchPlayer() {
  currentPlayer.value = currentPlayer.value === 1 ? 2 : 1
  
  timeLeft.value = TOTAL_TIME
  comboCount.value = 0
  userAnswer.value = ''
  feedback.value = ''
  feedbackType.value = ''
  generateQuestion()
  startTimer()
  
  nextTick(() => {
    inputRef.value?.focus()
  })
}

function endGame() {
  clearTimer()
  clearFeedbackTimeout()
  clearComboEffectTimeout()
  isPlaying.value = false
  isGameOver.value = true
  
  if (isDuoMode.value) {
    if (player1Score.value < 0) player1Score.value = 0
    if (player2Score.value < 0) player2Score.value = 0
    saveHistory(player1Score.value, 1)
    saveHistory(player2Score.value, 2)
    if (gameWinner.value) {
      playWinSound()
    }
  } else {
    if (score.value < 0) score.value = 0
    saveHistory(score.value)
  }
}

function goToHome() {
  isPlaying.value = false
  isGameOver.value = false
  score.value = 0
  player1Score.value = 0
  player2Score.value = 0
  currentPlayer.value = 1
  comboCount.value = 0
  userAnswer.value = ''
  feedback.value = ''
  feedbackType.value = ''
}

function submitAnswer() {
  if (!isPlaying.value) return

  const answer = parseFloat(userAnswer.value, 10)
  if (isNaN(answer)) return

  clearFeedbackTimeout()
  const correctScore = currentConfig.value.scoreCorrect

  if (answer === correctAnswer.value) {
    comboCount.value++
    
    if (isDuoMode.value) {
      if (currentPlayer.value === 1) {
        player1Score.value += correctScore * (1 + Math.floor(comboCount.value / 3) * 0.5)
      } else {
        player2Score.value += correctScore * (1 + Math.floor(comboCount.value / 3) * 0.5)
      }
    } else {
      score.value += correctScore * (1 + Math.floor(comboCount.value / 3) * 0.5)
    }
    
    playCorrectSound()
    triggerComboEffect()
    
    feedback.value = `✓ 回答正确！+${Math.floor(correctScore * (1 + Math.floor(comboCount.value / 3) * 0.5))}分`
    feedbackType.value = 'correct'
    userAnswer.value = ''
    generateQuestion()
    feedbackTimeout = setTimeout(() => {
      feedback.value = ''
      feedbackType.value = ''
    }, 800)
  } else {
    comboCount.value = 0
    playWrongSound()
    
    if (isDuoMode.value) {
      if (currentPlayer.value === 1) {
        player1Score.value += SCORE_WRONG
        if (player1Score.value < 0) player1Score.value = 0
      } else {
        player2Score.value += SCORE_WRONG
        if (player2Score.value < 0) player2Score.value = 0
      }
    } else {
      score.value += SCORE_WRONG
      if (score.value < 0) score.value = 0
    }
    
    timeLeft.value = Math.max(0, timeLeft.value - TIME_PENALTY)
    feedback.value = `✗ 答错了！正确答案是 ${correctAnswer.value}，-5分 -3秒`
    feedbackType.value = 'wrong'
    userAnswer.value = ''

    if (timeLeft.value <= 0) {
      endTurn()
      return
    }

    feedbackTimeout = setTimeout(() => {
      feedback.value = ''
      feedbackType.value = ''
      generateQuestion()
      nextTick(() => {
        inputRef.value?.focus()
      })
    }, 1000)
  }

  nextTick(() => {
    inputRef.value?.focus()
  })
}

function onKeydown(e) {
  if (e.key === 'Enter') {
    submitAnswer()
  }
}

const chartWidth = 260
const chartHeight = 120
const chartPadding = 30

const chartPoints = computed(() => {
  const history = scoreHistory.value
  if (history.length === 0) return ''

  const maxScore = Math.max(...history.map(h => h.score), 10)
  const availW = chartWidth - chartPadding * 2
  const availH = chartHeight - chartPadding * 2
  const step = history.length > 1 ? availW / (history.length - 1) : 0

  return history.map((h, i) => {
    const x = chartPadding + (history.length > 1 ? step * i : availW / 2)
    const y = chartHeight - chartPadding - (h.score / maxScore) * availH
    return { x, y, score: h.score, difficulty: h.difficulty, date: h.date, mode: h.mode }
  })
})

const chartPath = computed(() => {
  const pts = chartPoints.value
  if (pts.length === 0) return ''
  if (pts.length === 1) return ''
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
})

const chartAreaPath = computed(() => {
  const pts = chartPoints.value
  if (pts.length === 0) return ''
  if (pts.length === 1) return ''

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const lastPt = pts[pts.length - 1]
  const firstPt = pts[0]
  return `${linePath} L ${lastPt.x} ${chartHeight - chartPadding} L ${firstPt.x} ${chartHeight - chartPadding} Z`
})

watch(isLastFiveSeconds, (newVal, oldVal) => {
  if (newVal && isPlaying.value) {
    playTickSound()
  }
})

onMounted(() => {
  loadHistory()
})

onUnmounted(() => {
  clearTimer()
  clearFeedbackTimeout()
  clearComboEffectTimeout()
})
</script>

<template>
  <div class="game-wrapper">
    <div class="game-container">
      <div class="game-header">
        <h1>🔢 数学口算挑战</h1>
        <p>限时 {{ TOTAL_TIME }} 秒，看你能得多少分！</p>
      </div>

      <template v-if="isPlaying">
        <div class="progress-bar">
          <div
            class="progress-bar-fill"
            :style="{ width: timePercent + '%' }"
          ></div>
        </div>

        <div v-if="isDuoMode" class="duo-stats-bar">
          <div 
            class="player-stat" 
            :class="{ active: currentPlayer === 1 }"
          >
            <div class="player-label">玩家 1</div>
            <div class="player-score">{{ player1Score }}</div>
            <div class="player-status">{{ currentPlayer === 1 ? '作答中' : '等待中' }}</div>
          </div>
          <div class="vs-divider">VS</div>
          <div 
            class="player-stat" 
            :class="{ active: currentPlayer === 2 }"
          >
            <div class="player-label">玩家 2</div>
            <div class="player-score">{{ player2Score }}</div>
            <div class="player-status">{{ currentPlayer === 2 ? '作答中' : '等待中' }}</div>
          </div>
        </div>

        <div v-else class="stats-bar">
          <div class="stat-item">
            <div class="stat-label">当前得分</div>
            <div class="stat-value score">{{ score }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">难度</div>
            <div class="stat-value difficulty-badge" :style="{ color: currentConfig.color }">
              {{ currentConfig.emoji }} {{ currentConfig.label }}
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-label">剩余时间</div>
            <div class="stat-value time" :class="{ low: isTimeLow }">
              {{ timeLeft }}s
            </div>
          </div>
        </div>

        <div v-if="comboCount >= 2" class="combo-display">
          <span class="combo-count">🔥 {{ comboCount }} 连击!</span>
        </div>

        <Transition name="combo-effect">
          <div v-if="showComboEffect" class="combo-effect-overlay" :class="comboEffectType">
            <div class="combo-effect-content">
              <span class="combo-emoji">{{ comboEffectType === 'legendary' ? '👑' : comboEffectType === 'epic' ? '🌟' : comboEffectType === 'great' ? '⚡' : '✨' }}</span>
              <span class="combo-text">
                {{ comboEffectType === 'legendary' ? '传说连击!' : comboEffectType === 'epic' ? '史诗连击!' : comboEffectType === 'great' ? '超级连击!' : '连击!' }}
              </span>
            </div>
          </div>
        </Transition>

        <div class="question-area">
          <div class="question-text">{{ questionText }}</div>
          <div class="question-equals">= ?</div>
        </div>

        <div class="input-area">
          <input
            ref="inputRef"
            v-model="userAnswer"
            type="number"
            class="answer-input"
            placeholder="输入答案"
            @keydown="onKeydown"
            :disabled="feedbackType === 'wrong'"
          />
          <button
            class="submit-btn"
            @click="submitAnswer"
            :disabled="feedbackType === 'wrong'"
          >
            提交
          </button>
        </div>

        <div class="feedback">
          <span
            v-if="feedback"
            :class="feedbackType === 'correct' ? 'feedback-correct' : 'feedback-wrong'"
          >
            {{ feedback }}
          </span>
        </div>
      </template>

      <template v-else-if="isGameOver">
        <div v-if="isDuoMode" class="game-over-duo">
          <h2>🎮 游戏结束！</h2>
          
          <div class="final-scores-container">
            <div class="final-player-score" :class="{ winner: gameWinner === 1 }">
              <div class="final-player-label">玩家 1</div>
              <div class="final-player-score-value">{{ player1Score }}</div>
              <div v-if="gameWinner === 1" class="winner-badge">🏆 胜利!</div>
            </div>
            <div class="final-vs">VS</div>
            <div class="final-player-score" :class="{ winner: gameWinner === 2 }">
              <div class="final-player-label">玩家 2</div>
              <div class="final-player-score-value">{{ player2Score }}</div>
              <div v-if="gameWinner === 2" class="winner-badge">🏆 胜利!</div>
            </div>
          </div>
          
          <div v-if="gameWinner === 0" class="draw-message">
            🤝 平局！
          </div>
          

          
          <div class="game-over-buttons">
            <button class="home-btn" @click="goToHome">
              🏠 返回首页
            </button>
            <button class="restart-btn" @click="startGame">
              🔄 再来一局
            </button>
          </div>
        </div>
        
        <div v-else class="game-over">
          <h2>⏰ 时间到！</h2>
          <div class="final-score">{{ score }}</div>
          <div class="final-label">最终得分（{{ currentConfig.emoji }} {{ currentConfig.label }}模式）</div>
          <div class="game-over-buttons">
            <button class="home-btn" @click="goToHome">
              🏠 返回首页
            </button>
            <button class="restart-btn" @click="startGame">
              🔄 再玩一次
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="start-screen">
          <div class="start-icon">🎯</div>
          <div class="start-title">准备好挑战了吗？</div>

          <div class="mode-section">
            <div class="mode-label">选择模式</div>
            <div class="mode-buttons">
              <button
                v-for="(config, key) in GAME_MODES"
                :key="key"
                class="mode-btn"
                :class="{ active: gameMode === key }"
                @click="gameMode = key"
              >
                <span class="mode-icon">{{ config.icon }}</span>
                <span class="mode-name">{{ config.label }}</span>
              </button>
            </div>
          </div>

          <div class="difficulty-section">
            <div class="difficulty-label">选择难度</div>
            <div class="difficulty-buttons">
              <button
                v-for="(config, key) in DIFFICULTY_CONFIG"
                :key="key"
                class="difficulty-btn"
                :class="{ active: difficulty === key }"
                :style="difficulty === key ? { borderColor: config.color, background: config.color + '15', color: config.color } : {}"
                @click="difficulty = key"
              >
                <span class="diff-emoji">{{ config.emoji }}</span>
                <span class="diff-name">{{ config.label }}</span>
                <span class="diff-desc">{{ config.desc }}</span>
                <span class="diff-score">答对 +{{ config.scoreCorrect }}分</span>
              </button>
            </div>
          </div>

          <div class="start-rules">
            <div class="rule-item">
              <span class="rule-icon">⏱</span>
              <span>限时 {{ TOTAL_TIME }} 秒</span>
            </div>
            <div class="rule-item">
              <span class="rule-icon">✅</span>
              <span>答对得分（连击加成）</span>
            </div>
            <div class="rule-item">
              <span class="rule-icon">❌</span>
              <span>答错 -5 分 -3 秒</span>
            </div>
            <div class="rule-item" v-if="gameMode === 'duo'">
              <span class="rule-icon">👥</span>
              <span>双人轮流，各一轮决胜负</span>
            </div>
            <div class="rule-item">
              <span class="rule-icon">🔥</span>
              <span>3连击触发特效奖励</span>
            </div>
          </div>
          <button class="start-btn" @click="startGame">
            🚀 开始游戏
          </button>
        </div>
      </template>
    </div>

    <div class="history-panel" v-if="scoreHistory.length > 0">
      <div class="history-title">📊 历史得分</div>
      <svg :width="chartWidth" :height="chartHeight" class="chart-svg">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary-light)" stop-opacity="0.3" />
            <stop offset="100%" stop-color="var(--primary-light)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line
          :x1="chartPadding"
          :y1="chartHeight - chartPadding"
          :x2="chartWidth - chartPadding"
          :y2="chartHeight - chartPadding"
          stroke="#e2e8f0"
          stroke-width="1"
        />
        <line
          :x1="chartPadding"
          :y1="chartPadding"
          :x2="chartPadding"
          :y2="chartHeight - chartPadding"
          stroke="#e2e8f0"
          stroke-width="1"
        />
        <path v-if="chartAreaPath" :d="chartAreaPath" fill="url(#areaGrad)" />
        <path v-if="chartPath" :d="chartPath" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <g v-for="(pt, i) in chartPoints" :key="i">
          <circle :cx="pt.x" :cy="pt.y" r="4" fill="white" :stroke="DIFFICULTY_CONFIG[pt.difficulty]?.color || 'var(--primary)'" stroke-width="2.5" />
          <text :x="pt.x" :y="pt.y - 10" text-anchor="middle" font-size="11" font-weight="700" :fill="DIFFICULTY_CONFIG[pt.difficulty]?.color || 'var(--primary)'">{{ pt.score }}</text>
          <text :x="pt.x" :y="chartHeight - chartPadding + 16" text-anchor="middle" font-size="9" fill="#94a3b8">{{ pt.date }}</text>
        </g>
      </svg>
      <div class="history-legend">
        <span v-for="(config, key) in DIFFICULTY_CONFIG" :key="key" class="legend-item" v-if="scoreHistory.some(h => h.difficulty === key)">
          <span class="legend-dot" :style="{ background: config.color }"></span>
          {{ config.label }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.duo-stats-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafbff;
  border-bottom: 1px solid #e8ecf4;
}

.player-stat {
  flex: 1;
  text-align: center;
  padding: 12px 8px;
  border-radius: 12px;
  transition: all 0.3s ease;
  background: white;
  border: 2px solid transparent;
}

.player-stat.active {
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%);
  color: white;
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(79, 70, 229, 0.3);
}

.player-label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.player-score {
  font-size: 32px;
  font-weight: 900;
  line-height: 1;
  margin-bottom: 4px;
}

.player-status {
  font-size: 11px;
  opacity: 0.8;
}

.vs-divider {
  font-size: 18px;
  font-weight: 900;
  color: var(--text-secondary);
  padding: 0 16px;
}

.combo-display {
  text-align: center;
  padding: 8px 0;
  background: linear-gradient(90deg, transparent, var(--warning-bg), transparent);
  animation: comboGlow 1s ease infinite alternate;
}

.combo-count {
  font-size: 16px;
  font-weight: 800;
  color: var(--warning);
  text-shadow: 0 0 10px rgba(245, 158, 11, 0.3);
}

@keyframes comboGlow {
  from { opacity: 0.8; }
  to { opacity: 1; }
}

.combo-effect-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 100;
  pointer-events: none;
}

.combo-effect-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.combo-emoji {
  font-size: 80px;
  animation: comboBounce 0.6s ease;
}

.combo-text {
  font-size: 36px;
  font-weight: 900;
  color: white;
  text-shadow: 
    0 0 20px rgba(0, 0, 0, 0.5),
    2px 2px 0 var(--primary);
  animation: comboScale 0.6s ease;
  white-space: nowrap;
}

.combo-effect-overlay.good .combo-text {
  text-shadow: 0 0 20px rgba(0, 0, 0, 0.5), 2px 2px 0 var(--success);
}

.combo-effect-overlay.great .combo-text {
  text-shadow: 0 0 20px rgba(0, 0, 0, 0.5), 2px 2px 0 var(--warning);
}

.combo-effect-overlay.epic .combo-text {
  text-shadow: 0 0 20px rgba(0, 0, 0, 0.5), 2px 2px 0 #8b5cf6;
}

.combo-effect-overlay.legendary .combo-text {
  text-shadow: 0 0 20px rgba(0, 0, 0, 0.5), 2px 2px 0 var(--danger);
}

@keyframes comboBounce {
  0% { transform: scale(0) rotate(-20deg); opacity: 0; }
  50% { transform: scale(1.3) rotate(10deg); }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@keyframes comboScale {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); opacity: 1; }
}

.combo-effect-enter-active {
  animation: comboEffectIn 0.6s ease;
}

.combo-effect-leave-active {
  animation: comboEffectOut 0.3s ease;
}

@keyframes comboEffectIn {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
  100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}

@keyframes comboEffectOut {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(1.5); }
}

.mode-section {
  margin-bottom: 20px;
}

.mode-label {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.mode-buttons {
  display: flex;
  gap: 10px;
}

.mode-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 12px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.mode-btn.active {
  border-color: var(--primary);
  background: var(--primary-light) 15;
  color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2);
}

.mode-icon {
  font-size: 32px;
}

.mode-name {
  font-size: 14px;
  font-weight: 700;
}

.game-over-duo {
  padding: 36px 24px;
  text-align: center;
}

.game-over-duo h2 {
  font-size: 24px;
  color: var(--primary-dark);
  margin-bottom: 24px;
}

.final-scores-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.final-player-score {
  flex: 1;
  padding: 20px 16px;
  border-radius: 16px;
  background: #f8fafc;
  transition: all 0.3s ease;
}

.final-player-score.winner {
  background: linear-gradient(135deg, var(--success-bg), #d1fae5);
  transform: scale(1.05);
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.2);
}

.final-player-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.final-player-score-value {
  font-size: 48px;
  font-weight: 900;
  color: var(--primary);
  line-height: 1;
  margin-bottom: 8px;
}

.winner-badge {
  font-size: 16px;
  font-weight: 700;
  color: var(--success);
}

.final-vs {
  font-size: 24px;
  font-weight: 900;
  color: var(--text-secondary);
}

.draw-message {
  font-size: 20px;
  font-weight: 700;
  color: var(--warning);
  margin-bottom: 32px;
}

@media (max-width: 768px) {
  .duo-stats-bar {
    padding: 12px 16px;
  }
  
  .player-score {
    font-size: 26px;
  }
  
  .combo-emoji {
    font-size: 60px;
  }
  
  .combo-text {
    font-size: 28px;
  }
  
  .final-player-score-value {
    font-size: 36px;
  }
}
</style>
