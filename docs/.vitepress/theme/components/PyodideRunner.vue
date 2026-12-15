<template>
  <div class="python-example">
    <pre><code>{{ code }}</code></pre>
    <div class="python-toolbar">
      <p>在线 Python 运行功能暂已停用维护。可复制上方代码，在本地 Python / NumPy 环境运行。</p>
      <button type="button" @click="copyCode">复制代码</button>
      <span v-if="status" role="status">{{ status }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ code: { type: String, default: '' } })
const status = ref('')

async function copyCode() {
  status.value = ''
  try {
    await navigator.clipboard.writeText(props.code)
    status.value = '已复制'
  } catch {
    status.value = '复制失败，请手动选中上方代码复制。'
  }
}
</script>

<style scoped>
.python-example {
  margin: 12px 0 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-code-block-bg);
}
.python-example pre {
  overflow-x: auto;
  margin: 0;
  padding: 16px;
}
.python-example pre code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
}
.python-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
  padding: 10px 16px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.python-toolbar p { margin: 0; }
.python-toolbar button {
  padding: 2px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
}
</style>
