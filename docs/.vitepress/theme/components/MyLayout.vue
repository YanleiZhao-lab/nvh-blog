<!-- .vitepress/theme/MyLayout.vue -->

<script setup lang="ts">
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, provide } from 'vue'
import MouseClick from "./MouseClick.vue"
import MouseFollower from "./MouseFollower.vue"
import backtotop from "./backtotop.vue"
import notice from "./notice.vue"
import bsz from "./bsz.vue"
import GiscusComment from "./GiscusComment.vue"

const { isDark, page } = useData()

const enableTransitions = () =>
  'startViewTransition' in document &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches

provide('toggle-appearance', async ({ clientX: x, clientY: y }: MouseEvent) => {
  if (!enableTransitions()) {
    isDark.value = !isDark.value
    return
  }

  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )
  
  document.documentElement.style.setProperty('--v-x', `${x}px`)
  document.documentElement.style.setProperty('--v-y', `${y}px`)

  const transition = document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  })

  await transition.ready

  const clipPath = isDark.value
    ? [
        `circle(${endRadius}px at ${x}px ${y}px)`,
        `circle(0px at ${x}px ${y}px)`
      ]
    : [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ]

  document.documentElement.animate(
    { clipPath },
    {
      duration: 300,
      easing: 'ease-in',
      pseudoElement: isDark.value
        ? '::view-transition-old(root)'
        : '::view-transition-new(root)'
    }
  )
})
</script>

<template>
  <DefaultTheme.Layout v-bind="$attrs">
    <template #doc-footer-before>
      <div class="nvh-community-bridge" aria-label="工程社区讨论联动">
        <div class="nvh-community-bridge__text">
          <strong>对本文测试条件、信号处理参数或工程案例有疑问？</strong>
          <span>欢迎前往 NVH 工程问答论坛发帖交流，与跨行业工程师同行共同复核与讨论。</span>
        </div>
        <div class="nvh-community-bridge__actions">
          <a v-if="page.relativePath.endsWith('/order-tracking-sampling.md')" class="nvh-cb-ghost" href="https://www.nvhtest.cn/engineering/#edrive">看电驱升速图谱</a>
          <a v-else-if="page.relativePath.endsWith('/hilbert-envelope.md')" class="nvh-cb-ghost" href="https://www.nvhtest.cn/engineering/#comp">看压缩机冲击图谱</a>
          <a v-else class="nvh-cb-ghost" href="https://www.nvhtest.cn/engineering/#edrive">免登录看谱</a>
          <a class="nvh-cb-primary" href="https://forum.nvhtest.cn/" target="_blank" rel="noopener">去工程论坛讨论本文 &rarr;</a>
          <a class="nvh-cb-ghost" href="https://www.nvhtest.cn/community/">知识社区中心</a>
          <a class="nvh-cb-ghost" href="https://news.nvhtest.cn/all">技术前沿</a>
        </div>
      </div>
      <backtotop />
    </template>
    <template #layout-top>
      <MouseFollower />
      <MouseClick />
    </template>
    <template #doc-after>
      <GiscusComment />
    </template>
    <template #layout-bottom>
      <bsz />
    </template>
  </DefaultTheme.Layout>
</template>

<style>
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-old(root) {
  z-index: 1;
}
::view-transition-new(root) {
  z-index: 9999;
}

.dark::view-transition-old(root) {
  z-index: 9999;
  clip-path: circle(0px at var(--v-x, 50%) var(--v-y, 50%));
}
.dark::view-transition-new(root) {
  z-index: 1;
}

.VPSwitchAppearance .check {
  transform: none !important;
}

/* 修正因视图过渡导致的月牙图标偏移 */
.VPSwitchAppearance .check .icon {
  top: -2px;
}

.nvh-community-bridge {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.25rem;
  margin: 2.25rem 0 1.25rem;
  padding: 1.1rem 1.35rem;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.nvh-community-bridge__text {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-width: 52ch;
}
.nvh-community-bridge__text strong {
  font-size: 0.94rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.nvh-community-bridge__text span {
  font-size: 0.84rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.nvh-community-bridge__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.nvh-cb-primary,
.nvh-cb-ghost {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 0.95rem;
  border-radius: 8px;
  font-size: 0.84rem;
  font-weight: 500;
  text-decoration: none !important;
  transition: opacity 0.2s ease, border-color 0.2s ease;
}
.nvh-cb-primary {
  background: var(--vp-c-brand-1);
  color: #0e0c0a !important;
}
.nvh-cb-primary:hover {
  opacity: 0.88;
}
.nvh-cb-ghost {
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1) !important;
  background: transparent;
}
.nvh-cb-ghost:hover {
  border-color: var(--vp-c-brand-1);
}
</style>