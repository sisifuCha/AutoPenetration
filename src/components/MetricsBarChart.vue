<template>
  <VChart class="chart" :option="option" :autoresize="true" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import type { MetricsData } from '@/types'

use([BarChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps<{ data: MetricsData[] }>()

const NODE_LABELS = ['目标探测', '指纹识别', '攻击选择', '攻击执行', '结果验证', '报告生成']

const MODE_COLORS: Record<string, string> = {
  full_llm:  '#a78bfa',
  distilled: '#34d399',
  hybrid:    '#22d3ee'
}

const MODE_LABELS: Record<string, string> = {
  full_llm:  'Full LLM',
  distilled: 'Distilled',
  hybrid:    'Hybrid'
}

const option = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: {
    trigger: 'axis' as const,
    axisPointer: { type: 'shadow' as const },
    backgroundColor: '#1c2330',
    borderColor: '#21262d',
    textStyle: { color: '#e6edf3', fontSize: 11 },
    formatter: (params: unknown) => {
      const p = params as Array<{ seriesName: string; value: number; color: string }>
      const nodeIdx = (params as Array<{ dataIndex: number }>)[0]?.dataIndex ?? 0
      let html = `<div style="font-size:11px;font-weight:600;margin-bottom:6px;color:#e6edf3">${NODE_LABELS[nodeIdx]}</div>`
      p.forEach(s => {
        html += `<div style="display:flex;align-items:center;gap:8px;margin:3px 0">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.color}"></span>
          <span style="color:#8b949e">${s.seriesName}</span>
          <span style="margin-left:auto;font-family:monospace;color:#e6edf3">${s.value.toLocaleString()}ms</span>
        </div>`
      })
      return html
    }
  },
  legend: {
    data: ['Full LLM', 'Distilled', 'Hybrid'],
    top: 6,
    textStyle: { color: '#8b949e', fontSize: 11 },
    icon: 'roundRect',
    itemWidth: 10,
    itemHeight: 6
  },
  grid: { left: 58, right: 16, top: 44, bottom: 36 },
  xAxis: {
    type: 'category' as const,
    data: NODE_LABELS,
    axisLabel: { color: '#8b949e', fontSize: 10, rotate: 0 },
    axisLine: { lineStyle: { color: '#21262d' } },
    axisTick: { lineStyle: { color: '#21262d' } }
  },
  yAxis: {
    type: 'value' as const,
    name: 'ms',
    nameTextStyle: { color: '#484f58', fontSize: 10 },
    axisLabel: {
      color: '#484f58',
      fontSize: 10,
      formatter: (v: number) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v)
    },
    splitLine: { lineStyle: { color: '#21262d', type: 'dashed' as const } }
  },
  series: props.data.map(m => ({
    name: MODE_LABELS[m.modelMode],
    type: 'bar' as const,
    data: m.nodeBreakdown.map(n => n.durationMs),
    itemStyle: {
      color: MODE_COLORS[m.modelMode],
      borderRadius: [3, 3, 0, 0]
    },
    barMaxWidth: 22,
    emphasis: { itemStyle: { opacity: 0.85 } }
  }))
}))
</script>

<style scoped>
.chart {
  width: 100%;
  height: 100%;
}
</style>
