<template>
  <aside class="sidebar">
    <div class="section">
      <h3>{{ t('sidebar.watchlistTitle') }}</h3>

      <div class="search-wrap" ref="searchWrap">
        <input
          v-model="query"
          class="search-input"
          :placeholder="t('sidebar.searchPlaceholder')"
          @input="onInput"
          @focus="showDropdown = true"
          autocomplete="off"
        />
        <div v-if="showDropdown && (isSearching || results.length > 0 || showEmpty)" class="dropdown">
          <div v-if="isSearching" class="dropdown-hint">{{ t('sidebar.searching') }}</div>
          <div v-else-if="results.length === 0" class="dropdown-hint">{{ t('sidebar.noResults') }}</div>
          <div
            v-for="item in results"
            :key="item.symbol"
            class="dropdown-item"
            :class="{ 'is-added': isAdded(item.code) }"
            @mousedown.prevent="selectStock(item)"
          >
            <span class="item-code">{{ item.code }}</span>
            <span class="item-name">{{ item.name }}</span>
            <span v-if="isAdded(item.code)" class="item-added">✓</span>
          </div>
        </div>
      </div>

      <div v-for="stock in store.state.watchlist" :key="stock.code" class="stock-item">
        <span class="dot" :style="{ backgroundColor: stock.color }"></span>
        <span class="code">{{ stock.code }}</span>
        <span class="name">{{ stock.name }}</span>
        <button class="remove-stock-btn" @click="store.removeStock(stock.code)">×</button>
      </div>
    </div>

    <div class="divider"></div>

    <div class="section">
      <input
        v-model="eventQuery"
        class="search-input event-search-input"
        :placeholder="t('sidebar.eventSearchPlaceholder')"
        autocomplete="off"
      />
      <template v-if="eventQuery.trim()">
        <div v-if="eventSearchResults.length === 0" class="upcoming-empty">{{ t('sidebar.noSearchResults') }}</div>
        <div
          v-for="event in eventSearchResults"
          :key="event.id"
          class="upcoming-item"
          @click="goToDate(event.date)"
        >
          <EventTypeIcon :type="event.type" :size="14" :style="{ color: event.color, flexShrink: 0 }" />
          <div class="upcoming-info">
            <span class="upcoming-title">{{ event.title }}</span>
            <span class="upcoming-date">{{ event.date }}</span>
          </div>
        </div>
      </template>
    </div>

    <div class="divider"></div>

    <div class="section">
      <h3>{{ t('sidebar.upcomingTitle') }}</h3>
      <div v-if="store.upcomingEvents.value.length === 0" class="upcoming-empty">
        {{ t('sidebar.noUpcoming') }}
      </div>
      <div
        v-for="event in store.upcomingEvents.value"
        :key="event.id"
        class="upcoming-item"
        @click="goToDate(event.date)"
      >
        <EventTypeIcon :type="event.type" :size="13" :style="{ color: event.color, flexShrink: 0 }" />
        <span class="upcoming-title">{{ event.title }}</span>
        <span class="upcoming-badge" :style="{ background: relativeDateColor(event.date) + '18', color: relativeDateColor(event.date) }">
          {{ relativeDate(event.date) }}
        </span>
      </div>
    </div>

    <div class="divider"></div>

    <div class="section">
      <h3>{{ t('sidebar.eventTypesTitle') }}</h3>
      <div
        v-for="(type, key) in store.EVENT_TYPES"
        :key="key"
        class="type-item"
        :class="{ 'is-inactive': !store.state.eventTypeFilters.includes(key) }"
        @click="store.toggleEventTypeFilter(key)"
      >
        <EventTypeIcon :type="key" :size="16" :style="{ color: type.color }" />
        <span>{{ t(type.labelKey) }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCalendarStore } from '../../stores/calendarStore'
import { searchStocks, fetchStockEvents } from '../../services/yahooFinance'
import EventTypeIcon from '../icons/EventTypeIcon.vue'

const { t } = useI18n()
const store = useCalendarStore()

const query = ref('')
const results = ref([])
const isSearching = ref(false)
const showDropdown = ref(false)
const showEmpty = ref(false)
const searchWrap = ref(null)

const eventQuery = ref('')
const eventSearchResults = computed(() => {
  const q = eventQuery.value.trim().toLowerCase()
  if (!q) return []
  return store.state.events
    .filter(e => e.title.toLowerCase().includes(q) || e.stockCode.toLowerCase().includes(q))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 20)
})

let debounceTimer = null

function onInput() {
  showDropdown.value = true
  showEmpty.value = false
  results.value = []
  clearTimeout(debounceTimer)
  if (!query.value.trim()) {
    isSearching.value = false
    return
  }
  isSearching.value = true
  debounceTimer = setTimeout(async () => {
    const res = await searchStocks(query.value)
    results.value = res
    showEmpty.value = res.length === 0
    isSearching.value = false
  }, 350)
}

function relativeDate(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((new Date(dateStr) - today) / 86400000)
  if (diff === 0) return t('sidebar.today')
  if (diff === 1) return t('sidebar.tomorrow')
  return t('sidebar.daysLater', { n: diff })
}

function relativeDateColor(dateStr) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const diff = Math.round((new Date(dateStr) - today) / 86400000)
  if (diff === 0) return '#1a5c3a'
  if (diff === 1) return '#d97706'
  return '#6b7280'
}

function goToDate(dateStr) {
  const [y, m] = dateStr.split('-').map(Number)
  store.state.currentYear = y
  store.state.currentMonth = m - 1
  store.state.selectedDate = dateStr
  store.state.activeTab = 'calendar'
}

async function selectStock(item) {
  if (!isAdded(item.code)) {
    store.addStock(item)
    const added = store.state.watchlist.find(s => s.code === item.code)
    const events = await fetchStockEvents(item.symbol, item.code, item.name, added?.color ?? '#22c55e')
    events.forEach(e => store.addEvent(e))
  }
  query.value = ''
  results.value = []
  showDropdown.value = false
  showEmpty.value = false
}

function isAdded(code) {
  return store.state.watchlist.some(s => s.code === code)
}

function onClickOutside(e) {
  if (searchWrap.value && !searchWrap.value.contains(e.target)) {
    showDropdown.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.sidebar {
  width: 220px;
  flex-shrink: 0;
  padding: 16px 14px;
  border-right: 1px solid #f0ede6;
  overflow: visible;
  background: white;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #f0ede6;
    overflow-y: auto;
  }
}

h3 {
  font-size: 10px;
  font-weight: 700;
  color: #bbb;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  margin: 0 0 10px;
}

.section { margin-bottom: 4px; }

.divider { height: 1px; background: #f0ede6; margin: 14px 0; }

/* Search */
.search-wrap { position: relative; margin-bottom: 10px; }

.search-input {
  width: 100%;
  padding: 7px 10px;
  border: 1px solid #ece9e2;
  border-radius: 8px;
  font-size: 12px;
  outline: none;
  background: #f7f5f1;
  color: #333;
  transition: border-color 0.15s, background 0.15s;
}

.search-input:focus { border-color: #1a5c3a; background: white; }

.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  z-index: 200;
  max-height: 200px;
  overflow-y: auto;
}

.dropdown-hint { padding: 10px 12px; font-size: 13px; color: #aaa; }

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  font-size: 13px;
  cursor: pointer;
}

.dropdown-item:hover { background: #f5f5f5; }
.dropdown-item.is-added { opacity: 0.5; cursor: default; }

.item-code { font-weight: 600; color: #1a1a1a; flex-shrink: 0; }
.item-name { color: #555; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item-added { color: #1a5c3a; font-size: 12px; }

/* Stock list */
.stock-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 6px;
  margin: 0 -6px;
  border-radius: 7px;
  font-size: 13px;
  transition: background 0.12s;
}

.stock-item:hover { background: #f5f3ef; }
.stock-item:hover .remove-stock-btn { opacity: 1; }

.remove-stock-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
  padding: 0 2px;
  opacity: 0;
  transition: opacity 0.15s, color 0.15s;
}

.remove-stock-btn:hover { color: #ef4444; }

.type-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 6px;
  margin: 0 -6px;
  font-size: 13px;
  cursor: pointer;
  border-radius: 7px;
  transition: opacity 0.15s, background 0.12s;
}

.type-item:hover { background: #f5f3ef; }
.type-item.is-inactive { opacity: 0.3; }

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.code { font-weight: 600; color: #1a1a1a; font-size: 12px; }
.name { color: #666; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }

/* Upcoming events */
.upcoming-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 6px;
  margin: 0 -6px;
  border-radius: 7px;
  cursor: pointer;
  transition: background 0.12s;
}

.upcoming-item:hover { background: #f5f3ef; }

.upcoming-title {
  flex: 1;
  font-size: 12px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upcoming-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.upcoming-empty { font-size: 12px; color: #ccc; padding: 4px 0; }

.event-search-input { margin-bottom: 8px; }
</style>
