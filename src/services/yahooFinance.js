const TWSE_URL = '/api/twse/v1/exchangeReport/STOCK_DAY_ALL'
const TPEX_URL = '/api/tpex/openapi/v1/tpex_mainboard_quotes'
const CACHE_KEY = 'twStockListCache'
const CACHE_TTL = 6 * 60 * 60 * 1000 // 6 hours

let memCache = null

async function loadStockList() {
  if (memCache) return memCache

  const raw = sessionStorage.getItem(CACHE_KEY)
  if (raw) {
    const { data, time } = JSON.parse(raw)
    if (Date.now() - time < CACHE_TTL) {
      memCache = data
      return data
    }
  }

  const [twse, tpex] = await Promise.allSettled([
    fetch(TWSE_URL).then(r => r.json()),
    fetch(TPEX_URL).then(r => r.json()),
  ])

  const list = [
    ...(twse.status === 'fulfilled' ? twse.value.map(s => ({ code: s.Code, name: s.Name })) : []),
    ...(tpex.status === 'fulfilled' ? tpex.value.map(s => ({ code: s.SecuritiesCompanyCode, name: s.CompanyName })) : []),
  ]

  sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: list, time: Date.now() }))
  memCache = list
  return list
}

function tsToDateStr(raw) {
  return new Date(raw * 1000).toISOString().slice(0, 10)
}

function parseRocDate(rocStr) {
  const m = rocStr.match(/(\d+)年(\d+)月(\d+)日/)
  if (!m) return null
  return `${parseInt(m[1]) + 1911}-${m[2]}-${m[3]}`
}

async function fetchYFDividends(symbol, stockCode, stockName, stockColor) {
  const now = Math.floor(Date.now() / 1000)
  const p1 = now - 2 * 365 * 24 * 3600
  const p2 = now + 365 * 24 * 3600
  const url = `/api/yahoo/v8/finance/chart/${encodeURIComponent(symbol)}?events=div,earnings&period1=${p1}&period2=${p2}&interval=1d`
  const res = await fetch(url)
  if (!res.ok) return []
  const data = await res.json()
  const evts = data?.chart?.result?.[0]?.events ?? {}
  const events = []

  for (const v of Object.values(evts.dividends ?? {})) {
    events.push({
      date: tsToDateStr(v.date),
      stockCode, stockName,
      type: 'dividend',
      title: `${stockCode} ${stockName} 除息 (NT$${Number(v.amount).toFixed(2)})`,
      color: stockColor,
    })
  }
  for (const v of Object.values(evts.earnings ?? {})) {
    events.push({
      date: tsToDateStr(v.date),
      stockCode, stockName,
      type: 'earnings',
      title: `${stockCode} ${stockName} 財報公布`,
      color: stockColor,
    })
  }
  return events
}

function toTWSEDateStr(d) {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

async function fetchTWSEExDividend(stockCode, stockName, stockColor) {
  const now = new Date()
  const start = new Date(now.getFullYear() - 2, now.getMonth(), now.getDate())
  const end = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
  const url = `https://www.twse.com.tw/rwd/zh/exRight/TWT49U?response=json&startDate=${toTWSEDateStr(start)}&endDate=${toTWSEDateStr(end)}`
  const res = await fetch(url)
  if (!res.ok) return []
  const data = await res.json()
  if (data.stat !== 'OK' || !data.data) return []
  return data.data
    .filter(row => row[1] === stockCode)
    .map(row => {
      const date = parseRocDate(row[0])
      if (!date) return null
      const typeLabel = row[6] === '息' ? '除息' : row[6] === '權' ? '除權' : '除權息'
      return {
        date, stockCode, stockName,
        type: 'dividend',
        title: `${stockCode} ${stockName} ${typeLabel}`,
        color: stockColor,
      }
    })
    .filter(Boolean)
}

export async function fetchStockEvents(symbol, stockCode, stockName, stockColor) {
  const [yfEvents, twseEvents] = await Promise.allSettled([
    fetchYFDividends(symbol, stockCode, stockName, stockColor),
    fetchTWSEExDividend(stockCode, stockName, stockColor),
  ])

  const all = [
    ...(yfEvents.status === 'fulfilled' ? yfEvents.value : []),
    ...(twseEvents.status === 'fulfilled' ? twseEvents.value : []),
  ]

  // 去重：同一天同一類型只保留一筆
  const seen = new Set()
  return all.filter(e => {
    const key = `${e.date}-${e.type}-${e.stockCode}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export async function searchStocks(query) {
  if (!query.trim()) return []
  const q = query.trim()
  const stocks = await loadStockList()
  return stocks
    .filter(s => s.code.startsWith(q) || s.name.includes(q))
    .slice(0, 8)
    .map(s => ({ code: s.code, name: s.name, symbol: s.code + '.TW' }))
}
