<template>
  <div class="app">
    <header class="app-header">
      <h1>{{ t('appTitle') }}</h1>
      <div class="tabs">
        <button :class="{ active: store.state.activeTab === 'calendar' }" @click="store.state.activeTab = 'calendar'">{{ t('tabs.calendar') }}</button>
        <button :class="{ active: store.state.activeTab === 'watchlist' }" @click="store.state.activeTab = 'watchlist'">{{ t('tabs.watchlist') }}</button>
      </div>
      <button class="lang-btn" @click="toggleLocale">{{ t('language.switchTo') }}</button>
    </header>

    <div class="main-layout">
      <Sidebar />
      <div class="content">
        <div class="calendar-card">
          <CalendarHeader />
          <CalendarGrid />
        </div>
        <DayDetail />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import Sidebar from './components/calendar/Sidebar.vue'
import CalendarHeader from './components/calendar/CalendarHeader.vue'
import CalendarGrid from './components/calendar/CalendarGrid.vue'
import DayDetail from './components/calendar/DayDetail.vue'
import { useCalendarStore } from './stores/calendarStore'

const { t, locale } = useI18n()
const store = useCalendarStore()

function toggleLocale() {
  locale.value = locale.value === 'zhTW' ? 'en' : 'zhTW'
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f2eb; }

.app { min-height: 100vh; display: flex; flex-direction: column; }

.app-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #eee;
}

h1 { font-size: 20px; font-weight: 700; color: #1a1a1a; }

.tabs { display: flex; gap: 4px; }

.tabs button {
  padding: 8px 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  color: #555;
}

.tabs button.active {
  background: #1a5c3a;
  color: white;
  border-color: #1a5c3a;
}

.lang-btn {
  margin-left: auto;
  padding: 6px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 13px;
  color: #555;
}

.lang-btn:hover { background: #f5f5f5; }

.main-layout {
  display: flex;
  flex: 1;
  max-width: 1200px;
  margin: 20px auto;
  width: 100%;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}

.content { flex: 1; display: flex; flex-direction: column; min-width: 0; }

.calendar-card {
  flex: 1;
  border: 1px solid #e8e4da;
  border-radius: 12px;
  margin: 12px;
  overflow: hidden;
  background: white;
}
</style>
