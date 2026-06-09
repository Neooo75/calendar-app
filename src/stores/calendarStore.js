import { reactive, computed, watch } from 'vue'

const EVENT_TYPES = {
  earnings: { labelKey: 'eventTypes.earnings', color: '#22c55e' },
  dividend: { labelKey: 'eventTypes.dividend', color: '#3b82f6' },
  ipo: { labelKey: 'eventTypes.ipo', color: '#f59e0b' },
  custom: { labelKey: 'eventTypes.custom', color: '#a855f7' },
  reminder: { labelKey: 'eventTypes.reminder', color: '#ef4444' },
}

const COLOR_PALETTE = ['#22c55e', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#84cc16']

const STOCKS = [
  { code: '2330', name: '台積電', color: '#22c55e' },
  { code: '2317', name: '鴻海', color: '#3b82f6' },
  { code: '2454', name: '聯發科', color: '#a855f7' },
]

const DEFAULT_EVENTS = [
  { id: 1, date: '2026-06-12', stockCode: '2330', stockName: '台積電', type: 'earnings', title: '2330 台積電 Q2 財報', color: '#22c55e' },
  { id: 2, date: '2026-06-18', stockCode: '2454', stockName: '聯發科', type: 'dividend', title: '2454 聯發科 除息', color: '#3b82f6' },
  { id: 3, date: '2026-06-25', stockCode: '2317', stockName: '鴻海', type: 'custom', title: '2317 鴻海法說會', color: '#a855f7' },
]

const LS_KEY = 'calendarAppState'

function loadSaved() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const saved = loadSaved()

const state = reactive({
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth(),
  selectedDate: new Date().toISOString().slice(0, 10),
  activeTab: 'calendar',
  watchlist: saved?.watchlist ?? [...STOCKS],
  eventTypeFilters: saved?.eventTypeFilters ?? Object.keys(EVENT_TYPES),
  events: saved?.events ?? [...DEFAULT_EVENTS],
})

watch(
  () => ({ watchlist: state.watchlist, events: state.events, eventTypeFilters: state.eventTypeFilters }),
  (val) => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(val)) } catch {}
  },
  { deep: true }
)

const filteredEvents = computed(() =>
  state.events.filter(e => state.eventTypeFilters.includes(e.type))
)

const upcomingEvents = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const limit = new Date(today)
  limit.setDate(limit.getDate() + 7)
  return state.events
    .filter(e => {
      const d = new Date(e.date)
      return d >= today && d <= limit && state.eventTypeFilters.includes(e.type)
    })
    .sort((a, b) => a.date.localeCompare(b.date))
})

function eventsForDate(dateStr) {
  return filteredEvents.value.filter(e => e.date === dateStr)
}

function addEvent(event) {
  state.events.push({ ...event, id: Date.now() })
}

function removeEvent(id) {
  const idx = state.events.findIndex(e => e.id === id)
  if (idx !== -1) state.events.splice(idx, 1)
}

function prevMonth() {
  if (state.currentMonth === 0) {
    state.currentMonth = 11
    state.currentYear--
  } else {
    state.currentMonth--
  }
}

function nextMonth() {
  if (state.currentMonth === 11) {
    state.currentMonth = 0
    state.currentYear++
  } else {
    state.currentMonth++
  }
}

function goToToday() {
  const now = new Date()
  state.currentYear = now.getFullYear()
  state.currentMonth = now.getMonth()
  state.selectedDate = now.toISOString().slice(0, 10)
}

function toggleEventTypeFilter(type) {
  const idx = state.eventTypeFilters.indexOf(type)
  if (idx === -1) state.eventTypeFilters.push(type)
  else state.eventTypeFilters.splice(idx, 1)
}

function addStock({ code, name, symbol }) {
  if (state.watchlist.find(s => s.code === code)) return
  const color = COLOR_PALETTE[state.watchlist.length % COLOR_PALETTE.length]
  state.watchlist.push({ code, name, symbol, color })
}

function removeStock(code) {
  const idx = state.watchlist.findIndex(s => s.code === code)
  if (idx !== -1) state.watchlist.splice(idx, 1)
}

export function useCalendarStore() {
  return { state, filteredEvents, upcomingEvents, eventsForDate, addEvent, removeEvent, prevMonth, nextMonth, goToToday, toggleEventTypeFilter, addStock, removeStock, EVENT_TYPES, STOCKS }
}
