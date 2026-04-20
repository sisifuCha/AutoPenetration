import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { GraphNode, GraphEdge } from '@/types'
import { graphService } from '@/services'

export const useGraphStore = defineStore('graph', () => {
  const nodes = ref<GraphNode[]>([])
  const edges = ref<GraphEdge[]>([])
  const selectedNode = ref<GraphNode | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchGraph(taskId: string) {
    loading.value = true
    error.value = null
    try {
      const [n, e] = await Promise.all([
        graphService.getNodes(taskId),
        graphService.getEdges(taskId)
      ])
      nodes.value = n
      edges.value = e
    } catch (err) {
      error.value = String(err)
    } finally {
      loading.value = false
    }
  }

  function selectNode(id: string | null) {
    selectedNode.value = id
      ? (nodes.value.find(n => n.id === id) ?? null)
      : null
  }

  function clearGraph() {
    nodes.value = []
    edges.value = []
    selectedNode.value = null
  }

  return {
    nodes,
    edges,
    selectedNode,
    loading,
    error,
    fetchGraph,
    selectNode,
    clearGraph
  }
})
