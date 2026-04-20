<template>
  <div class="log-panel">
    <div class="panel-header">
      <span class="panel-title">工具调用日志</span>
      <span class="log-count" :class="{ active: logs.length > 0 }">{{ logs.length }} 条</span>
    </div>

    <div ref="scrollEl" class="log-list">
      <div v-if="logs.length === 0" class="log-empty">
        <span class="empty-icon">▷</span>
        <p>日志流将在模拟运行后显示</p>
      </div>

      <transition-group v-else name="log-slide" tag="div" class="log-entries">
        <div
          v-for="log in logs"
          :key="log.id"
          class="log-entry"
          :class="log.status"
        >
          <!-- Status indicator + timestamp -->
          <div class="log-meta">
            <span class="log-status-icon" :class="log.status">
              <template v-if="log.status === 'success'">✓</template>
              <template v-else-if="log.status === 'error'">✕</template>
              <template v-else>i</template>
            </span>
            <span class="log-time monospace">{{ fmtTime(log.timestamp) }}</span>
            <span class="log-duration monospace">{{ log.durationMs }}ms</span>
          </div>

          <!-- Node + Tool path -->
          <div class="log-path">
            <span class="log-node" :class="log.node">{{ log.node }}</span>
            <span class="log-sep">›</span>
            <span class="log-tool">{{ log.tool }}</span>
          </div>

          <!-- Params summary -->
          <div class="log-params">
            <span class="log-field-label">params</span>
            <span class="log-field-val">{{ log.paramsSummary }}</span>
          </div>

          <!-- Result summary -->
          <div class="log-result" :class="log.status">
            <span class="log-field-label">result</span>
            <span class="log-field-val">{{ log.resultSummary }}</span>
          </div>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import type { ToolLogItem } from '@/types'

const props = defineProps<{
  logs: ToolLogItem[]
}>()

const scrollEl = ref<HTMLElement | null>(null)

// Auto-scroll to bottom when new logs arrive
watch(
  () => props.logs.length,
  async () => {
    await nextTick()
    if (scrollEl.value) {
      scrollEl.value.scrollTop = scrollEl.value.scrollHeight
    }
  }
)

function fmtTime(iso: string): string {
  try {
    return new Date(iso).toTimeString().slice(0, 8)
  } catch {
    return iso
  }
}
</script>

<style scoped>
.log-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.log-count {
  font-size: 11px;
  font-family: monospace;
  color: var(--text-muted);
  padding: 2px 8px;
  border: 1px solid var(--border);
  border-radius: 10px;
  transition: all 0.3s;
}

.log-count.active {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-dim);
}

/* Log list container */
.log-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.log-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 160px;
  color: var(--text-muted);
}

.log-empty .empty-icon {
  font-size: 28px;
  opacity: 0.3;
}

.log-empty p {
  font-size: 12px;
  text-align: center;
}

.log-entries {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* ── Log entry card ─────────────────────────────────────────────────────────── */
.log-entry {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 8px 12px;
  border-left: 3px solid var(--border);
  transition: border-color 0.2s;
}

.log-entry.success {
  border-left-color: var(--success);
}

.log-entry.error {
  border-left-color: var(--error);
}

.log-entry.info {
  border-left-color: var(--info);
}

.log-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.log-status-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  font-size: 9px;
  font-weight: 700;
  flex-shrink: 0;
}

.log-status-icon.success {
  background: rgba(63, 185, 80, 0.2);
  color: var(--success);
}

.log-status-icon.error {
  background: rgba(248, 81, 73, 0.2);
  color: var(--error);
}

.log-status-icon.info {
  background: rgba(88, 166, 255, 0.2);
  color: var(--info);
}

.log-time {
  font-size: 10px;
  color: var(--text-muted);
}

.log-duration {
  font-size: 10px;
  color: var(--text-muted);
  margin-left: auto;
}

/* Path: node › tool */
.log-path {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 5px;
}

.log-node {
  font-size: 10px;
  font-family: monospace;
  padding: 1px 6px;
  border-radius: 3px;
  background: var(--accent-dim);
  color: var(--accent);
}

.log-sep {
  color: var(--text-muted);
  font-size: 11px;
}

.log-tool {
  font-size: 12px;
  font-family: monospace;
  color: var(--text-primary);
  font-weight: 600;
}

/* Params / Result rows */
.log-params,
.log-result {
  display: flex;
  gap: 6px;
  align-items: flex-start;
}

.log-params {
  margin-bottom: 3px;
}

.log-field-label {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  flex-shrink: 0;
  width: 36px;
  padding-top: 1px;
}

.log-field-val {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.4;
  word-break: break-word;
}

.log-result.success .log-field-val {
  color: var(--text-secondary);
}

.log-result.error .log-field-val {
  color: var(--error);
  opacity: 0.8;
}

/* Transition animations */
.log-slide-enter-active {
  animation: slideIn 0.25s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
