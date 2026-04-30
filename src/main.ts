import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'redaxios'
import { type PostIndex } from './types/PostIndex'

import VueMarkdownEditor from '@kangc/v-md-editor'
import vuepressTheme from '@kangc/v-md-editor/lib/theme/vuepress.js'
import enUS from '@kangc/v-md-editor/lib/lang/en-US'

import Prism from 'prismjs'
import "prismjs/components/prism-typescript"

import markdownItContainer from 'markdown-it-container'

import '@kangc/v-md-editor/lib/style/base-editor.css'
import '@kangc/v-md-editor/lib/theme/style/vuepress.css'
import './styles/custom-markdown.scss'

VueMarkdownEditor.lang.use('en-US', enUS);
VueMarkdownEditor.xss.extend({
  whiteList: {
    source: [],
    iframe: ['width', 'height', 'src', 'frameborder', 'allow', 'allowfullscreen'],
  },
});

const containerTypes = ['info', 'tip', 'warning', 'danger']

VueMarkdownEditor.use(vuepressTheme, {
  Prism,
  extend(md: any) {
    containerTypes.forEach(type => {
      md.use(markdownItContainer, type, {
        validate: function(params: string) {
          return params.trim().match(new RegExp(`^${type}\\s*(.*)$`))
        },
        render: function(tokens: any[], idx: number) {
          const m = tokens[idx].info.trim().match(new RegExp(`^${type}\\s*(.*)$`))
          
          if (tokens[idx].nesting === 1) {
            const title = m && m[1] ? m[1].trim() : type.toUpperCase()
            return `<div class="custom-container ${type}"><p class="custom-container-title">${title}</p>\n`
          } else {
            return '</div>\n'
          }
        }
      })
    })
  }
});

const dataPath = 'blog_store/posts_index.json'

const loadApp = async () => {
  const { data: postsIndex } = await axios.get<PostIndex[]>(dataPath)
  const blogSections: Record<string, number> = postsIndex.reduce((prev, { section }) => prev[section] ? { ...prev, [section]: prev[section] + 1 } : { ...prev, [section]: 1 }, { all: postsIndex.length } as Record<string, number>)

  createApp(App)
    .use(router)
    .use(VueMarkdownEditor)
    .provide<PostIndex[]>('postsIndex', postsIndex)
    .provide<Record<string, number>>('blogSections', blogSections)
    .mount('#app')
}

loadApp()
