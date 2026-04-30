<template>
  <div class="post-wrapper">
    <PatchMeta :title="postTitle" />
    
    <ReadingProgress />
    
    <div class="post-page-container">
      <div class="post-layout">
        <aside class="toc-column d-none d-lg-block">
          <ArticleToc 
            ref="tocRef"
            :contentSelector="contentSelector"
          />
        </aside>
        
        <main class="main-content">
          <PostCover 
            :title="postTitle"
            :date="postInfo.date"
            :section="postInfo.section"
            :wordCount="wordCount"
          />
          
          <div class="article-content">
            <v-md-editor 
              ref="editorRef"
              mode="preview" 
              v-model="markDownSource" 
              :style="`background-color: ${VUE_APP_MAIN_BG_CSS_COLOR}; color: ${VUE_APP_MAIN_TEXT_CSS_COLOR};`"
            />
          </div>
          
          <PostNavigation 
            :currentId="props.id"
            :postsIndex="postsIndex"
          />
          
          <div class="back-button-wrapper mt-4">
            <button 
              type="button" 
              :style="`color: ${VUE_APP_MAIN_TEXT_CSS_COLOR};`" 
              class="border btn"
              @click="navigateBack"
            >
              &laquo; 返回
            </button>
          </div>
        </main>
      </div>
    </div>
    
    <ImageLightbox 
      :contentSelector="contentSelector"
      :watchContent="true"
    />
    
    <MobileTocDrawer 
      :headings="mobileHeadings"
      :activeIndex="mobileActiveIndex"
      @navigate="scrollToHeading"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject, onMounted, watch, nextTick } from 'vue'
import { onBeforeRouteUpdate } from 'vue-router'
import router from '../router'
import axios from 'redaxios'
import { type PostIndex } from '../types/PostIndex'
import PatchMeta from '../components/PatchMeta.vue'
import ArticleToc from '../components/ArticleToc.vue'
import ReadingProgress from '../components/ReadingProgress.vue'
import ImageLightbox from '../components/ImageLightbox.vue'
import PostCover from '../components/PostCover.vue'
import PostNavigation from '../components/PostNavigation.vue'
import MobileTocDrawer from '../components/MobileTocDrawer.vue'
import blogConfig from '../blog_config'

const { VUE_APP_MAIN_BG_CSS_COLOR, VUE_APP_MAIN_TEXT_CSS_COLOR } = blogConfig

const props = defineProps({
  id: {
    type: String,
    default: ''
  }
})

const postsIndex: PostIndex[] = inject<PostIndex[]>('postsIndex', [])
const currentPost = computed(() => postsIndex.find(({ id }) => id === props.id))

const markDownSource = ref('')
const tocRef = ref<InstanceType<typeof ArticleToc> | null>(null)
const editorRef = ref<any>(null)
const mobileHeadings = ref<any[]>([])
const mobileActiveIndex = ref(0)

const contentSelector = '.v-md-editor-preview'

const loadPost = async () => {
  const url = currentPost.value?.url
  if (url) {
    const { data } = await axios.get(url)
    markDownSource.value = data
  }
}

await loadPost()

const postTitle = computed(() => {
  const [, title] = markDownSource.value.split('#')
  return title ? title.trim().split('\n')[0] : ''
})

const postInfo = computed(() => {
  const post = currentPost.value
  return {
    date: post?.date || '',
    section: post?.section || '',
    description: post?.description || ''
  }
})

const wordCount = computed(() => {
  const text = markDownSource.value
    .replace(/[#*`\[\]()\-!:\n]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length
})

const updateMobileHeadings = () => {
  if (tocRef.value) {
    mobileHeadings.value = tocRef.value.headings || []
  }
}

const updateActiveIndex = () => {
  if (!tocRef.value || tocRef.value.headings.length === 0) {
    mobileActiveIndex.value = 0
    return
  }
  
  const navbar = document.querySelector('.navbar') as HTMLElement | null
  const offset = navbar ? navbar.offsetHeight + 30 : 30
  
  let currentIndex = 0
  const headings = tocRef.value.headings
  
  for (let i = 0; i < headings.length; i++) {
    const element = document.getElementById(headings[i].id)
    if (element) {
      const rect = element.getBoundingClientRect()
      if (rect.top <= offset) {
        currentIndex = i
      }
    }
  }
  
  mobileActiveIndex.value = currentIndex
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

const navigateBack = () => {
  if (window.history?.length > 2) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

let scrollListener: (() => void) | null = null

const initAfterRender = () => {
  setTimeout(() => {
    if (tocRef.value) {
      tocRef.value.extractHeadings()
      updateMobileHeadings()
      updateActiveIndex()
    }
  }, 300)
}

onMounted(() => {
  initAfterRender()
  
  scrollListener = () => {
    updateActiveIndex()
  }
  
  window.addEventListener('scroll', scrollListener, { passive: true })
})

watch(
  () => props.id,
  async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    await loadPost()
  }
)

watch(
  () => tocRef.value?.headings,
  () => {
    updateMobileHeadings()
  },
  { deep: true }
)

watch(
  () => markDownSource.value,
  () => {
    nextTick(() => {
      initAfterRender()
    })
  }
)
</script>

<style scoped>
.post-wrapper {
  min-height: 100vh;
}

.post-page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}

.post-layout {
  display: flex;
  gap: 2rem;
}

.toc-column {
  width: 240px;
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  min-width: 0;
  max-width: 900px;
}

.article-content {
  padding-bottom: 2rem;
}

.article-content :deep(.v-md-editor-preview) {
  box-shadow: none !important;
  border: none !important;
  padding: 0 !important;
}

.back-button-wrapper {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eaecef;
}

@media (max-width: 991px) {
  .post-layout {
    display: block;
  }
  
  .toc-column {
    display: none;
  }
  
  .main-content {
    max-width: 100%;
  }
}

@media (max-width: 767px) {
  .post-page-container {
    padding: 1rem 0.75rem;
  }
}
</style>
