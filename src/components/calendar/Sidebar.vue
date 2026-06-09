<template>
  <aside class="sidebar">
    <div class="section">
      <h3>{{ t('sidebar.watchlistTitle') }}</h3>
      <div v-for="stock in store.state.watchlist" :key="stock.code" class="stock-item">
        <span class="dot" :style="{ backgroundColor: stock.color }"></span>
        <span class="code">{{ stock.code }}</span>
        <span class="name">{{ stock.name }}</span>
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
        <span class="dot" :style="{ backgroundColor: type.color }"></span>
        <span>{{ t(type.labelKey) }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useCalendarStore } from '../../stores/calendarStore'

const { t } = useI18n()
const store = useCalendarStore()
</script>

<style scoped>
.sidebar {
  width: 200px;
  flex-shrink: 0;
  padding: 20px 16px;
  border-right: 1px solid #eee;
}

h3 { font-size: 13px; color: #888; margin: 0 0 12px; font-weight: 500; }

.section { margin-bottom: 8px; }

.divider { height: 1px; background: #eee; margin: 16px 0; }

.stock-item, .type-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 14px;
  cursor: pointer;
}

.type-item { transition: opacity 0.15s; }
.type-item.is-inactive { opacity: 0.35; }

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.code { font-weight: 600; color: #1a1a1a; }
.name { color: #555; }
</style>
