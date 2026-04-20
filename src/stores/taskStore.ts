import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  TaskSummary,
  TaskDetail,
  ToolLogItem,
  TaskCreateParams,
  FlowNodeStatus,
  NodeName,
  NodeStatus
} from '@/types'
import { taskService, logService } from '@/services'
import { mockTaskDetails } from '@/mock/taskDetail'
import { mockTaskLogs } from '@/mock/taskLogs'

const NODE_SEQUENCE: NodeName[] = [
  'probe',
  'fingerprint',
  'choose_attack',
  'execute',
  'verify',
  'report'
]
const SIM_INTERVAL_MS = 2500

export const useTaskStore = defineStore('task', () => {
  // ── Fetch state ────────────────────────────────────────────────────────────
  const taskList = ref<TaskSummary[]>([])
  const currentTask = ref<TaskDetail | null>(null)
  const currentLogs = ref<ToolLogItem[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ── Simulation state ───────────────────────────────────────────────────────
  let _simTimer: ReturnType<typeof setInterval> | null = null
  const simNodes = ref<FlowNodeStatus[]>([])
  const simLogs = ref<ToolLogItem[]>([])
  // -1 = not started; 0..5 = that index node is running; 6 = all done
  const simStep = ref(-1)
  const simRunning = ref(false)

  // ── Computed ───────────────────────────────────────────────────────────────
  const simDone = computed(() => simStep.value >= NODE_SEQUENCE.length)

  const activeNode = computed<FlowNodeStatus | null>(() => {
    if (simStep.value < 0 || simNodes.value.length === 0) return null
    const idx = Math.min(simStep.value, NODE_SEQUENCE.length - 1)
    return simNodes.value[idx] ?? null
  })

  const completedCount = computed(() =>
    simNodes.value.filter(n => n.status === 'completed' || n.status === 'failed').length
  )

  const progressPercent = computed(() => {
    if (simNodes.value.length === 0) return 0
    return Math.round((completedCount.value / NODE_SEQUENCE.length) * 100)
  })

  // ── Fetch actions ──────────────────────────────────────────────────────────
  async function fetchList() {
    loading.value = true
    try {
      taskList.value = await taskService.list()
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function fetchTask(id: string) {
    loading.value = true
    error.value = null
    try {
      const [task, logs] = await Promise.all([
        taskService.get(id),
        logService.getByTask(id)
      ])
      currentTask.value = task
      currentLogs.value = logs
      // Always reinitialize simulation when loading a task
      _initSim()
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function createTask(params: TaskCreateParams): Promise<string> {
    loading.value = true
    error.value = null
    try {
      const task = await taskService.create(params)
      taskList.value.unshift(task)
      return task.id
    } finally {
      loading.value = false
    }
  }

  function clearCurrent() {
    currentTask.value = null
    currentLogs.value = []
    _clearTimer()
    simNodes.value = []
    simLogs.value = []
    simStep.value = -1
    simRunning.value = false
  }

  // ── Simulation internals ───────────────────────────────────────────────────
  function _clearTimer() {
    if (_simTimer) {
      clearInterval(_simTimer)
      _simTimer = null
    }
  }

  function _initSim() {
    _clearTimer()
    // Use task-001 as the node template for all tasks (demo)
    const template = mockTaskDetails['task-001']
    if (!template) return
    simNodes.value = template.nodes.map(n => ({
      ...n,
      status: 'idle' as NodeStatus,
      startedAt: null,
      finishedAt: null,
      durationMs: null
    }))
    simLogs.value = []
    simStep.value = -1
    simRunning.value = false
  }

  function _advance() {
    if (simDone.value || simNodes.value.length === 0) return

    const template = mockTaskDetails['task-001']
    if (!template) return
    const taskId = currentTask.value?.id ?? 'task-001'
    const templateLogs = mockTaskLogs[taskId] ?? mockTaskLogs['task-001'] ?? []

    // Complete current running node (if any)
    if (simStep.value >= 0) {
      const node = simNodes.value[simStep.value]
      const templateNode = template.nodes[simStep.value]
      if (node && templateNode) {
        simNodes.value = simNodes.value.map((n, i) =>
          i === simStep.value
            ? { ...n, status: 'completed', finishedAt: new Date().toISOString(), durationMs: templateNode.durationMs }
            : n
        )
      }
      // Append logs for the completed node
      const nodeName = NODE_SEQUENCE[simStep.value]
      if (nodeName) {
        const newLogs = templateLogs.filter(l => l.node === nodeName)
        simLogs.value = [...simLogs.value, ...newLogs]
      }
    }

    // Move to next step
    simStep.value += 1

    if (simStep.value < NODE_SEQUENCE.length) {
      const nextNode = simNodes.value[simStep.value]
      if (nextNode) {
        simNodes.value = simNodes.value.map((n, i) =>
          i === simStep.value
            ? { ...n, status: 'running', startedAt: new Date().toISOString() }
            : n
        )
      }
    } else {
      // All done
      _clearTimer()
      simRunning.value = false
    }
  }

  // ── Public simulation actions ──────────────────────────────────────────────
  function startSimulation() {
    if (simRunning.value || simDone.value) return
    if (simNodes.value.length === 0) _initSim()
    simRunning.value = true
    _advance()
    if (!simDone.value) {
      _simTimer = setInterval(() => {
        _advance()
        if (simDone.value) {
          _clearTimer()
          simRunning.value = false
        }
      }, SIM_INTERVAL_MS)
    } else {
      simRunning.value = false
    }
  }

  function nextStep() {
    if (simDone.value) return
    if (simNodes.value.length === 0) _initSim()
    // Stop auto-run when stepping manually
    if (simRunning.value) {
      _clearTimer()
      simRunning.value = false
    }
    _advance()
  }

  function resetSimulation() {
    _clearTimer()
    simRunning.value = false
    _initSim()
  }

  return {
    // State
    taskList,
    currentTask,
    currentLogs,
    loading,
    error,
    // Simulation state
    simNodes,
    simLogs,
    simStep,
    simRunning,
    simDone,
    activeNode,
    completedCount,
    progressPercent,
    // Fetch actions
    fetchList,
    fetchTask,
    createTask,
    clearCurrent,
    // Simulation actions
    startSimulation,
    nextStep,
    resetSimulation
  }
})
