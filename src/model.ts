export type Action = 'ALLOW' | 'DROP' | 'REJECT'
export type Direction = 'Inbound' | 'Outbound'
export type Protocol = 'TCP' | 'UDP' | 'ICMP' | 'ANY'
export type TargetId = 'nsx' | 'sdn-ps' | 'azl-nsg' | 'azl-bicep' | 'firewalld' | 'windows' | 'cisco' | 'panos' | 'fmc' | 'nftables' | 'iptables' | 'nsx-ps' | 'nftables-ansible' | 'iptables-ansible' | 'firewalld-ansible' | 'panos-1x' | 'cisco-ansible' | 'cisco-tf' | 'panos-ansible' | 'nsx-sdk' | 'azfw-tf' | 'azfw-bicep' | 'azfw-ps' | 'azfw-cli' | 'mikrotik' | 'mikrotik-tf'

export interface Rule {
  id: string
  enabled: boolean
  name: string
  source: string
  destination: string
  service: string
  protocol: Protocol
  ports: string
  action: Action
  direction: Direction
  logging: boolean
  priority: string
  profile: 'Any' | 'Domain' | 'Private' | 'Public'
  program: string
  zone: string
  scope: string
  notes: string
  permanent: boolean
  srcZone: string
  dstZone: string
  routerosChain: 'Auto' | 'input' | 'forward' | 'output'
  scheduleEnabled: boolean
  scheduleDays: string
  scheduleStart: string
  scheduleEnd: string
}

export const ROUTEROS_CHAINS = ['Auto', 'input', 'forward', 'output'] as const
export const routerosChain = (rule: Rule): 'input' | 'forward' | 'output' =>
  !rule.routerosChain || rule.routerosChain === 'Auto' ? (rule.direction === 'Inbound' ? 'input' : 'output') : rule.routerosChain

export interface Endpoint {
  nsx: string[]
  net: string[]
}

export interface Service {
  protocol: Protocol
  ports: string
  nsx: string | null
}

export const CUSTOM = 'Custom'

export const ENDPOINTS: Record<string, Endpoint> = {
  Any: { nsx: [], net: ['*'] },
  Internet: { nsx: ['0.0.0.0/0'], net: ['Internet'] },
  'Private networks (RFC1918)': {
    nsx: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'],
    net: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'],
  },
  'Public DNS (1.1.1.1, 8.8.8.8)': { nsx: ['1.1.1.1', '8.8.8.8'], net: ['1.1.1.1', '8.8.8.8'] },
}

export const SERVICES: Record<string, Service> = {
  'HTTP (TCP 80)': { protocol: 'TCP', ports: '80', nsx: 'HTTP' },
  'HTTPS (TCP 443)': { protocol: 'TCP', ports: '443', nsx: 'HTTPS' },
  'SSH (TCP 22)': { protocol: 'TCP', ports: '22', nsx: 'SSH' },
  'RDP (TCP 3389)': { protocol: 'TCP', ports: '3389', nsx: 'RDP' },
  'DNS (UDP 53)': { protocol: 'UDP', ports: '53', nsx: 'DNS-UDP' },
  'DNS (TCP 53)': { protocol: 'TCP', ports: '53', nsx: 'DNS' },
  'NTP (UDP 123)': { protocol: 'UDP', ports: '123', nsx: 'NTP' },
  'LDAP (TCP 389)': { protocol: 'TCP', ports: '389', nsx: 'LDAP' },
  'LDAPS (TCP 636)': { protocol: 'TCP', ports: '636', nsx: 'LDAP-over-SSL' },
  'Kerberos (TCP 88)': { protocol: 'TCP', ports: '88', nsx: null },
  'SMB (TCP 445)': { protocol: 'TCP', ports: '445', nsx: null },
  'WinRM (TCP 5985-5986)': { protocol: 'TCP', ports: '5985-5986', nsx: null },
  'MS SQL (TCP 1433)': { protocol: 'TCP', ports: '1433', nsx: 'MS-SQL-S' },
  'ICMP (all)': { protocol: 'ICMP', ports: '', nsx: 'ICMP-ALL' },
}

let counter = 0
export const newId = () => `r${Date.now().toString(36)}${(counter++).toString(36)}`

export const blankRule = (): Rule => ({
  id: newId(),
  enabled: true,
  name: '',
  source: 'Any',
  destination: 'Any',
  service: 'HTTPS (TCP 443)',
  protocol: 'TCP',
  ports: '443',
  action: 'ALLOW',
  direction: 'Inbound',
  logging: false,
  priority: '',
  profile: 'Any',
  program: '',
  zone: '',
  scope: '',
  notes: '',
  permanent: true,
  srcZone: '',
  dstZone: '',
  routerosChain: 'Auto',
  scheduleEnabled: false,
  scheduleDays: '',
  scheduleStart: '',
  scheduleEnd: '',
})

export const sampleRules = (): Rule[] => [
  { ...blankRule(), name: 'web-in', source: 'Private networks (RFC1918)', destination: '10.10.10.0/24' },
  {
    ...blankRule(),
    name: 'dns-out',
    source: 'Any',
    destination: 'Public DNS (1.1.1.1, 8.8.8.8)',
    service: 'DNS (UDP 53)',
    protocol: 'UDP',
    ports: '53',
    direction: 'Outbound',
  },
  { ...blankRule(), name: 'deny-rest', service: CUSTOM, protocol: 'ANY', ports: '', action: 'DROP' },
]

export const applyService = (rule: Rule, service: string): Rule => {
  if (service === CUSTOM) return { ...rule, service }
  const s = SERVICES[service]
  return { ...rule, service, protocol: s.protocol, ports: s.ports }
}

// Maps a format variant to the target whose behaviour (columns excluded) it shares, for warnings.
export const baseTarget = (t: TargetId): TargetId => {
  if (t === 'azl-bicep') return 'azl-nsg'
  if (t === 'nsx-ps' || t === 'nsx-sdk') return 'nsx'
  if (t === 'panos-1x') return 'panos'
  if (t === 'cisco-tf') return 'cisco'
  if (t === 'mikrotik-tf') return 'mikrotik'
  if (t === 'azfw-bicep') return 'azfw-tf'
  return t.endsWith('-ansible') ? (t.replace('-ansible', '') as TargetId) : t
}

// NSX distributed firewall IP-rule categories, in evaluation order. Ethernet (layer 2) is intentionally not offered.
export const NSX_CATEGORIES = ['Emergency', 'Infrastructure', 'Environment', 'Application'] as const
export const DEFAULT_NSX_CATEGORY = 'Application'
export const normalizeNsxCategory = (value?: string): string => ((NSX_CATEGORIES as readonly string[]).includes(value ?? '') ? (value as string) : DEFAULT_NSX_CATEGORY)
