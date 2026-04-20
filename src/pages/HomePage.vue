<template>
  <div class="home-page">
    <!-- Hero section -->
    <section class="hero">
      <div class="hero-badge">LangGraph · Multi-Agent · Distillation</div>
      <h1 class="hero-title">
        <span class="accent">自动化</span>渗透测试 Agent 系统
      </h1>
      <p class="hero-subtitle">
        基于 LangGraph 图编排的多智能体渗透测试框架，支持攻击面知识图谱与小模型蒸馏优化
      </p>

      <!-- Feature cards -->
      <div class="feature-cards">
        <div class="feature-card">
          <div class="feature-icon">⬡</div>
          <div class="feature-title">图编排多智能体流程</div>
          <div class="feature-desc">
            基于 LangGraph 将渗透测试过程建模为有状态工作流图，节点间状态传递，支持条件分支与循环
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">◈</div>
          <div class="feature-title">攻击面知识图谱</div>
          <div class="feature-desc">
            自动构建目标-服务-漏洞-利用-证据的关联图谱，直观展示攻击路径与证据链
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">◎</div>
          <div class="feature-title">小模型蒸馏优化</div>
          <div class="feature-desc">
            支持 Full LLM / Distilled / Hybrid 三种推理模式，在成本与性能间取得最优平衡
          </div>
        </div>
      </div>
    </section>

    <!-- Task creation panel -->
    <section class="create-section">
      <div class="create-panel">
        <div class="panel-header">
          <span class="panel-title">创建新任务</span>
          <span class="panel-badge">MOCK MODE</span>
        </div>

        <div class="form-grid">
          <!-- Target -->
          <div class="form-group full-width">
            <label class="form-label">目标 URL / IP</label>
            <input
              v-model="form.target"
              class="form-input"
              placeholder="例如: http://192.168.1.100:8080 或 10.0.0.1"
              @keyup.enter="handleStart"
            />
          </div>

          <!-- Scenario -->
          <div class="form-group">
            <label class="form-label">场景模板</label>
            <div class="option-group">
              <button
                v-for="s in scenarios"
                :key="s.value"
                class="option-btn"
                :class="{ active: form.scenario === s.value }"
                @click="form.scenario = s.value"
              >
                {{ s.label }}
              </button>
            </div>
          </div>

          <!-- Run mode -->
          <div class="form-group">
            <label class="form-label">运行模式</label>
            <div class="option-group">
              <button
                v-for="r in runModes"
                :key="r.value"
                class="option-btn"
                :class="{ active: form.runMode === r.value }"
                @click="form.runMode = r.value"
              >
                {{ r.label }}
              </button>
            </div>
          </div>

          <!-- Model mode -->
          <div class="form-group full-width">
            <label class="form-label">模型模式</label>
            <div class="model-cards">
              <button
                v-for="m in modelModes"
                :key="m.value"
                class="model-card"
                :class="{ active: form.modelMode === m.value }"
                @click="form.modelMode = m.value"
              >
                <span class="model-icon">{{ m.icon }}</span>
                <span class="model-name">{{ m.label }}</span>
                <span class="model-desc">{{ m.desc }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div class="form-footer">
          <button
            class="start-btn"
            :disabled="!form.target || loading"
            @click="handleStart"
          >
            <span v-if="loading" class="btn-loading">⟳</span>
            <span v-else>▶</span>
            {{ loading ? '创建中...' : '开始测试' }}
          </button>
          <span v-if="!form.target" class="hint">请先输入目标地址</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '@/stores/taskStore'
import type { ScenarioTemplate, RunMode, ModelMode } from '@/types'

const router = useRouter()
const taskStore = useTaskStore()
const loading = ref(false)

const form = reactive<{
  target: string
  scenario: ScenarioTemplate
  runMode: RunMode
  modelMode: ModelMode
}>({
  target: '',
  scenario: 'thinkphp',
  runMode: 'fast',
  modelMode: 'hybrid'
})

const scenarios: { value: ScenarioTemplate; label: string }[] = [
  { value: 'thinkphp', label: 'ThinkPHP 5.x' },
  { value: 'flask_ssti', label: 'Flask SSTI' },
  { value: 'struts2', label: 'Struts2' }
]

const runModes: { value: RunMode; label: string }[] = [
  { value: 'fast', label: '⚡ 快速验证' },
  { value: 'deep', label: '🔬 深度测试' }
]

const modelModes: { value: ModelMode; label: string; icon: string; desc: string }[] = [
  { value: 'full_llm', label: 'Full LLM', icon: '◈', desc: '全程大模型推理，效果最优' },
  { value: 'distilled', label: 'Distilled', icon: '◎', desc: '蒸馏小模型，速度最快' },
  { value: 'hybrid', label: 'Hybrid', icon: '⬡', desc: '混合模式，均衡性能与效果' }
]

async function handleStart() {
  if (!form.target || loading.value) return
  loading.value = true
  try {
    const id = await taskStore.createTask({ ...form })
    await router.push({ name: 'task', params: { id } })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.home-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  gap: 48px;
}

/* Hero */
.hero {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.hero-badge {
  display: inline-block;
  padding: 4px 14px;
  border: 1px solid var(--accent);
  border-radius: 20px;
  font-size: 11px;
  color: var(--accent);
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.hero-title {
  font-size: 36px;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.2;
}

.hero-title .accent {
  color: var(--accent);
}

.hero-subtitle {
  font-size: 15px;
  color: var(--text-secondary);
  max-width: 600px;
  line-height: 1.7;
}

.feature-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  width: 100%;
  margin-top: 12px;
}

.feature-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 24px 20px;
  text-align: left;
  transition: border-color 0.2s;
}

.feature-card:hover {
  border-color: var(--accent);
}

.feature-icon {
  font-size: 24px;
  color: var(--accent);
  margin-bottom: 12px;
}

.feature-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.feature-desc {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.6;
}

/* Create panel */
.create-section {
  width: 100%;
}

.create-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 32px;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.panel-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.panel-badge {
  font-size: 10px;
  padding: 2px 8px;
  background: var(--accent-dim);
  color: var(--accent);
  border-radius: 4px;
  letter-spacing: 1px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.form-input {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 14px;
  color: var(--text-primary);
  font-size: 14px;
  font-family: 'JetBrains Mono', monospace;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus {
  border-color: var(--accent);
}

.form-input::placeholder {
  color: var(--text-muted);
}

.option-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.option-btn {
  padding: 7px 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-base);
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.option-btn.active {
  border-color: var(--accent);
  background: var(--accent-dim);
  color: var(--accent);
  font-weight: 600;
}

.model-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.model-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-base);
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.model-card:hover {
  border-color: var(--accent);
}

.model-card.active {
  border-color: var(--accent);
  background: var(--accent-dim);
}

.model-icon {
  font-size: 20px;
  color: var(--accent);
}

.model-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
}

.model-desc {
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.4;
}

.form-footer {
  margin-top: 28px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.start-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 32px;
  background: var(--accent);
  color: #000;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.start-btn:hover:not(:disabled) {
  background: var(--accent-bright);
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(34, 211, 238, 0.3);
}

.start-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-loading {
  animation: spin 1s linear infinite;
  display: inline-block;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.hint {
  font-size: 12px;
  color: var(--text-muted);
}
</style>
