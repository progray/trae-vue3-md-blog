<template>
  <div v-if="headings.length > 0" class="toc-sidebar">
    <h4 class="mb-3 pb-2 border-bottom" style="font-size: 0.95rem; font-weight: 600; color: #333;">
      目录
    </h4>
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
          @click.prevent="scrollToHeading(heading.id)"
        >
          {{ heading.text }}
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'

interface Heading {
  id: string
  text: string
  level: string
}

const props = defineProps<{
  contentSelector: string
}>()

const headings = ref<Heading[]>([])
const activeIndex = ref(0)

let scrollListener: (() => void) | null = null

const extractHeadings = () => {
  const content = document.querySelector(props.contentSelector)
  if (!content) return
  
  const headingElements = content.querySelectorAll('h1, h2, h3, h4')
  const items: Heading[] = []
  
  headingElements.forEach((el, index) => {
    const id = el.id || `heading-${index}`
    if (!el.id) {
      el.id = id
    }
    items.push({
      id,
      text: el.textContent || '',
      level: el.tagName.toLowerCase()
    })
  })
  
  headings.value = items
}

const scrollToHeading = (id: string) => {
  const element = document.getElementById(id)
  if (element) {
    const navbar = document.querySelector('.navbar') as HTMLElement | null
    const offset = navbar ? navbar.offsetHeight + 20 : 20
    
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - offset
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
  }
}

const updateActiveHeading = () => {
  if (headings.value.length === 0) return
  
  const navbar = document.querySelector('.navbar') as HTMLElement | null
  const offset = navbar ? navbar.offsetHeight + 30 : 30
  
  let currentIndex = 0
  for (let i = 0; i < headings.value.length; i++) {
    const element = document.getElementById(headings.value[i].id)
    if (element) {
      const rect = element.getBoundingClientRect()
      if (rect.top <= offset) {
        currentIndex = i
      }
    }
  }
  
  activeIndex.value = currentIndex
}

watch(
  () => props.contentSelector,
  () => {
    extractHeadings()
  },
  { immediate: true }
)

onMounted(() => {
  setTimeout(() => {
    extractHeadings()
  }, 500)
  
  scrollListener = () => {
    updateActiveHeading()
  }
  
  window.addEventListener('scroll', scrollListener, { passive: true })
})

onUnmounted(() => {
  if (scrollListener) {
    window.removeEventListener('scroll', scrollListener)
  }
})

defineExpose({
  extractHeadings,
  headings
})
</script>
