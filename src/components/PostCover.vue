<template>
  <div class="post-cover">
    <div class="cover-content">
      <h1 class="post-title">{{ title }}</h1>
      
      <div class="post-meta">
        <div class="author-info">
          <div class="author-avatar">
            <img :src="avatarUrl" alt="Author" />
          </div>
          <div class="author-details">
            <span class="author-name">{{ author }}</span>
            <span class="post-date">{{ date }}</span>
          </div>
        </div>
        
        <div class="meta-right">
          <div class="reading-time">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12,6 12,12 16,14"></polyline>
            </svg>
            <span>{{ readingTime }} 分钟阅读</span>
          </div>
          
          <div class="tags" v-if="tags.length > 0">
            <span 
              v-for="(tag, index) in tags" 
              :key="index"
              class="tag"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
  author?: string
  date?: string
  readingTime?: number
  section?: string
  wordCount?: number
}>()

const avatarUrl = computed(() => {
  return 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=simple%20minimal%20author%20avatar%20icon%20gray%20circle%20professional&image_size=square_hd'
})

const author = computed(() => props.author || 'Admin')
const readingTime = computed(() => props.readingTime || Math.ceil((props.wordCount || 500) / 300))

const date = computed(() => {
  if (props.date) return props.date
  
  const now = new Date()
  return now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

const tags = computed(() => {
  const result: string[] = []
  if (props.section) {
    result.push(props.section)
  }
  return result
})
</script>

<style scoped>
.post-cover {
  margin-bottom: 2.5rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #eaecef;
}

.cover-content {
  max-width: 800px;
}

.post-title {
  font-size: 2.2rem;
  font-weight: 700;
  line-height: 1.3;
  color: #1a1a1a;
  margin: 0 0 1.5rem 0;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.author-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f0f0f0;
  flex-shrink: 0;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.author-name {
  font-weight: 600;
  color: #333;
  font-size: 1rem;
}

.post-date {
  font-size: 0.85rem;
  color: #888;
}

.meta-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.8rem;
}

.reading-time {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: #666;
}

.tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.tag {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  background: linear-gradient(135deg, #e6f7ff, #bae7ff);
  color: #1890ff;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag:hover {
  background: linear-gradient(135deg, #bae7ff, #91d5ff);
}

@media (max-width: 767px) {
  .post-title {
    font-size: 1.6rem;
  }
  
  .post-meta {
    flex-direction: column;
  }
  
  .meta-right {
    align-items: flex-start;
    width: 100%;
  }
  
  .tags {
    justify-content: flex-start;
  }
}
</style>
