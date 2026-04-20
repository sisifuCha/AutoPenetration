<template>
  <VChart class="chart" :option="option" :autoresize="true" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { use } from 'echarts/core'
import { RadarChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import type { MetricsData } from '@/types'

use([RadarChart, TooltipComponent, LegendComponent, CanvasRenderer])

defineProps<{ data: MetricsData[] }>()

// Radar scores (0-100, higher = better) — derived from mock insight
// Dimensions: 推理速度, Token效率, 验证成功率, 成本效益, 无拒答率, 整体均衡
const RADAR_SCORES: Record<string, number[]> = {
  full_llm:  [22, 45, 82, 20, 60, 55],
  distilled: [88, 52, 79, 85, 100, 72],
  hybrid:    [68, 78, 91, 65, 100, 88]
}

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
    trigger: 'item' as const,
    backgroundColor: '#1c2330',
    borderColor: '#21262d',
    textStyle: { color: '#e6edf3', fontSize: 12 }
  },
  legend: {
    data: ['Full LLM', 'Distilled', 'Hybrid'],
    top: 8,
    textStyle: { color: '#8b949e', fontSize: 11 },
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8
  },
  radar: {
    indicator: [
      { name: '推理速度',   max: 100 },
      { name: 'Token效率', max: 100 },
      { name: '验证成功率', max: 100 },
      { name: '成本效益',   max: 100 },
      { name: '无拒答率',   max: 100 },
      { name: '整体均衡',   max: 100 }
    ],
    radius: '62%',
    center: ['50%', '56%'],
    shape: 'circle' as const,
    splitNumber: 4,
    nameGap: 10,
    axisName: { color: '#8b949e', fontSize: 11 },
    splitArea: {
      areaStyle: {
        color: [
          'rgba(255,255,255,0.01)',
          'rgba(255,255,255,0.02)',
          'rgba(255,255,255,0.04)',
          'rgba(255,255,255,0.06)'
        ]
      }
    },
    axisLine: { lineStyle: { color: '#21262d' } },
    splitLine: { lineStyle: { color: '#21262d' } }
  },
  series: [{
    type: 'radar' as const,
    data: Object.entries(RADAR_SCORES).map(([mode, scores]) => ({
      name: MODE_LABELS[mode],
      value: scores,
      areaStyle: { color: `${MODE_COLORS[mode]}22` },
      lineStyle: { color: MODE_COLORS[mode], width: 2 },
      itemStyle: { color: MODE_COLORS[mode] },
      symbol: 'circle',
      symbolSize: 4
    }))
  }]
}))
</script>

<style scoped>
.chart {
  width: 100%;
  height: 100%;
}
</style>
