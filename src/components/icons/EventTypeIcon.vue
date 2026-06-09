<template>
  <span class="icon-wrap" :style="{ width: size + 'px', height: size + 'px' }" v-html="icons[type]" />
</template>

<script setup>
import earnings from '../../assets/icons/earnings.svg?raw'
import dividend from '../../assets/icons/dividend.svg?raw'
import ipo from '../../assets/icons/ipo.svg?raw'
import custom from '../../assets/icons/custom.svg?raw'
import reminder from '../../assets/icons/reminder.svg?raw'

defineProps({
  type: String,
  size: { type: Number, default: 14 },
})

const icons = { earnings, dividend, ipo, custom, reminder }
</script>

<style scoped>
.icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-wrap :deep(svg) {
  width: 100%;
  height: 100%;
}
</style>
