import type { TaskSummary } from '@/types'

export const mockTaskList: TaskSummary[] = [
  {
    id: 'task-001',
    target: 'http://192.168.1.100:8080',
    scenario: 'thinkphp',
    runMode: 'deep',
    modelMode: 'hybrid',
    status: 'completed',
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-04-20T10:08:32Z',
    currentNode: 'report',
    progress: 100
  },
  {
    id: 'task-002',
    target: 'http://10.0.0.5:5000',
    scenario: 'flask_ssti',
    runMode: 'fast',
    modelMode: 'full_llm',
    status: 'failed',
    createdAt: '2026-04-20T11:15:00Z',
    updatedAt: '2026-04-20T11:19:47Z',
    currentNode: 'verify',
    progress: 70
  },
  {
    id: 'task-003',
    target: 'http://172.16.0.20:8080',
    scenario: 'struts2',
    runMode: 'deep',
    modelMode: 'distilled',
    status: 'running',
    createdAt: '2026-04-20T13:00:00Z',
    updatedAt: '2026-04-20T13:04:10Z',
    currentNode: 'execute',
    progress: 55
  }
]
