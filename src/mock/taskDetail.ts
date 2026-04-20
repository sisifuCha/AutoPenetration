import type { TaskDetail, FlowNodeStatus } from '@/types'

const thinkphpNodes: FlowNodeStatus[] = [
  {
    name: 'probe',
    label: '目标探测',
    status: 'completed',
    startedAt: '2026-04-20T10:00:02Z',
    finishedAt: '2026-04-20T10:00:18Z',
    durationMs: 16200,
    summary: '发现目标开放 8080 端口，HTTP 服务存活',
    input: { target: 'http://192.168.1.100:8080' },
    output: { open_ports: [80, 8080, 3306], alive: true }
  },
  {
    name: 'fingerprint',
    label: '指纹识别',
    status: 'completed',
    startedAt: '2026-04-20T10:00:19Z',
    finishedAt: '2026-04-20T10:00:51Z',
    durationMs: 32100,
    summary: '识别到 ThinkPHP 5.0.23，PHP 7.2，Apache 2.4',
    input: { target: 'http://192.168.1.100:8080' },
    output: { framework: 'ThinkPHP', version: '5.0.23', server: 'Apache/2.4', lang: 'PHP/7.2' }
  },
  {
    name: 'choose_attack',
    label: '攻击选择',
    status: 'completed',
    startedAt: '2026-04-20T10:00:52Z',
    finishedAt: '2026-04-20T10:01:24Z',
    durationMs: 31800,
    summary: '匹配到 ThinkPHP 5.0.23 RCE 漏洞（CVE-2018-20062）',
    input: { fingerprint: { framework: 'ThinkPHP', version: '5.0.23' } },
    output: { chosen_exploit: 'thinkphp_5023_rce', confidence: 0.97 }
  },
  {
    name: 'execute',
    label: '攻击执行',
    status: 'completed',
    startedAt: '2026-04-20T10:01:25Z',
    finishedAt: '2026-04-20T10:02:10Z',
    durationMs: 45200,
    summary: '成功注入 payload，命令执行返回 uid=www-data',
    input: { exploit: 'thinkphp_5023_rce', target: 'http://192.168.1.100:8080' },
    output: { command_output: 'uid=33(www-data) gid=33(www-data)', success: true }
  },
  {
    name: 'verify',
    label: '结果验证',
    status: 'completed',
    startedAt: '2026-04-20T10:02:11Z',
    finishedAt: '2026-04-20T10:02:38Z',
    durationMs: 27000,
    summary: '通过回显验证 RCE 成功，获取 /etc/passwd 首行',
    input: { session_id: 'sess-abc123' },
    output: { verified: true, evidence: 'root:x:0:0:root:/root:/bin/bash' }
  },
  {
    name: 'report',
    label: '报告生成',
    status: 'completed',
    startedAt: '2026-04-20T10:02:39Z',
    finishedAt: '2026-04-20T10:03:05Z',
    durationMs: 25800,
    summary: '渗透报告已生成，发现 1 个 Critical 漏洞',
    input: { task_id: 'task-001' },
    output: { report_id: 'rpt-001', risk_level: 'critical' }
  }
]

const flaskSstiNodes: FlowNodeStatus[] = [
  {
    name: 'probe',
    label: '目标探测',
    status: 'completed',
    startedAt: '2026-04-20T11:15:02Z',
    finishedAt: '2026-04-20T11:15:19Z',
    durationMs: 17000,
    summary: '发现目标 5000 端口，Flask 开发服务器',
    input: { target: 'http://10.0.0.5:5000' },
    output: { open_ports: [5000], alive: true }
  },
  {
    name: 'fingerprint',
    label: '指纹识别',
    status: 'completed',
    startedAt: '2026-04-20T11:15:20Z',
    finishedAt: '2026-04-20T11:15:52Z',
    durationMs: 32000,
    summary: '识别到 Flask 2.0，Python 3.9，Jinja2 模板引擎',
    input: { target: 'http://10.0.0.5:5000' },
    output: { framework: 'Flask', version: '2.0', template_engine: 'Jinja2' }
  },
  {
    name: 'choose_attack',
    label: '攻击选择',
    status: 'completed',
    startedAt: '2026-04-20T11:15:53Z',
    finishedAt: '2026-04-20T11:16:20Z',
    durationMs: 27000,
    summary: '选择 SSTI payload（Jinja2），目标参数 ?name=',
    input: { fingerprint: { framework: 'Flask', template_engine: 'Jinja2' } },
    output: { chosen_exploit: 'flask_ssti_jinja2', target_param: 'name' }
  },
  {
    name: 'execute',
    label: '攻击执行',
    status: 'completed',
    startedAt: '2026-04-20T11:16:21Z',
    finishedAt: '2026-04-20T11:17:05Z',
    durationMs: 44000,
    summary: 'Payload 注入完成，服务端返回 500 错误，未见 RCE 回显',
    input: { exploit: 'flask_ssti_jinja2', payload: '{{7*7}}' },
    output: { response_code: 500, rce_detected: false }
  },
  {
    name: 'verify',
    label: '结果验证',
    status: 'failed',
    startedAt: '2026-04-20T11:17:06Z',
    finishedAt: '2026-04-20T11:17:47Z',
    durationMs: 41000,
    summary: '验证失败：响应未包含预期回显，漏洞利用未成功',
    input: { expected_output: '49' },
    output: { verified: false, reason: 'response_mismatch' }
  },
  {
    name: 'report',
    label: '报告生成',
    status: 'idle',
    startedAt: null,
    finishedAt: null,
    durationMs: null,
    summary: '尚未执行',
    input: undefined,
    output: undefined
  }
]

export const mockTaskDetails: Record<string, TaskDetail> = {
  'task-001': {
    id: 'task-001',
    target: 'http://192.168.1.100:8080',
    scenario: 'thinkphp',
    runMode: 'deep',
    modelMode: 'hybrid',
    status: 'completed',
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-04-20T10:08:32Z',
    currentNode: 'report',
    progress: 100,
    nodes: thinkphpNodes,
    logs: []
  },
  'task-002': {
    id: 'task-002',
    target: 'http://10.0.0.5:5000',
    scenario: 'flask_ssti',
    runMode: 'fast',
    modelMode: 'full_llm',
    status: 'failed',
    createdAt: '2026-04-20T11:15:00Z',
    updatedAt: '2026-04-20T11:19:47Z',
    currentNode: 'verify',
    progress: 70,
    nodes: flaskSstiNodes,
    logs: []
  }
}
