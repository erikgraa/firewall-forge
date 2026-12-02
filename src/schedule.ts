import type { Rule, TargetId } from './model'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export const hasScheduleData = (rule: Partial<Rule>): boolean =>
  [rule.scheduleDays, rule.scheduleStart, rule.scheduleEnd].some((value) => value !== '' && value !== undefined)

export const hasSchedule = (rule: Rule): boolean => rule.scheduleEnabled ?? hasScheduleData(rule)

export function scheduleIssues(rules: Rule[], target?: TargetId): string[] {
  const issues: string[] = []
  for (const [index, rule] of rules.entries()) {
    const label = rule.name || `Rule ${index + 1}`
    if (rule.scheduleEnabled !== undefined && typeof rule.scheduleEnabled !== 'boolean') {
      issues.push(`${label}: schedule enabled must be true or false.`)
      continue
    }
    if (!hasSchedule(rule)) continue
    if (typeof rule.scheduleDays !== 'string' || typeof rule.scheduleStart !== 'string' || typeof rule.scheduleEnd !== 'string') {
      issues.push(`${label}: schedule weekdays and times must be strings.`)
      continue
    }
    const days = rule.scheduleDays.trim() ? rule.scheduleDays.split(',').map((day) => day.trim()) : []
    if (days.some((day) => !(weekdays as readonly string[]).includes(day)) || new Set(days).size !== days.length)
      issues.push(`${label}: use unique weekdays Mon,Tue,Wed,Thu,Fri,Sat,Sun, or leave days blank for every day.`)
    if (!timePattern.test(rule.scheduleStart) || !timePattern.test(rule.scheduleEnd))
      issues.push(`${label}: schedule requires both UTC times in HH:MM format.`)
    else if (rule.scheduleStart === rule.scheduleEnd)
      issues.push(`${label}: schedule start and end must differ.`)
    if (target && target !== 'iptables')
      issues.push(`${label}: recurring schedules are supported only in iptables Shell; this output is blocked.`)
  }
  return issues
}

// Call only after validation. iptables stop times include their final second.
export function iptablesSchedule(rule: Rule): string {
  if (!hasSchedule(rule)) return ''
  const [hours, minutes] = rule.scheduleEnd.split(':').map(Number)
  const lastSecond = (hours * 3600 + minutes * 60 + 86400 - 1) % 86400
  const stop = [Math.floor(lastSecond / 3600), Math.floor(lastSecond % 3600 / 60), lastSecond % 60]
    .map((part) => String(part).padStart(2, '0')).join(':')
  const days = rule.scheduleDays.trim() ? ` --weekdays ${rule.scheduleDays.split(',').map((day) => day.trim()).join(',')}` : ''
  const contiguous = stop < `${rule.scheduleStart}:00` ? ' --contiguous' : ''
  return `-m time --timestart ${rule.scheduleStart}:00 --timestop ${stop}${days}${contiguous}`
}

export function blockedScheduleOutput(messages: string[], target: { format: string; filename: string; id: TargetId }): string {
  const prefix = target.filename.endsWith('.bicep') ? '//' : target.id === 'cisco' ? '!' : '#'
  const comments = ['BLOCKED: schedule cannot be generated; no firewall configuration generated.', ...messages]
    .flatMap((message) => message.split(/\r\n|[\n\r\u2028\u2029\u0085]/u).map((line) => `${prefix} ${line}`)).join('\n')
  return `${comments}\n${target.format.startsWith('Terraform') ? 'terraform {\n  required_version = "< 0.0.0"\n}\n' : ''}`
}
