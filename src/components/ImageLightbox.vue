<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div 
        v-if="visible" 
        class="image-lightbox-overlay"
        @click="handleOverlayClick"
      >
        <span class="image-lightbox-close" @click.stop="close">&times;</span>
        <div class="image-lightbox-content" @click.stop>
          <img :src="currentImage" alt="Lightbox" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  contentSelector?: string
  watchContent?: boolean
}>()

const visible = ref(false)
const currentImage = ref('')
let observer: MutationObserver | null = null
let boundImages: Set<HTMLImageElement> = new Set()

const handleImageClick = (e: Event) => {
  const target = e.target as HTMLImageElement
  if (target.tagName === 'IMG') {
    currentImage.value = target.src
    visible.value = true
    document.body.style.overflow = 'hidden'
  }
}

const close = () => {
  visible.value = false
  currentImage.value = ''
  document.body.style.overflow = ''
}

const handleOverlayClick = () => {
  close()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && visible.value) {
    close()
  }
}

const bindImageEvents = () => {
  const selector = props.contentSelector || '.v-md-editor-preview'
  const container = document.querySelector(selector)
  if (!container) return
  
  const images = container.querySelectorAll('img')
  images.forEach(img => {
    if (!boundImages.has(img)) {
      img.addEventListener('click', handleImageClick)
      img.style.cursor = 'zoom-in'
      boundImages.add(img)
    }
  })
}

const startObserving = () => {
  const selector = props.contentSelector || '.v-md-editor-preview'
  const container = document.querySelector(selector)
  if (!container) return
  
  observer = new MutationObserver((mutations) => {
    let shouldBind = false
    mutations.forEach(mutation => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        shouldBind = true
      }
    })
    if (shouldBind) {
      bindImageEvents()
    }
  })
  
  observer.observe(container, {
    childList: true,
    subtree: true
  })
}

onMounted(() => {
  const initBind = () => {
    setTimeout(() => {
      bindImageEvents()
      if (props.watchContent) {
        startObserving()
      }
    }, 200)
  }
  
  initBind()
  
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
  
  boundImages.forEach(img => {
    img.removeEventListener('click', handleImageClick)
  })
  boundImages.clear()
  
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})

defineExpose({
  open: (src: string) => {
    currentImage.value = src
    visible.value = true
    document.body.style.overflow = 'hidden'
  },
  close
})
</script>

<style scoped>
.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.3s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

.lightbox-enter-active .image-lightbox-content,
.lightbox-leave-active .image-lightbox-content {
  transition: transform 0.3s ease;
}

.lightbox-enter-from .image-lightbox-content,
.lightbox-leave-to .image-lightbox-content {
  transform: scale(0.9);
}
</style>
