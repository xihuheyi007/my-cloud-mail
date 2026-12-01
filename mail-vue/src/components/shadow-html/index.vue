<template>
  <div class="content-box" ref="contentBox">
    <div ref="container" class="content-html"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { sanitizeEmailHtml } from '@/utils/email-html.js'

const BLOCKED_TAGS = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FRAME'])

const props = defineProps({
  html: {
    type: String,
    required: true
  }
})

const container = ref(null)
const contentBox = ref(null)
let shadowRoot = null

function isDark() {
  return document.documentElement.classList.contains('dark')
}

function buildHostCss() {
  const dark = isDark()
  const textColor = dark ? '#D4D4D4' : '#13181D'
  const bgColor = dark ? '#1E1E1E' : '#FFFFFF'
  const linkColor = dark ? '#6CB2F0' : '#0E70DF'

  return `
    :host {
      all: initial;
      width: 100%;
      height: 100%;
      font-family: -apple-system, Inter, BlinkMacSystemFont,
                  'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      color: ${textColor};
      word-break: break-word;
    }

    h1, h2, h3, h4 {
      font-size: 18px;
      font-weight: 700;
      color: ${textColor};
    }

    p {
      margin: 0;
      color: ${textColor};
    }

    span, div, td, th, li, label, em, strong, b, i, u, s, del, ins, mark, small, big, sub, sup {
      color: inherit;
    }

    a {
      text-decoration: none;
      color: ${linkColor};
    }

    .shadow-content {
      background: ${bgColor};
      color: ${textColor};
      width: fit-content;
      height: fit-content;
      min-width: 100%;
    }

    img:not(table img) {
      max-width: 100%;
      height: auto !important;
    }

    ${dark ? 'img { opacity: 0.92; }' : ''}
  `
}

function updateContent() {
  if (!shadowRoot) return

  const style = document.createElement('style')
  style.textContent = buildHostCss()

  const content = document.createElement('div')
  content.className = 'shadow-content'

  const doc = new DOMParser().parseFromString(sanitizeEmailHtml(props.html) || '', 'text/html')
  // 只取 CSSOM 解析后的声明。属性值里的标签不会再被当成 HTML。
  if (doc.body?.style?.cssText) {
    content.style.cssText = doc.body.style.cssText
  }

  for (const node of doc.head.querySelectorAll('style')) {
    content.appendChild(document.importNode(node, true))
  }
  for (const node of [...doc.body.childNodes]) {
    if (node.nodeType === Node.ELEMENT_NODE && BLOCKED_TAGS.has(node.tagName)) continue
    content.appendChild(document.importNode(node, true))
  }
  content.querySelectorAll('script,iframe,object,embed,link,meta,base,frame').forEach((node) => node.remove())

  shadowRoot.replaceChildren(style, content)
}

function autoScale() {
  if (!shadowRoot || !contentBox.value) return

  const parent = contentBox.value
  const shadowContent = shadowRoot.querySelector('.shadow-content')

  if (!shadowContent) return

  const parentWidth = parent.offsetWidth
  const childWidth = shadowContent.scrollWidth

  if (childWidth === 0) return

  const scale = parentWidth / childWidth

  shadowContent.style.transform = `scale(${scale})`
  shadowContent.style.transformOrigin = 'top left'
  shadowContent.style.width = `${100 / scale}%`
}

onMounted(() => {
  shadowRoot = container.value.attachShadow({ mode: 'open' })
  updateContent()
  autoScale()

  // 监听主题切换，重新渲染 shadow DOM 样式
  const observer = new MutationObserver(() => {
    updateContent()
    autoScale()
  })
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })
})

watch(() => props.html, () => {
  updateContent()
  autoScale()
})
</script>

<style scoped>
.content-box {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: -apple-system, Inter, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
}

.content-html {
  width: 100%;
  height: 100%;
}
</style>
