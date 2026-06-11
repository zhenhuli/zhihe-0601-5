const BORROW_KEY = 'library_borrow_records'
const FAVORITE_KEY = 'library_favorites'
const USER_KEY = 'library_user_info'

const BORROW_DAYS = 30
const RENEW_DAYS = 30

export function getBorrowRecords() {
  const data = localStorage.getItem(BORROW_KEY)
  return data ? JSON.parse(data) : []
}

export function saveBorrowRecords(records) {
  localStorage.setItem(BORROW_KEY, JSON.stringify(records))
}

export function borrowBook(book) {
  const records = getBorrowRecords()
  const existing = records.find(r => r.bookId === book.id && r.status !== 'returned')
  if (existing) {
    return { success: false, message: '您已借阅过此书，尚未归还' }
  }
  
  const borrowDate = new Date()
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + BORROW_DAYS)
  
  const record = {
    id: Date.now(),
    bookId: book.id,
    bookTitle: book.title,
    bookAuthor: book.author,
    bookCover: book.cover,
    borrowDate: borrowDate.toISOString(),
    dueDate: dueDate.toISOString(),
    status: 'borrowing',
    renewCount: 0,
    lastRenewDate: null
  }
  
  records.unshift(record)
  saveBorrowRecords(records)
  return { success: true, message: '借阅成功', record }
}

export function returnBook(recordId) {
  const records = getBorrowRecords()
  const record = records.find(r => r.id === recordId)
  if (!record) return { success: false, message: '记录不存在' }
  
  record.status = 'returned'
  record.returnDate = new Date().toISOString()
  saveBorrowRecords(records)
  return { success: true, message: '归还成功' }
}

export function renewBook(recordId) {
  const records = getBorrowRecords()
  const record = records.find(r => r.id === recordId)
  if (!record) return { success: false, message: '记录不存在' }
  
  if (record.renewCount >= 1) {
    return { success: false, message: '每月仅限续借一次' }
  }
  
  const now = new Date()
  const currentDue = new Date(record.dueDate)
  const newDue = new Date(Math.max(now.getTime(), currentDue.getTime()))
  newDue.setDate(newDue.getDate() + RENEW_DAYS)
  
  record.dueDate = newDue.toISOString()
  record.renewCount += 1
  record.lastRenewDate = now.toISOString()
  
  saveBorrowRecords(records)
  return { success: true, message: '续借成功', record }
}

export function getFavorites() {
  const data = localStorage.getItem(FAVORITE_KEY)
  return data ? JSON.parse(data) : []
}

export function saveFavorites(favorites) {
  localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites))
}

export function addFavorite(book) {
  const favorites = getFavorites()
  if (favorites.some(f => f.bookId === book.id)) {
    return { success: false, message: '已在收藏夹中' }
  }
  
  favorites.unshift({
    bookId: book.id,
    bookTitle: book.title,
    bookAuthor: book.author,
    bookCover: book.cover,
    addDate: new Date().toISOString()
  })
  
  saveFavorites(favorites)
  return { success: true, message: '收藏成功' }
}

export function removeFavorite(bookId) {
  const favorites = getFavorites()
  const index = favorites.findIndex(f => f.bookId === bookId)
  if (index === -1) return { success: false, message: '未收藏' }
  
  favorites.splice(index, 1)
  saveFavorites(favorites)
  return { success: true, message: '已取消收藏' }
}

export function isFavorite(bookId) {
  const favorites = getFavorites()
  return favorites.some(f => f.bookId === bookId)
}

export function getOverdueBooks() {
  const records = getBorrowRecords()
  const now = new Date()
  
  return records.filter(r => {
    if (r.status !== 'borrowing') return false
    const dueDate = new Date(r.dueDate)
    return now > dueDate
  }).map(r => {
    const dueDate = new Date(r.dueDate)
    const overdueDays = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24))
    return { ...r, overdueDays }
  })
}

export function getBorrowingCount() {
  const records = getBorrowRecords()
  return records.filter(r => r.status === 'borrowing').length
}

export function getOverdueCount() {
  return getOverdueBooks().length
}

export function isBookBorrowed(bookId) {
  const records = getBorrowRecords()
  return records.some(r => r.bookId === bookId && r.status === 'borrowing')
}
