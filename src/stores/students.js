import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { date } from 'quasar'
import { PASS_GRADE, enrollmentLabel } from '../constants.js'
import { getStudents, createStudent, patchStudent, deleteStudent } from '../api/students.js'
import { errorMessage } from '../api/index.js'

export const useStudentsStore = defineStore('students', () => {
  const students = ref([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)
  const error = ref('')
  const busy = computed(() => loading.value || saving.value)

  const total = computed(() => students.value.length)
  const average = computed(() => total.value
    ? students.value.reduce((sum, student) => sum + student.grade, 0) / total.value
    : 0)
  const passedCount = computed(() => students.value.filter(student => student.grade >= PASS_GRADE).length)
  const failedCount = computed(() => total.value - passedCount.value)
  const bestStudent = computed(() => students.value.reduce((best, student) => {
    return best === null || student.grade > best.grade ? student : best
  }, null))

  async function loadStudents() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      students.value = await getStudents()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function checkGrade(grade) {
    return typeof grade === 'number' && Number.isFinite(grade) && grade >= 0 && grade <= 100
  }

  async function addStudent({ name, group, grade, enrollmentDate, status, expelledReason, leaveEndDate }) {
    if (!name?.trim() || !group?.trim() || !checkGrade(grade)) {
      error.value = 'Проверьте имя, группу и оценку'
      return false
    }
    return mutate(async () => {
      const created = await createStudent({
        name: name.trim(),
        group: group.trim(),
        grade,
        enrollmentDate,
        status,
        expelledReason,
        leaveEndDate,
        addedAt: date.formatDate(new Date(), 'YYYY-MM-DD'),
        history: [{ date: new Date().toISOString(), action: 'Студент добавлен в систему' }]
      })
      students.value.push(created)
    })
  }

  async function updateStudent(id, changes) {
    if (('name' in changes && !changes.name?.trim()) ||
        ('group' in changes && !changes.group?.trim()) ||
        ('grade' in changes && !checkGrade(changes.grade))) {
      error.value = 'Проверьте данные студента'
      return false
    }
    return mutate(async () => {
      const current = students.value.find(student => student.id === id)
      if (!current) throw new Error('Студент не найден')
      const history = [...(current.history || [])]
      const now = new Date().toISOString()
      const fields = {
        name: 'имя',
        group: 'группа',
        enrollmentDate: 'дата поступления',
        expelledReason: 'причина отчисления',
        leaveEndDate: 'дата окончания отпуска'
      }
      const edited = Object.keys(fields).filter(key => key in changes && changes[key] !== current[key])
      if (edited.length) history.push({ date: now, action: 'Изменены данные: ' + edited.map(key => fields[key]).join(', ') })
      if ('grade' in changes && changes.grade !== current.grade) {
        history.push({ date: now, action: 'Оценка изменена: ' + current.grade + ' → ' + changes.grade })
      }
      if ('status' in changes && changes.status !== current.status) {
        history.push({ date: now, action: 'Статус обучения: ' + enrollmentLabel(current.status) + ' → ' + enrollmentLabel(changes.status) })
      }
      const updated = await patchStudent(id, { ...changes, history })
      students.value = students.value.map(student => student.id === id ? updated : student)
    })
  }

  async function setGrade(id, grade) {
    return await updateStudent(id, { grade })
  }

  async function increaseGrade(id) {
    const student = students.value.find(item => item.id === id)
    if (!student) return false
    return await updateStudent(id, { grade: Math.min(100, student.grade + 5) })
  }

  async function removeStudent(id) {
    return await removeStudents([id])
  }

  async function removeStudents(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteStudent(id)
        students.value = students.value.filter(student => student.id !== id)
      }
    })
  }

  return {
    students, loading, saving, loaded, error, busy,
    total, average, passedCount, failedCount, bestStudent,
    loadStudents, addStudent, updateStudent, setGrade, increaseGrade, removeStudent, removeStudents
  }
})
