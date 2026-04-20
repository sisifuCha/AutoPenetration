import type { ToolLogItem } from '@/types'

export const mockTaskLogs: Record<string, ToolLogItem[]> = {
  'task-001': [
    {
      id: 'log-001',
      timestamp: '2026-04-20T10:00:03Z',
      node: 'probe',
      tool: 'port_scanner',
      paramsSummary: 'target=192.168.1.100, ports=1-65535',
      resultSummary: '开放端口: 80, 8080, 3306',
      status: 'success',
      durationMs: 8200
    },
    {
      id: 'log-002',
      timestamp: '2026-04-20T10:00:12Z',
      node: 'probe',
      tool: 'http_probe',
      paramsSummary: 'url=http://192.168.1.100:8080',
      resultSummary: 'HTTP 200 OK, Server: Apache/2.4',
      status: 'success',
      durationMs: 890
    },
    {
      id: 'log-003',
      timestamp: '2026-04-20T10:00:20Z',
      node: 'fingerprint',
      tool: 'cms_fingerprint',
      paramsSummary: 'url=http://192.168.1.100:8080',
      resultSummary: 'ThinkPHP 5.0.23 detected via debug page',
      status: 'success',
      durationMs: 1340
    },
    {
      id: 'log-004',
      timestamp: '2026-04-20T10:00:35Z',
      node: 'fingerprint',
      tool: 'tech_detect',
      paramsSummary: 'url=http://192.168.1.100:8080',
      resultSummary: 'PHP/7.2.24, Apache/2.4.38, MySQL/5.7',
      status: 'success',
      durationMs: 2100
    },
    {
      id: 'log-005',
      timestamp: '2026-04-20T10:00:53Z',
      node: 'choose_attack',
      tool: 'vuln_db_lookup',
      paramsSummary: 'framework=ThinkPHP, version=5.0.23',
      resultSummary: 'CVE-2018-20062 matched, severity=Critical',
      status: 'success',
      durationMs: 4500
    },
    {
      id: 'log-006',
      timestamp: '2026-04-20T10:01:26Z',
      node: 'execute',
      tool: 'exploit_runner',
      paramsSummary: 'exploit=thinkphp_5023_rce, cmd=id',
      resultSummary: 'uid=33(www-data) gid=33(www-data) groups=33(www-data)',
      status: 'success',
      durationMs: 2340
    },
    {
      id: 'log-007',
      timestamp: '2026-04-20T10:01:45Z',
      node: 'execute',
      tool: 'exploit_runner',
      paramsSummary: 'exploit=thinkphp_5023_rce, cmd=cat /etc/passwd',
      resultSummary: 'root:x:0:0:root:/root:/bin/bash\\ndaemon:x:1:1...',
      status: 'success',
      durationMs: 1890
    },
    {
      id: 'log-008',
      timestamp: '2026-04-20T10:02:12Z',
      node: 'verify',
      tool: 'evidence_collector',
      paramsSummary: 'session=sess-abc123, command=whoami',
      resultSummary: 'Evidence captured: www-data — RCE confirmed',
      status: 'success',
      durationMs: 1200
    },
    {
      id: 'log-009',
      timestamp: '2026-04-20T10:02:40Z',
      node: 'report',
      tool: 'report_generator',
      paramsSummary: 'task_id=task-001, format=markdown',
      resultSummary: 'Report generated: 1 Critical, 0 High, 1 Medium',
      status: 'success',
      durationMs: 25800
    }
  ],
  'task-002': [
    {
      id: 'log-101',
      timestamp: '2026-04-20T11:15:03Z',
      node: 'probe',
      tool: 'port_scanner',
      paramsSummary: 'target=10.0.0.5, ports=top-1000',
      resultSummary: '开放端口: 5000',
      status: 'success',
      durationMs: 6700
    },
    {
      id: 'log-102',
      timestamp: '2026-04-20T11:16:22Z',
      node: 'execute',
      tool: 'exploit_runner',
      paramsSummary: 'payload={{7*7}}, param=name',
      resultSummary: 'HTTP 500 Internal Server Error — Jinja2 error in traceback',
      status: 'error',
      durationMs: 1450
    },
    {
      id: 'log-103',
      timestamp: '2026-04-20T11:16:40Z',
      node: 'execute',
      tool: 'exploit_runner',
      paramsSummary: 'payload={{config}}, param=name',
      resultSummary: 'HTTP 200 but no config dump visible in response',
      status: 'error',
      durationMs: 980
    },
    {
      id: 'log-104',
      timestamp: '2026-04-20T11:17:08Z',
      node: 'verify',
      tool: 'evidence_collector',
      paramsSummary: 'expected=49, actual=HTTP 500',
      resultSummary: 'Verification FAILED: response mismatch',
      status: 'error',
      durationMs: 820
    }
  ]
}
