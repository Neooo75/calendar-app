<template>
  <div class="day-detail">
    <div class="detail-header">
      <span class="detail-date">{{ formattedDate }}</span>
      <button class="add-btn" @click="showModal = true">{{ t('dayDetail.addEvent') }}</button>
    </div>
    <div class="events-list">
      <div v-if="events.length === 0" class="empty">{{ t('dayDetail.noEvents') }}</div>
      <div v-for="event in events" :key="event.id" class="event-item">
        <EventTypeIcon :type="event.type" :size="16" :style="{ color: event.color, flexShrink: 0 }" />
        <span class="event-title">{{ event.title }}</span>
        <button class="remove-btn" @click="store.removeEvent(event.id)">×</button>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal">
        <h3>{{ t('dayDetail.addEvent') }}</h3>
        <input v-model="form.title" :placeholder="t('dayDetail.addEvent')" />
        <select v-model="form.type">
          <option v-for="(eventType, key) in store.EVENT_TYPES" :key="key" :value="key">{{ t(eventType.labelKey) }}</option>
        </select>
        <select v-model="form.stockCode">
          <option value="">—</option>
          <option v-for="s in store.state.watchlist" :key="s.code" :value="s.code">{{ s.code }} {{ s.name }}</option>
        </select>
        <div class="modal-actions">
          <button @click="showModal = false">{{ t('common.cancel') }}</button>
          <button class="confirm-btn" @click="submitEvent">{{ t('common.confirm') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCalendarStore } from '../../stores/calendarStore'
import EventTypeIcon from '../icons/EventTypeIcon.vue'

const { t } = useI18n()
const store = useCalendarStore()
const showModal = ref(false)
const form = reactive({ title: '', type: 'custom', stockCode: '' })

const events = computed(() => store.eventsForDate(store.state.selectedDate))

const formattedDate = computed(() => {
  const [, m, d] = store.state.selectedDate.split('-')
  return t('dayDetail.title', { month: parseInt(m), day: parseInt(d) })
})

function submitEvent() {
  if (!form.title.trim()) return
  const stock = store.state.watchlist.find(s => s.code === form.stockCode)
  const eventColor = stock?.color ?? store.EVENT_TYPES[form.type].color
  store.addEvent({
    date: store.state.selectedDate,
    stockCode: form.stockCode,
    stockName: stock?.name || '',
    type: form.type,
    title: form.title,
    color: eventColor,
  })
  form.title = ''
  form.type = 'custom'
  form.stockCode = ''
  showModal.value = false
}
</script>

<style scoped>
.day-detail {
  border: 1px solid #e8e4da;
  border-radius: 12px;
  margin: 12px;
  background: white;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
}

.detail-date { font-size: 16px; font-weight: 600; }

.add-btn {
  background: white;
  border: 1px solid #ddd;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.add-btn:hover { background: #f5f5f5; }

.events-list { padding: 0 20px 20px; min-height: 60px; }

.empty { color: #aaa; text-align: center; padding: 20px 0; font-size: 14px; }

.event-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}


.event-title { flex: 1; font-size: 14px; }

.remove-btn {
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}

.remove-btn:hover { color: #ef4444; }

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal h3 { margin: 0; font-size: 16px; }

.modal input, .modal select {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
  outline: none;
}

.modal-actions { display: flex; gap: 8px; justify-content: flex-end; }

.modal-actions button {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #ddd;
  cursor: pointer;
  font-size: 14px;
  background: white;
}

.confirm-btn { background: #1a5c3a !important; color: white; border-color: #1a5c3a !important; }

@media (max-width: 768px) {
  .day-detail {
    border-radius: 0;
    border-left: none;
    border-right: none;
    margin: 0;
  }

  .modal {
    width: calc(100vw - 32px);
    max-width: 400px;
  }
}
</style>
