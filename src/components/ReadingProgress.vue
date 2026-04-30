<template>
  <div 
    class="reading-progress-bar"
    :style="progressStyle"
  ></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const progress = ref(0)

const progressStyle = computed(() => ({
  width: progress.value + '%'
}))

const calculateProgress = () => {
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  
  if (docHeight <= 0) {
    progress.value = 0
    return
  }
  
  progress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
}

onMounted(() => {
  window.addEventListener('scroll', calculateProgress, { passive: true })
  calculateProgress()
})

onUnmounted(() => {
  window.removeEventListener('scroll', calculateProgress)
})
</script>
