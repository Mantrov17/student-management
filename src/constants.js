export const PASS_GRADE = 60

export const GROUP_OPTIONS = ['ИВТ-101', 'ИВТ-102', 'ПИ-201', 'ПИ-202']

export const STATUS_OPTIONS = [
  { label: 'Активен', value: 'active' },
  { label: 'Академический отпуск', value: 'leave' },
  { label: 'Отчислен', value: 'expelled' }
]

export function enrollmentLabel(status) {
  return STATUS_OPTIONS.find(option => option.value === status)?.label || 'Не указан'
}

export function enrollmentColor(status) {
  return { active: 'positive', leave: 'orange-8', expelled: 'negative' }[status] || 'grey'
}
