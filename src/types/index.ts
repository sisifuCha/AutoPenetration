// ─── Task ────────────────────────────────────────────────────────────────────

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed'
export type ModelMode = 'full_llm' | 'distilled' | 'hybrid'
export type RunMode = 'fast' | 'deep'
export type ScenarioTemplate = 'thinkphp' | 'flask_ssti' | 'struts2'

export interface TaskCreateParams {
  target: string
  scenario: ScenarioTemplate
  runMode: RunMode
  modelMode: ModelMode
}

export interface TaskSummary {
  id: string
  target: string
  scenario: ScenarioTemplate
  runMode: RunMode
  modelMode: ModelMode
  status: TaskStatus
  createdAt: string
  updatedAt: string
  currentNode: string | null
  progress: number // 0-100
}

export interface TaskDetail extends TaskSummary {
  nodes: FlowNodeStatus[]
  logs: ToolLogItem[]
}

// ─── Flow Node ────────────────────────────────────────────────────────────────

export type NodeStatus = 'idle' | 'running' | 'completed' | 'failed'

export type NodeName =
  | 'probe'
  | 'fingerprint'
  | 'choose_attack'
  | 'execute'
  | 'verify'
  | 'report'

export interface FlowNodeStatus {
  name: NodeName
  label: string
  status: NodeStatus
  startedAt: string | null
  finishedAt: string | null
  durationMs: number | null
  summary: string
  input?: Record<string, unknown>
  output?: Record<string, unknown>
}

// ─── Tool Log ─────────────────────────────────────────────────────────────────

export type LogStatus = 'success' | 'error' | 'info'

export interface ToolLogItem {
  id: string
  timestamp: string
  node: NodeName
  tool: string
  paramsSummary: string
  resultSummary: string
  status: LogStatus
  durationMs: number
}

// ─── Attack Graph ─────────────────────────────────────────────────────────────

export type GraphNodeType =
  | 'target'
  | 'service'
  | 'vulnerability'
  | 'exploit_action'
  | 'evidence'
  | 'session'

export interface GraphNode {
  id: string
  type: GraphNodeType
  label: string
  detail: GraphNodeDetail
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  relation: 'exposes' | 'matched_with' | 'exploited_by' | 'verified_by' | 'yields'
  label: string
}

export interface GraphNodeDetail {
  title: string
  description: string
  riskLevel?: 'critical' | 'high' | 'medium' | 'low' | 'info'
  service?: string
  evidenceSummary?: string
  requestContent?: string
  responseExcerpt?: string
  remediation?: string
  [key: string]: unknown
}

// ─── Vulnerability Evidence ───────────────────────────────────────────────────

export interface VulnerabilityEvidence {
  id: string
  vulnName: string
  cve?: string
  riskLevel: 'critical' | 'high' | 'medium' | 'low'
  service: string
  request: string
  response: string
  verified: boolean
  verifiedAt: string | null
  remediation: string
}

// ─── Report ───────────────────────────────────────────────────────────────────

export interface ReportData {
  taskId: string
  generatedAt: string
  target: string
  scenario: string
  summary: string
  scanResult: ScanResult
  vulnerabilities: VulnerabilityEvidence[]
  exploitResult: ExploitResult
  riskLevel: 'critical' | 'high' | 'medium' | 'low'
  recommendations: string[]
  markdownContent: string
}

export interface ScanResult {
  openPorts: number[]
  services: string[]
  fingerprint: string
  techStack: string[]
}

export interface ExploitResult {
  success: boolean
  method: string
  payload: string
  sessionObtained: boolean
  notes: string
}

// ─── Metrics ──────────────────────────────────────────────────────────────────

export interface MetricsData {
  modelMode: ModelMode
  totalTokens: number
  avgNodeResponseMs: number
  totalDurationMs: number
  toolCallCount: number
  refusalCount: number
  verifySuccessRate: number // 0-1
  estimatedCostUsd: number
  nodeBreakdown: NodeMetric[]
}

export interface NodeMetric {
  node: NodeName
  durationMs: number
  tokens: number
  toolCalls: number
}
