<template>
  <div>
    <button 
      v-if="headings.length > 0"
      class="mobile-toc-btn"
      @click="openDrawer"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="8" y1="6" x2="21" y2="6"></line>
        <line x1="8" y1="12" x2="21" y2="12"></line>
        <line x1="8" y1="18" x2="21" y2="18"></line>
        <line x1="3" y1="6" x2="3.01" y2="6"></line>
        <line x1="3" y1="12" x2="3.01" y2="12"></line>
        <line x1="3" y1="18" x2="3.01" y2="18"></line>
      </svg>
    </button>
    
    <Teleport to="body">
      <div 
        class="mobile-toc-overlay"
        :class="{ open: isOpen }"
        @click="closeDrawer"
      ></div>
      <div 
        class="mobile-toc-drawer"
        :class="{ open: isOpen }"
      >
        <div class="mobile-toc-header">
          <h3>文章目录</h3>
          <span class="mobile-toc-close" @click="closeDrawer">&times;</span>
        </div>
        <div class="mobile-toc-body">
          <ul class="toc-list">
            <li 
              v-for="(heading, index) in headings" 
              :key="index" 
              class="toc-item"
              :class="'toc-item-' + heading.level"
            >
              <a 
                :href="'#' + heading.id"
                class="toc-link"
                :class="{ active: activeIndex === index }"
                @click.prevent="handleClick(heading.id)"
              >
                {{ heading.text }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Heading {
  id: string
  text: string
  level: string
}

const props = defineProps<{
  headings: Heading[]
  activeIndex: number
}>()

const isOpen = ref(false)

const emit = defineEmits<{
  (e: 'navigate', id: string): void
}>()

const openDrawer = () => {
  isOpen.value = true
  document.body.style.overflow = 'hidden'
}

const closeDrawer = () => {
  isOpen.value = false
  document.body.style.overflow = ''
}

const handleClick = (id: string) => {
  emit('navigate', id)
  closeDrawer()
}

watch(
  () => props.headings,
  () => {},
  { deep: true }
)
</script>
