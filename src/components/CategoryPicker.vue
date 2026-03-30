<template>
  <div :class="['category-picker', horizontal ? 'overflow-x-auto' : '']">
    <div :class="['flex', horizontal ? 'gap-2 w-max' : 'flex-wrap gap-2']">
      <button v-for="c in categories" :key="c.name" type="button" @click="select(c)"
        :class="['flex flex-col items-center p-3 rounded-lg border border-transparent transition-all', selectedName === c.name ? 'ring-2 ring-primary-500 border-primary-300 bg-primary-50' : 'hover:bg-gray-50 dark:hover:bg-gray-700']"
        style="min-width:72px">
        <div class="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden" :style="{ backgroundColor: c.color || '#eee', color: foregroundColor(c.color) }">
          <span v-if="useIcons && iconFor(c.icon)" v-html="iconFor(c.icon)" class="icon-svg" />
          <span v-else class="emoji">{{ c.emoji || '📌' }}</span>
        </div>
        <div class="text-xs mt-1 text-center truncate w-full">{{ c.name }}</div>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'

const props = defineProps({
  categories: { type: Array as PropType<Array<any>>, required: true },
  modelValue: { type: String as PropType<string>, default: '' },
  horizontal: { type: Boolean, default: true },
  useIcons: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue','select'])

const selectedName = computed(() => props.modelValue)

function select(c: any) {
  emit('update:modelValue', c.name)
  emit('select', c)
}

function foregroundColor(bg: string | undefined) {
  if (!bg) return '#000'
  try {
    const c = bg.replace('#','')
    const r = parseInt(c.substring(0,2),16)
    const g = parseInt(c.substring(2,4),16)
    const b = parseInt(c.substring(4,6),16)
    const lum = (0.2126*r + 0.7152*g + 0.0722*b)
    return lum < 140 ? '#fff' : '#111'
  } catch(e) { return '#111' }
}

const ICONS: Record<string,string> = {
  briefcase: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M10 2h4a2 2 0 0 1 2 2v2h3a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1h3V4a2 2 0 0 1 2-2h2z"/></svg>',
  money: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2zm1 14.5V17h-2v-.5a2.5 2.5 0 1 1 2 0zM12 7a3 3 0 0 0 0 6 3 3 0 0 0 0-6z"/></svg>',
  food: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M7 2v7a3 3 0 0 0 6 0V2h2v7a5 5 0 1 1-10 0V2z"/></svg>',
  car: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13v5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5z"/></svg>',
  shop: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M3 6l1 11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L21 6H3z"/></svg>',
  default: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><circle cx="12" cy="12" r="8"/></svg>'
}

function iconFor(name?: string) {
  if (!props.useIcons) return ''
  if (!name) return ICONS.default
  return ICONS[name] || ICONS.default
}

defineExpose({ iconFor })
</script>

<style scoped>
.category-picker { -webkit-overflow-scrolling: touch; }
.category-picker button .emoji {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 1.4rem;
  line-height: 1;
  transform: translateY(-1px);
  pointer-events: none;
}
.icon-svg { width: 20px; height: 20px; fill: currentColor; }
</style>
