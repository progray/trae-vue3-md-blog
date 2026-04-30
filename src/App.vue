<template>
  <PatchMeta />
  <div id="app-wrapper">

    <NavBar :title="'📝 vue3-md-blog'" :sections="blogSections" @search-click="openSearchModal" />

    <div>
      <Suspense>
        <template #default>
          <router-view />
        </template>

        <template #fallback>
          <Loader />
        </template>
      </Suspense>
    </div>

    <Footer />

    <SearchModal
      :is-open="isSearchModalOpen"
      :posts-index="postsIndex"
      @close="closeSearchModal"
    />
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import PatchMeta from './components/PatchMeta.vue'
import Loader from './components/Loader.vue'
import NavBar from './components/NavBar.vue'
import Footer from './components/Footer.vue'
import SearchModal from './components/SearchModal.vue'
import 'bootstrap/dist/css/bootstrap.css'
import { type PostIndex } from './types/PostIndex'

const blogSections = inject('blogSections', {})
const postsIndex = inject<PostIndex[]>('postsIndex', [])
const isSearchModalOpen = ref(false)

const openSearchModal = () => {
  isSearchModalOpen.value = true
}

const closeSearchModal = () => {
  isSearchModalOpen.value = false
}
</script>

<style scoped>
#app-wrapper {
  height: 100vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
}
</style>
