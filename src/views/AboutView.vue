<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="about card">
    <h1 class="title">关于「云途」演示项目</h1>
    <p class="lead">
      这是一个<strong>中等难度</strong>的纯 Vue 3 前端示例：不依赖 UI 组件库，使用 Vue Router、组合式函数与本地持久化，搭建带导航栏的多页旅游站点。
    </p>
    <ul class="features">
      <li><strong>路由结构</strong>：首页、目的地列表、动态详情、行程规划、收藏、关于。</li>
      <li><strong>状态与持久化</strong>：<code>useWishlist</code> 与 <code>useTripPlanner</code> 将收藏与行程写入 <code>localStorage</code>。</li>
      <li><strong>交互复杂度</strong>：列表筛选与搜索、详情 query 同步「第几天」、规划页按天移动/删除。</li>
      <li><strong>视觉</strong>：自定义配色、玻璃拟态导航、卡片悬浮与页面过渡动画。</li>
    </ul>
    <p class="tech">
      技术栈：Vue 3（Composition API）+ Vite + Vue Router。运行命令：<code>npm install</code> 后 <code>npm run dev</code>。
    </p>
    <div class="actions">
      <RouterLink to="/" class="btn btn-primary">返回首页</RouterLink>
      <RouterLink to="/destinations" class="btn btn-ghost">浏览目的地</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.about {
  padding: clamp(1.5rem, 4vw, 2.25rem);
  max-width: 720px;
  margin: 0 auto;
}

.title {
  font-size: clamp(1.65rem, 3vw, 2rem);
  margin-bottom: 0.75rem;
}

.lead {
  color: var(--color-muted);
  line-height: 1.65;
  margin-bottom: 1.25rem;
}

.features {
  margin: 0 0 1.25rem;
  padding-left: 1.2rem;
  color: var(--color-text);
  line-height: 1.65;
}

.features li {
  margin-bottom: 0.5rem;
}

.tech {
  font-size: 0.92rem;
  color: var(--color-muted);
  margin-bottom: 1.5rem;
}

.tech code,
.features code {
  font-size: 0.85em;
  padding: 0.1rem 0.35rem;
  border-radius: 6px;
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.actions a {
  text-decoration: none;
}
</style>
