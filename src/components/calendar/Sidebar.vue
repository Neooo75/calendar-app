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
        <EventTypeIcon :type="event.type" :size="14" :style="{ color: event.color, flexShrink: 0 }" />
        <div class="upcoming-info">
          <span class="upcoming-title">{{ event.title }}</span>
          <span class="upcoming-date">{{ relativeDate(event.date) }}</span>
        </div>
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
import { ref, onMounted, onBeforeUnmount } from 'vue'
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
  width: 210px;
  flex-shrink: 0;
  padding: 20px 16px;
  border-right: 1px solid #eee;
  overflow: visible;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #eee;
    overflow-y: auto;
  }
}

h3 { font-size: 13px; color: #888; margin: 0 0 10px; font-weight: 500; }

.section { margin-bottom: 8px; }

.divider { height: 1px; background: #eee; margin: 16px 0; }

/* Search */
.search-wrap { position: relative; margin-bottom: 10px; }

.search-input {
  width: 100%;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 13px;
  outline: none;
  background: #fafafa;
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
  gap: 8px;
  padding: 5px 0;
  font-size: 14px;
}

.stock-item:hover .remove-stock-btn { opacity: 1; }

.remove-stock-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 16px;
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
  padding: 6px 0;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.type-item.is-inactive { opacity: 0.35; }

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.code { font-weight: 600; color: #1a1a1a; }
.name { color: #555; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Upcoming events */
.upcoming-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 0;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
}

.upcoming-item:last-child { border-bottom: none; }
.upcoming-item:hover { background: #fafaf8; margin: 0 -4px; padding-left: 4px; padding-right: 4px; border-radius: 6px; }

.upcoming-info { flex: 1; min-width: 0; }

.upcoming-title {
  font-size: 12px;
  color: #333;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upcoming-date {
  font-size: 11px;
  color: #aaa;
  margin-top: 2px;
  display: block;
}

.upcoming-empty { font-size: 13px; color: #ccc; padding: 6px 0; }
</style>
