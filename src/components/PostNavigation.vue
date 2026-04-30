<template>
  <div class="post-navigation" v-if="prevPost || nextPost">
    <router-link 
      v-if="prevPost" 
      :to="'/' + prevPost.section + '/' + prevPost.id"
      class="nav-card nav-card-prev"
    >
      <div class="nav-card-thumbnail" v-if="prevPost.thumbnail">
        <img :src="prevPost.thumbnail" alt="thumbnail" />
      </div>
      <div class="nav-card-content">
        <div class="nav-card-label">上一篇</div>
        <div class="nav-card-title">{{ prevPost.title }}</div>
        <div class="nav-card-excerpt" v-if="prevPost.description">
          {{ prevPost.description }}
        </div>
      </div>
    </router-link>
    
    <div v-else class="nav-card nav-card-prev" style="opacity: 0; pointer-events: none;"></div>
    
    <router-link 
      v-if="nextPost" 
      :to="'/' + nextPost.section + '/' + nextPost.id"
      class="nav-card nav-card-next"
    >
      <div class="nav-card-content">
        <div class="nav-card-label">下一篇</div>
        <div class="nav-card-title">{{ nextPost.title }}</div>
        <div class="nav-card-excerpt" v-if="nextPost.description">
          {{ nextPost.description }}
        </div>
      </div>
      <div class="nav-card-thumbnail" v-if="nextPost.thumbnail">
        <img :src="nextPost.thumbnail" alt="thumbnail" />
      </div>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { type PostIndex } from '../types/PostIndex'

interface NavPost extends PostIndex {
  thumbnail?: string
}

const props = defineProps<{
  currentId: string
  postsIndex: PostIndex[]
}>()

const findNeighbors = () => {
  const index = props.postsIndex.findIndex(p => p.id === props.currentId)
  if (index === -1) {
    return { prev: null, next: null }
  }
  
  const prev = index > 0 ? props.postsIndex[index - 1] : null
  const next = index < props.postsIndex.length - 1 ? props.postsIndex[index + 1] : null
  
  return { prev, next }
}

const { prev, next } = findNeighbors()

const prevPost = ref<NavPost | null>(prev as NavPost | null)
const nextPost = ref<NavPost | null>(next as NavPost | null)

const generateThumbnail = (post: PostIndex): string => {
  const section = post.section || 'tech'
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tech%20blog%20article%20thumbnail%20${section}%20minimal%20abstract&image_size=landscape_4_3`
}

watch(
  () => [props.currentId, props.postsIndex],
  () => {
    const { prev, next } = findNeighbors()
    prevPost.value = prev ? { ...prev, thumbnail: generateThumbnail(prev) } : null
    nextPost.value = next ? { ...next, thumbnail: generateThumbnail(next) } : null
  },
  { immediate: true }
)
</script>
