<template>
  <div class="app">
    <header class="app-header">
      <h1>{{ t('appTitle') }}</h1>
      <div class="tabs desktop-tabs">
        <button :class="{ active: store.state.activeTab === 'calendar' }" @click="store.state.activeTab = 'calendar'">{{ t('tabs.calendar') }}</button>
        <button :class="{ active: store.state.activeTab === 'watchlist' }" @click="store.state.activeTab = 'watchlist'">{{ t('tabs.watchlist') }}</button>
      </div>
      <button class="lang-btn" @click="toggleLocale">{{ t('language.switchTo') }}</button>
    </header>

    <div class="main-layout">
      <Sidebar :class="{ 'mobile-hidden': store.state.activeTab !== 'watchlist' }" />
      <div class="content" :class="{ 'mobile-hidden': store.state.activeTab !== 'calendar' }">
        <div class="calendar-card">
          <CalendarHeader />
          <CalendarGrid />
        </div>
        <DayDetail />
      </div>
    </div>

    <nav class="bottom-nav">
      <button :class="{ active: store.state.activeTab === 'calendar' }" @click="store.state.activeTab = 'calendar'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <span>{{ t('tabs.calendar') }}</span>
      </button>
      <button :class="{ active: store.state.activeTab === 'watchlist' }" @click="store.state.activeTab = 'watchlist'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="0.5" fill="currentColor"/><circle cx="3" cy="12" r="0.5" fill="currentColor"/><circle cx="3" cy="18" r="0.5" fill="currentColor"/>
        </svg>
        <span>{{ t('tabs.watchlist') }}</span>
      </button>
    </nav>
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
  position: sticky;
  top: 0;
  z-index: 50;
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

/* Bottom nav — mobile only */
.bottom-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 58px;
  background: white;
  border-top: 1px solid #eee;
  z-index: 100;
}

.bottom-nav button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: none;
  border: none;
  cursor: pointer;
  color: #aaa;
  font-size: 11px;
  padding: 6px 0;
}

.bottom-nav button.active { color: #1a5c3a; }

/* Mobile */
@media (max-width: 768px) {
  .desktop-tabs { display: none; }
  .bottom-nav { display: flex; }

  .main-layout {
    margin: 0;
    border-radius: 0;
    box-shadow: none;
    padding-bottom: 58px;
    flex-direction: column;
  }

  .mobile-hidden { display: none !important; }

  .calendar-card {
    border-radius: 0;
    border-left: none;
    border-right: none;
    margin: 0;
  }

  .app-header {
    padding: 12px 16px;
  }

  h1 { font-size: 17px; }
}
</style>
