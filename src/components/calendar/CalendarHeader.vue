<template>
  <div class="calendar-header">
    <button class="nav-btn" @click="store.prevMonth()">‹</button>
    <h2>{{ t('calendar.yearMonth', { year: store.state.currentYear, month: store.state.currentMonth + 1 }) }}</h2>
    <button class="nav-btn" @click="store.nextMonth()">›</button>
    <button class="today-btn" @click="store.goToToday()">{{ t('calendar.today') }}</button>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useCalendarStore } from '../../stores/calendarStore'

const { t } = useI18n()
const store = useCalendarStore()
</script>

<style scoped>
.calendar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  border-bottom: 1px solid #f0ede6;
}

h2 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  letter-spacing: -0.3px;
  margin: 0;
  min-width: 120px;
}

.nav-btn {
  background: #f5f2ed;
  border: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  font-size: 17px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: background 0.15s, color 0.15s;
}

.nav-btn:hover { background: #1a5c3a; color: white; }

.today-btn {
  margin-left: 6px;
  background: transparent;
  border: 1px solid #d0ccc4;
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  color: #555;
  transition: all 0.15s;
}

.today-btn:hover { border-color: #1a5c3a; color: #1a5c3a; background: #f0f9f4; }
</style>
