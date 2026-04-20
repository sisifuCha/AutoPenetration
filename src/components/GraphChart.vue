<template>
  <div class="graph-wrapper">
    <VChart
      class="chart"
      :option="chartOption"
      :autoresize="true"
      @click="handleChartClick"
    />

    <!-- Legend overlay -->
    <div class="graph-legend">
      <div v-for="cat in CATEGORIES" :key="cat.name" class="legend-item">
        <span class="legend-dot" :style="{ background: cat.color }"></span>
        <span class="legend-label">{{ cat.label }}</span>
      </div>
    </div>

    <!-- Interaction hint -->
    <div class="graph-hint">
      <span>⇄ 拖拽平移 · 滚轮缩放 · 点击节点查看详情</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { use } from 'echarts/core'
import { GraphChart } from 'echarts/charts'
import { TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import type { GraphNode, GraphEdge, GraphNodeType } from '@/types'

use([GraphChart, TooltipComponent, CanvasRenderer])

const props = defineProps<{
  nodes: GraphNode[]
  edges: GraphEdge[]
  selectedId: string | null
}>()

const emit = defineEmits<{
  'node-click': [id: string]
  'bg-click': []
}>()

// ── Visual constants ──────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'target',         label: '目标主机',   color: '#f59e0b' },
  { name: 'service',        label: '服务',       color: '#3b82f6' },
  { name: 'vulnerability',  label: '漏洞',       color: '#ef4444' },
  { name: 'exploit_action', label: '利用动作',   color: '#a855f7' },
  { name: 'evidence',       label: '证据',       color: '#22d3ee' },
  { name: 'session',        label: '会话',       color: '#10b981' }
] as const

const CAT_INDEX: Record<GraphNodeType, number> = {
  target: 0,
  service: 1,
  vulnerability: 2,
  exploit_action: 3,
  evidence: 4,
  session: 5
}

const CAT_SIZE: Record<GraphNodeType, number> = {
  target: 58,
  service: 42,
  vulnerability: 48,
  exploit_action: 38,
  evidence: 36,
  session: 34
}

const CAT_COLORS: Record<GraphNodeType, string> = {
  target: '#f59e0b',
  service: '#3b82f6',
  vulnerability: '#ef4444',
  exploit_action: '#a855f7',
  evidence: '#22d3ee',
  session: '#10b981'
}

const EDGE_COLORS: Record<string, string> = {
  exposes:      '#3b82f6',
  matched_with: '#a855f7',
  exploited_by: '#ef4444',
  verified_by:  '#22d3ee',
  yields:       '#10b981'
}

// ── ECharts option ────────────────────────────────────────────────────────────

const chartOption = computed(() => {
  const echartNodes = props.nodes.map(node => {
    const isSelected = node.id === props.selectedId
    const baseColor = CAT_COLORS[node.type]
    return {
      id: node.id,
      name: node.label,
      symbolSize: isSelected ? CAT_SIZE[node.type] * 1.25 : CAT_SIZE[node.type],
      category: CAT_INDEX[node.type],
      label: {
        show: true,
        position: 'bottom' as const,
        distance: 8,
        fontSize: 11,
        color: isSelected ? '#e6edf3' : '#8b949e',
        fontWeight: isSelected ? 'bold' : 'normal'
      },
      itemStyle: {
        color: baseColor,
        borderColor: isSelected ? '#ffffff' : 'transparent',
        borderWidth: isSelected ? 3 : 0,
        shadowBlur: isSelected ? 20 : 8,
        shadowColor: isSelected ? 'rgba(255,255,255,0.5)' : `${baseColor}66`
      }
    }
  })

  const echartLinks = props.edges.map(edge => ({
    source: edge.source,
    target: edge.target,
    lineStyle: {
      color: EDGE_COLORS[edge.relation] ?? '#30363d',
      width: 1.5,
      opacity: 0.7,
      curveness: 0.08
    },
    label: {
      show: true,
      formatter: () => edge.label,
      fontSize: 9,
      color: EDGE_COLORS[edge.relation] ?? '#484f58',
      backgroundColor: '#0d111788',
      padding: [2, 5],
      borderRadius: 3
    }
  }))

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item' as const,
      backgroundColor: '#1c2330',
      borderColor: '#21262d',
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: '#e6edf3', fontSize: 12 },
      formatter: (params: unknown) => {
        const p = params as { name: string; data: { category: number } }
        const catName = CATEGORIES[p.data.category]?.label ?? ''
        return `<b>${p.name}</b><br/><small style="color:#8b949e">${catName}</small>`
      }
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        animation: true,
        animationDuration: 1500,
        animationEasingUpdate: 'quinticInOut' as const,
        roam: true,
        draggable: true,
        force: {
          repulsion: 320,
          gravity: 0.07,
          edgeLength: [90, 200],
          layoutAnimation: true,
          friction: 0.85
        },
        emphasis: {
          focus: 'adjacency' as const,
          scale: 1.15,
          lineStyle: { width: 3, opacity: 1 }
        },
        blur: {
          itemStyle: { opacity: 0.2 },
          lineStyle: { opacity: 0.1 },
          label: { opacity: 0.2 }
        },
        categories: CATEGORIES.map(c => ({
          name: c.name,
          itemStyle: { color: c.color }
        })),
        data: echartNodes,
        links: echartLinks
      }
    ]
  }
})

// ── Event handlers ────────────────────────────────────────────────────────────

function handleChartClick(params: unknown) {
  const p = params as { dataType?: string; data?: { id?: string } }
  if (p.dataType === 'node' && p.data?.id) {
    emit('node-click', p.data.id)
  } else {
    emit('bg-click')
  }
}
</script>

<style scoped>
.graph-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at 50% 30%, #1a2535 0%, #0d1117 70%);
}

.chart {
  width: 100%;
  height: 100%;
}

/* Legend */
.graph-legend {
  position: absolute;
  top: 16px;
  left: 16px;
  background: rgba(22, 27, 34, 0.9);
  border: 1px solid #21262d;
  border-radius: 8px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  backdrop-filter: blur(4px);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  font-size: 11px;
  color: #8b949e;
}

/* Hint */
.graph-hint {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: #484f58;
  background: rgba(22, 27, 34, 0.6);
  padding: 4px 12px;
  border-radius: 20px;
  pointer-events: none;
  white-space: nowrap;
}
</style>
