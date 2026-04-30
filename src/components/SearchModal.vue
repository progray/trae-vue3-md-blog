<template>
  <Teleport to="body">
    <Transition name="search-modal">
      <div
        v-if="isOpen"
        class="search-overlay"
        :class="{ 'dark-mode': isDarkMode }"
        @click.self="handleOverlayClick"
      >
        <div
          class="search-modal"
          :class="{ 'dark-mode': isDarkMode }"
          ref="modalRef"
        >
          <div class="search-input-wrapper">
            <svg
              class="search-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              class="search-input"
              :class="{ 'dark-mode': isDarkMode }"
              :placeholder="placeholder"
              @input="handleInput"
              @keydown="handleKeydown"
            />
            <button
              v-if="query"
              class="clear-button"
              @click="clearQuery"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div
            v-if="results.length > 0"
            class="search-results"
            :class="{ 'dark-mode': isDarkMode }"
          >
            <div
              v-for="(result, index) in results"
              :key="result.id"
              class="search-result-item"
              :class="{
                'active': selectedIndex === index,
                'dark-mode': isDarkMode
              }"
              @click="selectResult(result)"
              @mouseenter="selectedIndex = index"
            >
              <div class="result-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div class="result-content">
                <h4 class="result-title">
                  <template v-for="(part, partIndex) in result.highlightedTitle" :key="partIndex">
                    <span
                      v-if="part.isHighlighted"
                      class="highlight"
                    >{{ part.text }}</span>
                    <span v-else>{{ part.text }}</span>
                  </template>
                </h4>
                <p class="result-preview" v-if="result.preview.length > 0">
                  <template v-for="(part, partIndex) in result.preview" :key="partIndex">
                    <span
                      v-if="part.isHighlighted"
                      class="highlight"
                    >{{ part.text }}</span>
                    <span v-else>{{ part.text }}</span>
                  </template>
                </p>
              </div>
              <div class="result-meta">
                <span class="result-section">{{ result.section }}</span>
              </div>
            </div>
          </div>

          <div
            v-else-if="query && query.trim().length >= 2 && isSearching === false"
            class="no-results"
            :class="{ 'dark-mode': isDarkMode }"
          >
            <p>No results found for "{{ query }}"</p>
          </div>

          <div
            v-else-if="!query || query.trim().length < 2"
            class="search-hint"
            :class="{ 'dark-mode': isDarkMode }"
          >
            <p>Start typing to search...</p>
            <div class="shortcuts">
              <span class="shortcut"><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
              <span class="shortcut"><kbd>↵</kbd> Open</span>
              <span class="shortcut"><kbd>Esc</kbd> Close</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import router from '../router'
import { debounce } from '../utils/debounce'
import { useSearch, type ProcessedSearchResult } from '../utils/search'
import { type PostIndex } from '../types/PostIndex'
import blogConfig from '../blog_config'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  postsIndex: {
    type: Array as () => PostIndex[],
    default: () => []
  }
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { VUE_APP_MAIN_BG_CSS_COLOR = 'white' } = blogConfig

const isDarkMode = computed(() => {
  const bgColor = VUE_APP_MAIN_BG_CSS_COLOR.toLowerCase()
  return bgColor === 'black' || bgColor === '#000000' || bgColor === '#000'
})

const placeholder = computed(() => {
  return isDarkMode.value ? 'Search posts... (dark)' : 'Search posts...'
})

const inputRef = ref<HTMLInputElement | null>(null)
const modalRef = ref<HTMLDivElement | null>(null)
const query = ref('')
const selectedIndex = ref(0)
const isSearching = ref(false)
const results = ref<ProcessedSearchResult[]>([])

const searchInstance = computed(() => {
  return useSearch(props.postsIndex)
})

const performSearch = debounce((searchQuery: string) => {
  isSearching.value = true
  try {
    results.value = searchInstance.value.search(searchQuery, 10)
    selectedIndex.value = 0
  } finally {
    isSearching.value = false
  }
}, 200)

const handleInput = () => {
  if (query.value && query.value.trim().length >= 2) {
    performSearch(query.value)
  } else {
    results.value = []
  }
}

const clearQuery = () => {
  query.value = ''
  results.value = []
  selectedIndex.value = 0
  if (inputRef.value) {
    inputRef.value.focus()
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      closeModal()
      break
    case 'ArrowDown':
      event.preventDefault()
      if (results.value.length > 0) {
        selectedIndex.value = Math.min(selectedIndex.value + 1, results.value.length - 1)
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (results.value.length > 0) {
        selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
      }
      break
    case 'Enter':
      event.preventDefault()
      if (results.value.length > 0 && selectedIndex.value >= 0) {
        selectResult(results.value[selectedIndex.value])
      }
      break
  }
}

const handleOverlayClick = () => {
  closeModal()
}

const selectResult = (result: ProcessedSearchResult) => {
  closeModal()
  router.push(`/${result.section}/${result.id}`)
}

const closeModal = () => {
  emit('close')
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isOpen) {
    closeModal()
  }
}

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      query.value = ''
      results.value = []
      selectedIndex.value = 0
      
      document.body.style.overflow = 'hidden'
      
      setTimeout(() => {
        if (inputRef.value) {
          inputRef.value.focus()
        }
      }, 50)
    } else {
      document.body.style.overflow = ''
    }
  }
)

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.search-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  overflow-y: auto;
}

.search-modal {
  width: 100%;
  max-width: 600px;
  margin: auto 16px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  animation: modal-enter 0.2s ease-out;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 32px);
}

.search-modal.dark-mode {
  background-color: #1a1a1a;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

@keyframes modal-enter {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  position: relative;
}

.search-modal.dark-mode .search-input-wrapper {
  border-bottom: 1px solid #333;
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #9ca3af;
  margin-right: 12px;
  flex-shrink: 0;
}

.search-modal.dark-mode .search-icon {
  color: #6b7280;
}

.search-input {
  flex: 1;
  width: 100%;
  font-size: 16px;
  line-height: 1.5;
  border: none;
  outline: none;
  background: transparent;
  color: #111827;
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-input.dark-mode {
  color: #f9fafb;
}

.search-input.dark-mode::placeholder {
  color: #6b7280;
}

.clear-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  margin-left: 12px;
  color: #9ca3af;
  transition: color 0.2s;
}

.clear-button:hover {
  color: #374151;
}

.search-modal.dark-mode .clear-button:hover {
  color: #d1d5db;
}

.search-results {
  flex: 1;
  min-height: 0;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.search-results::-webkit-scrollbar {
  width: 6px;
}

.search-results::-webkit-scrollbar-track {
  background: transparent;
}

.search-results::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  border-radius: 3px;
}

.search-modal.dark-mode .search-results::-webkit-scrollbar-thumb {
  background-color: #4b5563;
}

.search-result-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 20px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.search-result-item:hover,
.search-result-item.active {
  background-color: #f3f4f6;
}

.search-result-item.dark-mode:hover,
.search-result-item.dark-mode.active {
  background-color: #374151;
}

.result-icon {
  width: 20px;
  height: 20px;
  margin-right: 12px;
  margin-top: 2px;
  color: #9ca3af;
  flex-shrink: 0;
}

.search-modal.dark-mode .result-icon {
  color: #6b7280;
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  color: #111827;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-result-item.dark-mode .result-title {
  color: #f9fafb;
}

.result-preview {
  font-size: 13px;
  line-height: 1.4;
  color: #6b7280;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.search-result-item.dark-mode .result-preview {
  color: #9ca3af;
}

.highlight {
  background-color: #fef08a;
  padding: 0 1px;
  border-radius: 2px;
  color: #854d0e;
  font-weight: 500;
}

.search-result-item.dark-mode .highlight {
  background-color: #4b5563;
  color: #fde047;
}

.result-meta {
  margin-left: 16px;
  flex-shrink: 0;
}

.result-section {
  font-size: 12px;
  color: #9ca3af;
  text-transform: capitalize;
}

.search-result-item.dark-mode .result-section {
  color: #6b7280;
}

.no-results {
  padding: 32px 20px;
  text-align: center;
}

.no-results p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.search-modal.dark-mode .no-results p {
  color: #9ca3af;
}

.search-hint {
  padding: 32px 20px;
  text-align: center;
}

.search-hint p {
  font-size: 14px;
  color: #9ca3af;
  margin: 0 0 16px 0;
}

.search-modal.dark-mode .search-hint p {
  color: #6b7280;
}

.shortcuts {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.shortcut {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  align-items: center;
  gap: 4px;
}

.search-modal.dark-mode .shortcut {
  color: #6b7280;
}

.shortcut kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 12px;
  color: #374151;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.search-modal.dark-mode .shortcut kbd {
  color: #d1d5db;
  background-color: #374151;
  border-color: #4b5563;
}

.search-modal-enter-active,
.search-modal-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.search-modal-enter-from,
.search-modal-leave-to {
  opacity: 0;
}

.search-modal-enter-from .search-modal,
.search-modal-leave-to .search-modal {
  transform: translateY(-20px) scale(0.95);
}
</style>
