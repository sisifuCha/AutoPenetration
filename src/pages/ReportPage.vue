<template>
  <div class="report-page">
    <!-- Loading state -->
    <div v-if="loading" class="state-screen">
      <div class="state-spinner"></div>
      <p>加载报告中...</p>
    </div>

    <!-- Report content -->
    <template v-else-if="report">
      <!-- Sticky header -->
      <div class="report-header">
        <div class="header-left">
          <RouterLink to="/" class="back-link">← 返回</RouterLink>
          <div class="report-title-row">
            <span class="report-icon">≡</span>
            <span class="report-title">渗透测试报告</span>
            <span class="report-id monospace">{{ report.taskId }}</span>
          </div>
          <div class="report-meta-row">
            <span class="meta-time">生成于 {{ fmtDatetime(report.generatedAt) }}</span>
            <span class="meta-sep">·</span>
            <span class="meta-scenario">{{ report.scenario }}</span>
          </div>
        </div>

        <div class="header-actions">
          <button class="action-btn" :class="{ success: copyStatus === 'success', error: copyStatus === 'error' }" @click="copyMarkdown">
            <span v-if="copyStatus === 'success'">✓ 已复制</span>
            <span v-else-if="copyStatus === 'error'">✕ 复制失败</span>
            <span v-else>⊡ 复制 Markdown</span>
          </button>
          <button class="action-btn primary" :class="{ loading: exportStatus === 'loading', success: exportStatus === 'done' }" @click="mockExport">
            <span v-if="exportStatus === 'loading'"><span class="btn-spin"></span> 导出中...</span>
            <span v-else-if="exportStatus === 'done'">✓ 已导出</span>
            <span v-else>↓ 导出报告</span>
          </button>
        </div>
      </div>

      <!-- Report body -->
      <div class="report-body">

        <!-- Risk + Target row -->
        <div class="section-row two-col">
          <!-- Risk level card -->
          <div class="report-card risk-card" :class="report.riskLevel">
            <div class="risk-label">综合风险等级</div>
            <div class="risk-badge-large">
              <span class="risk-icon">{{ RISK_ICONS[report.riskLevel] }}</span>
              <span class="risk-text">{{ RISK_LABELS[report.riskLevel] }}</span>
            </div>
            <p class="risk-desc">{{ report.summary }}</p>
          </div>

          <!-- Target info card -->
          <div class="report-card">
            <div class="card-title">目标信息</div>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-key">目标地址</span>
                <span class="info-val monospace">{{ report.target }}</span>
              </div>
              <div class="info-row">
                <span class="info-key">场景模板</span>
                <span class="info-val">{{ report.scenario }}</span>
              </div>
              <div class="info-row">
                <span class="info-key">生成时间</span>
                <span class="info-val">{{ fmtDatetime(report.generatedAt) }}</span>
              </div>
              <div class="info-row">
                <span class="info-key">任务 ID</span>
                <span class="info-val monospace text-muted">{{ report.taskId }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Scan results -->
        <div class="report-card">
          <div class="card-title">扫描结果</div>
          <div class="scan-grid">
            <div class="scan-item">
              <span class="scan-label">开放端口</span>
              <div class="port-chips">
                <span v-for="port in report.scanResult.openPorts" :key="port" class="port-chip">
                  {{ port }}
                </span>
              </div>
            </div>
            <div class="scan-item">
              <span class="scan-label">识别服务</span>
              <div class="tag-chips">
                <span v-for="svc in report.scanResult.services" :key="svc" class="tag-chip service">{{ svc }}</span>
              </div>
            </div>
            <div class="scan-item">
              <span class="scan-label">指纹特征</span>
              <span class="scan-value monospace">{{ report.scanResult.fingerprint }}</span>
            </div>
            <div class="scan-item">
              <span class="scan-label">技术栈</span>
              <div class="tag-chips">
                <span v-for="tech in report.scanResult.techStack" :key="tech" class="tag-chip tech">{{ tech }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Vulnerabilities -->
        <div class="report-card">
          <div class="card-title">
            发现的漏洞
            <span class="card-count critical">{{ report.vulnerabilities.length }} 个</span>
          </div>
          <div v-for="vuln in report.vulnerabilities" :key="vuln.id" class="vuln-item" :class="vuln.riskLevel">
            <div class="vuln-header">
              <span class="vuln-risk-badge" :class="vuln.riskLevel">{{ RISK_LABELS[vuln.riskLevel] }}</span>
              <span v-if="vuln.cve" class="vuln-cve">{{ vuln.cve }}</span>
              <span class="vuln-service monospace">{{ vuln.service }}</span>
              <span v-if="vuln.verified" class="vuln-verified">✓ 已验证</span>
            </div>
            <h4 class="vuln-name">{{ vuln.vulnName }}</h4>
            <div class="vuln-blocks">
              <div class="io-block">
                <span class="io-label req">REQUEST</span>
                <pre class="code-block">{{ vuln.request }}</pre>
              </div>
              <div class="io-block">
                <span class="io-label res">RESPONSE</span>
                <pre class="code-block success">{{ vuln.response }}</pre>
              </div>
            </div>
            <div class="vuln-remediation">
              <span class="remediation-icon">🛠</span>
              {{ vuln.remediation }}
            </div>
          </div>
        </div>

        <!-- Exploit result -->
        <div class="report-card">
          <div class="card-title">
            利用与验证结果
            <span class="card-status" :class="report.exploitResult.success ? 'success' : 'fail'">
              {{ report.exploitResult.success ? '✓ 利用成功' : '✕ 利用失败' }}
            </span>
          </div>
          <div class="exploit-grid">
            <div class="info-row">
              <span class="info-key">利用方法</span>
              <span class="info-val">{{ report.exploitResult.method }}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Payload</span>
              <code class="info-val monospace code-inline">{{ report.exploitResult.payload }}</code>
            </div>
            <div class="info-row">
              <span class="info-key">会话获取</span>
              <span class="info-val" :class="report.exploitResult.sessionObtained ? 'text-success' : 'text-error'">
                {{ report.exploitResult.sessionObtained ? '是 — 获得 Shell 会话' : '否' }}
              </span>
            </div>
            <div class="info-row">
              <span class="info-key">备注</span>
              <span class="info-val text-muted">{{ report.exploitResult.notes }}</span>
            </div>
          </div>
        </div>

        <!-- Recommendations -->
        <div class="report-card remediation-card">
          <div class="card-title">修复建议</div>
          <ol class="remediation-list">
            <li v-for="(rec, idx) in report.recommendations" :key="idx" class="remediation-item">
              <span class="rec-num">{{ String(idx + 1).padStart(2, '0') }}</span>
              <span class="rec-text">{{ rec }}</span>
            </li>
          </ol>
        </div>

        <!-- Footer note -->
        <div class="report-footer">
          <span>本报告由 PentestAgent 自动生成 — LangGraph Multi-Agent System</span>
          <span class="footer-sep">·</span>
          <span>{{ fmtDatetime(report.generatedAt) }}</span>
        </div>

      </div>
    </template>

    <!-- Not found -->
    <div v-else class="state-screen">
      <span class="state-icon">⚠</span>
      <p>报告不存在或尚未生成</p>
      <RouterLink to="/" class="state-link">← 返回首页</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { reportService } from '@/services'
import type { ReportData } from '@/types'

const route = useRoute()
const report = ref<ReportData | null>(null)
const loading = ref(false)
const copyStatus = ref<'idle' | 'success' | 'error'>('idle')
const exportStatus = ref<'idle' | 'loading' | 'done'>('idle')

const taskId = computed(() => route.params.id as string)

const RISK_LABELS = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low'
}

const RISK_ICONS = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🟢'
}

function fmtDatetime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return iso
  }
}

async function copyMarkdown() {
  if (!report.value) return
  try {
    await navigator.clipboard.writeText(report.value.markdownContent)
    copyStatus.value = 'success'
  } catch {
    copyStatus.value = 'error'
  }
  setTimeout(() => { copyStatus.value = 'idle' }, 2500)
}

function mockExport() {
  if (exportStatus.value !== 'idle') return
  exportStatus.value = 'loading'
  setTimeout(() => {
    exportStatus.value = 'done'
    setTimeout(() => { exportStatus.value = 'idle' }, 2500)
  }, 1400)
}

onMounted(async () => {
  loading.value = true
  try {
    report.value = await reportService.getByTask(taskId.value)
    // Fall back to demo report for new tasks
    if (!report.value) {
      report.value = await reportService.getByTask('task-001')
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.report-page {
  min-height: calc(100vh - 56px);
  display: flex;
  flex-direction: column;
  background: var(--bg-base);
}

/* ── Header ─────────────────────────────────────────────────────────────────── */
.report-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 32px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
  gap: 24px;
}

.back-link {
  font-size: 12px;
  color: var(--text-muted);
  text-decoration: none;
  margin-bottom: 6px;
  display: block;
  transition: color 0.2s;
}

.back-link:hover { color: var(--accent); }

.report-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.report-icon {
  font-size: 18px;
  color: var(--accent);
}

.report-title {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-primary);
}

.report-id {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-elevated);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.report-meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.meta-sep { color: var(--border); }

.header-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  padding-top: 4px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.action-btn:hover { border-color: var(--text-secondary); color: var(--text-primary); }
.action-btn.success { border-color: var(--success); color: var(--success); }
.action-btn.error { border-color: var(--error); color: var(--error); }

.action-btn.primary {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-dim);
}

.action-btn.primary:hover { background: rgba(34, 211, 238, 0.15); }
.action-btn.primary.loading { opacity: 0.7; cursor: default; }
.action-btn.primary.success { border-color: var(--success); color: var(--success); background: rgba(63,185,80,0.1); }

.btn-spin {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 1.5px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── Body ───────────────────────────────────────────────────────────────────── */
.report-body {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px 64px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

/* ── Generic card ───────────────────────────────────────────────────────────── */
.report-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px 24px;
}

.card-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-count {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 600;
}

.card-count.critical { background: rgba(248,81,73,0.15); color: #f85149; }

.card-status {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 10px;
  font-weight: 600;
}

.card-status.success { background: rgba(63,185,80,0.15); color: var(--success); }
.card-status.fail { background: rgba(248,81,73,0.15); color: var(--error); }

/* Two-col row */
.section-row.two-col {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 20px;
  align-items: stretch;
}

/* ── Risk card ──────────────────────────────────────────────────────────────── */
.risk-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
}

.risk-card.critical { border-color: rgba(248,81,73,0.35); background: rgba(248,81,73,0.04); }
.risk-card.high     { border-color: rgba(210,153,34,0.35); background: rgba(210,153,34,0.04); }
.risk-card.medium   { border-color: rgba(251,191,36,0.3);  background: rgba(251,191,36,0.04); }
.risk-card.low      { border-color: rgba(63,185,80,0.3);   background: rgba(63,185,80,0.04);  }

.risk-label {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.risk-badge-large {
  display: flex;
  align-items: center;
  gap: 10px;
}

.risk-icon { font-size: 28px; }

.risk-text {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
}

.risk-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

/* ── Info grid ──────────────────────────────────────────────────────────────── */
.info-grid, .exploit-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}

.info-row:last-child { border-bottom: none; }

.info-key {
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
  width: 72px;
  padding-top: 1px;
}

.info-val {
  font-size: 13px;
  color: var(--text-primary);
  word-break: break-all;
}

.info-val.monospace { font-family: monospace; font-size: 12px; color: var(--accent); }
.info-val.text-muted { color: var(--text-muted); }
.info-val.text-success { color: var(--success); }
.info-val.text-error { color: var(--error); }

.code-inline {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  background: var(--bg-elevated);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--border);
  color: var(--accent);
}

/* ── Scan results ───────────────────────────────────────────────────────────── */
.scan-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scan-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.scan-label {
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
  width: 72px;
  padding-top: 2px;
}

.scan-value { font-size: 13px; color: var(--text-primary); }

.port-chips, .tag-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.port-chip {
  font-size: 11px;
  font-family: monospace;
  padding: 2px 9px;
  background: rgba(59,130,246,0.12);
  color: #3b82f6;
  border-radius: 4px;
  border: 1px solid rgba(59,130,246,0.25);
}

.tag-chip {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 4px;
  font-family: monospace;
}

.tag-chip.service {
  background: rgba(168,85,247,0.12);
  color: #a855f7;
  border: 1px solid rgba(168,85,247,0.25);
}

.tag-chip.tech {
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border: 1px solid var(--border);
}

/* ── Vulnerabilities ────────────────────────────────────────────────────────── */
.vuln-item {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

.vuln-item:last-child { margin-bottom: 0; }

.vuln-item.critical { border-color: rgba(248,81,73,0.3); background: rgba(248,81,73,0.03); }
.vuln-item.high     { border-color: rgba(210,153,34,0.3); background: rgba(210,153,34,0.03); }

.vuln-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.vuln-risk-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
}

.vuln-risk-badge.critical { background: rgba(248,81,73,0.2); color: #f85149; }
.vuln-risk-badge.high     { background: rgba(210,153,34,0.2); color: #d29922; }
.vuln-risk-badge.medium   { background: rgba(251,191,36,0.2); color: #fbbf24; }
.vuln-risk-badge.low      { background: rgba(63,185,80,0.2);  color: #3fb950; }

.vuln-cve {
  font-size: 11px;
  font-family: monospace;
  color: var(--accent);
  background: var(--accent-dim);
  padding: 2px 8px;
  border-radius: 4px;
}

.vuln-service {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-elevated);
  padding: 2px 8px;
  border-radius: 4px;
}

.vuln-verified {
  font-size: 11px;
  color: var(--success);
  margin-left: auto;
}

.vuln-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px;
}

.vuln-blocks {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.io-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.io-label {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.8px;
  padding: 2px 6px;
  border-radius: 3px;
  width: fit-content;
}

.io-label.req { background: rgba(168,85,247,0.2); color: #a855f7; }
.io-label.res { background: rgba(63,185,80,0.2); color: #3fb950; }

.code-block {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 10px 12px;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 10.5px;
  color: var(--text-secondary);
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}

.code-block.success {
  border-color: rgba(63,185,80,0.2);
  color: #3fb950;
}

.vuln-remediation {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 8px 12px;
  background: rgba(210,153,34,0.06);
  border: 1px solid rgba(210,153,34,0.2);
  border-radius: 6px;
  line-height: 1.6;
}

.remediation-icon { margin-right: 6px; }

/* ── Recommendations ────────────────────────────────────────────────────────── */
.remediation-card {
  background: rgba(210,153,34,0.04);
  border-color: rgba(210,153,34,0.2);
}

.remediation-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
}

.remediation-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.rec-num {
  font-size: 11px;
  font-family: monospace;
  font-weight: 700;
  color: #d29922;
  background: rgba(210,153,34,0.12);
  width: 28px;
  height: 22px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rec-text {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  padding-top: 2px;
}

/* ── Footer ─────────────────────────────────────────────────────────────────── */
.report-footer {
  text-align: center;
  font-size: 11px;
  color: var(--text-muted);
  padding: 16px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.footer-sep { color: var(--border); }

/* ── State screens ──────────────────────────────────────────────────────────── */
.state-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-muted);
}

.state-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.state-icon { font-size: 36px; }
.state-screen p { font-size: 14px; }
.state-link { font-size: 13px; color: var(--accent); text-decoration: none; }
.state-link:hover { text-decoration: underline; }
</style>
