<template>
  <div class="calendar-grid">
    <div class="weekdays">
      <span v-for="(day, idx) in weekdays" :key="day" :class="{ 'is-sunday': idx === 0, 'is-saturday': idx === 6 }">{{ day }}</span>
    </div>
    <div class="days">
      <div
        v-for="cell in calendarCells"
        :key="cell.key"
        class="day-cell"
        :class="{
          'is-other-month': !cell.currentMonth,
          'is-today': cell.isToday,
          'is-selected': cell.dateStr === store.state.selectedDate,
          'has-events': cell.events.length > 0,
        }"
        @click="cell.currentMonth && selectDate(cell.dateStr)"
      >
        <span class="day-number" :class="{ 'is-sunday': cell.dayOfWeek === 0, 'is-saturday': cell.dayOfWeek === 6 }">
          {{ cell.day }}
        </span>
        <div class="events-preview">
          <div
            v-for="event in cell.events.slice(0, 2)"
            :key="event.id"
            class="event-chip"
            :style="{ backgroundColor: event.color + '22', color: event.color, borderColor: event.color + '44' }"
          >
            <EventTypeIcon :type="event.type" :size="10" style="flex-shrink:0" />
            <span>{{ event.title }}</span>
          </div>
          <div v-if="cell.events.length > 2" class="event-more">+{{ cell.events.length - 2 }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCalendarStore } from '../../stores/calendarStore'
import EventTypeIcon from '../icons/EventTypeIcon.vue'

const { tm } = useI18n()
const store = useCalendarStore()
const weekdays = computed(() => tm('calendar.weekdays'))

const calendarCells = computed(() => {
  const { currentYear, currentMonth } = store.state
  const allEvents = store.filteredEvents.value  // explicit reactive dependency
  const firstDay = new Date(currentYear, currentMonth, 1)
  const lastDay = new Date(currentYear, currentMonth + 1, 0)
  const today = new Date().toISOString().slice(0, 10)

  const cells = []

  for (let i = 0; i < firstDay.getDay(); i++) {
    const d = new Date(currentYear, currentMonth, -firstDay.getDay() + i + 1)
    const dateStr = d.toISOString().slice(0, 10)
    cells.push({ key: `prev-${i}`, day: d.getDate(), dateStr, currentMonth: false, isToday: false, dayOfWeek: d.getDay(), events: [] })
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(currentYear, currentMonth, d)
    const dateStr = date.toISOString().slice(0, 10)
    cells.push({
      key: dateStr, day: d, dateStr, currentMonth: true,
      isToday: dateStr === today, dayOfWeek: date.getDay(),
      events: allEvents.filter(e => e.date === dateStr),
    })
  }

  const remaining = 42 - cells.length
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(currentYear, currentMonth + 1, i)
    cells.push({ key: `next-${i}`, day: i, dateStr: d.toISOString().slice(0, 10), currentMonth: false, isToday: false, dayOfWeek: d.getDay(), events: [] })
  }

  return cells
})

function selectDate(dateStr) {
  store.state.selectedDate = dateStr
}
</script>

<style scoped>
.calendar-grid { flex: 1; overflow: hidden; width: 100%; }

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0;
  color: #aaa;
  padding: 10px 0;
  background: #fafaf8;
  border-bottom: 1px solid #f0ede6;
  overflow: hidden;
}

.weekdays .is-sunday { color: #ef4444; }
.weekdays .is-saturday { color: #3b82f6; }

.days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}

.day-cell {
  min-height: 90px;
  min-width: 0;
  padding: 6px;
  border-right: 1px solid #f5f3ef;
  border-bottom: 1px solid #f5f3ef;
  cursor: pointer;
  overflow: hidden;
  transition: background 0.12s;
}

.day-cell:hover { background: #f8f7f4; }
.day-cell.is-selected { background: #f0ede6; }
.day-cell.is-other-month { cursor: default; }
.day-cell.is-other-month .day-number { color: #ddd; }

.day-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-size: 13px;
  border-radius: 50%;
  font-weight: 500;
}

.day-cell.is-today .day-number {
  background: #1a5c3a;
  color: white;
  font-weight: 700;
  box-shadow: 0 2px 6px rgba(26, 92, 58, 0.35);
}

.day-number.is-sunday { color: #ef4444; }
.day-number.is-saturday { color: #3b82f6; }
.day-cell.is-today .day-number.is-sunday,
.day-cell.is-today .day-number.is-saturday { color: white; }

.events-preview { margin-top: 3px; display: flex; flex-direction: column; gap: 2px; }

.event-chip {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 999px;
  border: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 3px;
}

.event-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-more { font-size: 11px; color: #888; padding-left: 4px; }

@media (max-width: 768px) {
  .day-cell {
    min-height: 56px;
    padding: 4px;
  }

  .day-number {
    width: 24px;
    height: 24px;
    font-size: 12px;
  }

  .event-chip {
    font-size: 10px;
    padding: 1px 3px;
    gap: 2px;
  }
}

@media (max-width: 480px) {
  .events-preview { display: none; }

  .day-cell.has-events::after {
    content: '';
    display: block;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #1a5c3a;
    margin: 2px auto 0;
  }
}
</style>
