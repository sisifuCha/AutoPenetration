import type {
  TaskSummary,
  TaskDetail,
  ToolLogItem,
  GraphNode,
  GraphEdge,
  ReportData,
  MetricsData,
  TaskCreateParams,
  ModelMode
} from '@/types'
import { mockTaskList } from '@/mock/taskList'
import { mockTaskDetails } from '@/mock/taskDetail'
import { mockTaskLogs } from '@/mock/taskLogs'
import { mockGraphNodes, mockGraphEdges } from '@/mock/graphData'
import { mockReportData } from '@/mock/reportData'
import { mockMetricsData } from '@/mock/metricsData'

// ─── Simulated async delay ────────────────────────────────────────────────────
const delay = (ms = 300) => new Promise<void>(r => setTimeout(r, ms))

// ─── Task Service ─────────────────────────────────────────────────────────────
export const taskService = {
  async list(): Promise<TaskSummary[]> {
    await delay()
    return [...mockTaskList]
  },

  async get(id: string): Promise<TaskDetail | null> {
    await delay()
    if (mockTaskDetails[id]) return mockTaskDetails[id]
    // Newly created task: build stub from task list
    const summary = mockTaskList.find(t => t.id === id)
    if (summary) {
      return { ...summary, nodes: [], logs: [] }
    }
    return null
  },

  async create(params: TaskCreateParams): Promise<TaskSummary> {
    await delay(500)
    const id = `task-${Date.now()}`
    const now = new Date().toISOString()
    const task: TaskSummary = {
      id,
      target: params.target,
      scenario: params.scenario,
      runMode: params.runMode,
      modelMode: params.modelMode,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      currentNode: null,
      progress: 0
    }
    // In real app: POST /api/tasks — replace body with API call
    mockTaskList.push(task)
    return task
  }
}

// ─── Log Service ──────────────────────────────────────────────────────────────
export const logService = {
  async getByTask(taskId: string): Promise<ToolLogItem[]> {
    await delay()
    return mockTaskLogs[taskId] ?? []
  }
}

// ─── Graph Service ────────────────────────────────────────────────────────────
export const graphService = {
  async getNodes(_taskId: string): Promise<GraphNode[]> {
    await delay()
    return mockGraphNodes
  },

  async getEdges(_taskId: string): Promise<GraphEdge[]> {
    await delay()
    return mockGraphEdges
  }
}

// ─── Report Service ───────────────────────────────────────────────────────────
export const reportService = {
  async getByTask(taskId: string): Promise<ReportData | null> {
    await delay()
    return mockReportData[taskId] ?? null
  }
}

// ─── Metrics Service ──────────────────────────────────────────────────────────
export const metricsService = {
  async getAll(): Promise<MetricsData[]> {
    await delay()
    return mockMetricsData
  },

  async getByMode(mode: ModelMode): Promise<MetricsData | null> {
    await delay()
    return mockMetricsData.find(m => m.modelMode === mode) ?? null
  }
}
