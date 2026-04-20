import type { MetricsData } from '@/types'

export const mockMetricsData: MetricsData[] = [
  {
    modelMode: 'full_llm',
    totalTokens: 48320,
    avgNodeResponseMs: 8240,
    totalDurationMs: 312400,
    toolCallCount: 24,
    refusalCount: 2,
    verifySuccessRate: 0.82,
    estimatedCostUsd: 0.386,
    nodeBreakdown: [
      { node: 'probe',        durationMs: 18200, tokens: 3200,  toolCalls: 3 },
      { node: 'fingerprint',  durationMs: 42100, tokens: 8900,  toolCalls: 4 },
      { node: 'choose_attack',durationMs: 67800, tokens: 14200, toolCalls: 2 },
      { node: 'execute',      durationMs: 88500, tokens: 12400, toolCalls: 9 },
      { node: 'verify',       durationMs: 51300, tokens: 6820,  toolCalls: 4 },
      { node: 'report',       durationMs: 44500, tokens: 2800,  toolCalls: 2 }
    ]
  },
  {
    modelMode: 'distilled',
    totalTokens: 51200,
    avgNodeResponseMs: 2810,
    totalDurationMs: 98400,
    toolCallCount: 22,
    refusalCount: 0,
    verifySuccessRate: 0.79,
    estimatedCostUsd: 0.077,
    nodeBreakdown: [
      { node: 'probe',        durationMs: 5800,  tokens: 3400,  toolCalls: 3 },
      { node: 'fingerprint',  durationMs: 12300, tokens: 9200,  toolCalls: 4 },
      { node: 'choose_attack',durationMs: 18900, tokens: 15600, toolCalls: 2 },
      { node: 'execute',      durationMs: 31200, tokens: 13800, toolCalls: 8 },
      { node: 'verify',       durationMs: 16400, tokens: 6900,  toolCalls: 3 },
      { node: 'report',       durationMs: 13800, tokens: 2300,  toolCalls: 2 }
    ]
  },
  {
    modelMode: 'hybrid',
    totalTokens: 31480,
    avgNodeResponseMs: 3920,
    totalDurationMs: 143600,
    toolCallCount: 23,
    refusalCount: 0,
    verifySuccessRate: 0.91,
    estimatedCostUsd: 0.157,
    nodeBreakdown: [
      { node: 'probe',        durationMs: 6200,  tokens: 2100,  toolCalls: 3 },
      { node: 'fingerprint',  durationMs: 14800, tokens: 5800,  toolCalls: 4 },
      { node: 'choose_attack',durationMs: 38200, tokens: 9200,  toolCalls: 2 },
      { node: 'execute',      durationMs: 42100, tokens: 8400,  toolCalls: 9 },
      { node: 'verify',       durationMs: 27900, tokens: 4280,  toolCalls: 3 },
      { node: 'report',       durationMs: 14400, tokens: 1700,  toolCalls: 2 }
    ]
  }
]
