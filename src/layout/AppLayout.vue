<template>
  <div class="app-layout">
    <!-- Top navigation bar -->
    <header class="topbar">
      <div class="topbar-left">
        <span class="logo-icon">⬡</span>
        <span class="logo-text">PentestAgent</span>
        <span class="logo-sub">LangGraph 自动化渗透测试系统</span>
      </div>
      <nav class="topbar-nav">
        <RouterLink to="/" class="nav-link" :class="{ active: route.name === 'home' }">
          新建任务
        </RouterLink>
        <RouterLink to="/graph/task-001" class="nav-link" :class="{ active: route.name === 'graph' }">
          攻击图谱
        </RouterLink>
        <RouterLink to="/report/task-001" class="nav-link" :class="{ active: route.name === 'report' }">
          渗透报告
        </RouterLink>
        <RouterLink to="/metrics" class="nav-link" :class="{ active: route.name === 'metrics' }">
          模型指标
        </RouterLink>
      </nav>
      <div class="topbar-right">
        <span class="status-dot" :class="statusClass"></span>
        <span class="status-text">{{ statusText }}</span>
      </div>
    </header>

    <!-- Main content -->
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useTaskStore } from '@/stores/taskStore'

const route = useRoute()
const taskStore = useTaskStore()

const statusClass = computed(() => taskStore.loading ? 'dot-active' : 'dot-idle')
const statusText = computed(() => taskStore.loading ? '运行中...' : '就绪')
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-base);
}

.topbar {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 0 24px;
  height: 56px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 22px;
  color: var(--accent);
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.5px;
}

.logo-sub {
  font-size: 12px;
  color: var(--text-muted);
  padding-left: 8px;
  border-left: 1px solid var(--border);
}

.topbar-nav {
  display: flex;
  gap: 4px;
  margin-left: 24px;
}

.nav-link {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s;
}

.nav-link:hover,
.nav-link.active {
  color: var(--accent);
  background: var(--accent-dim);
}

.topbar-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-muted);
}

.status-dot.dot-active {
  background: var(--accent);
  box-shadow: 0 0 6px var(--accent);
  animation: pulse 1.2s infinite;
}

.status-dot.dot-idle {
  background: #22c55e;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.main-content {
  flex: 1;
  overflow-y: auto;
}
</style>
