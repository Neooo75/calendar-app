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
  padding: 16px;
  border-bottom: 1px solid #eee;
}

h2 { font-size: 20px; font-weight: 600; color: #1a1a1a; margin: 0; }

.nav-btn {
  background: #f0ede6;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #555;
}

.nav-btn:hover { background: #e5e1d8; }

.today-btn {
  margin-left: 8px;
  background: #f0ede6;
  border: none;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  color: #333;
}

.today-btn:hover { background: #e5e1d8; }
</style>
