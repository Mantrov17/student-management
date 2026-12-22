<script setup>
import { ref, watch } from 'vue'
import { date, useQuasar } from 'quasar'
import { GROUP_OPTIONS, STATUS_OPTIONS, enrollmentLabel } from '../constants'

const show = defineModel({ type: Boolean, default: false })
const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})
const emit = defineEmits(['save'])

const emptyForm = () => ({
  name: '',
  group: '',
  grade: null,
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: ''
})
const form = ref(emptyForm())
const step = ref(1)
const $q = useQuasar()
const groupOptions = GROUP_OPTIONS.map(group => ({ label: group, value: group }))

const nameRules = [val => !!val && val.trim().length >= 2 || 'Имя: минимум 2 символа']
const groupRules = [val => GROUP_OPTIONS.includes(val) || 'Выберите группу']
const gradeRules = [
  val => val !== null && String(val).trim() !== '' && Number.isFinite(Number(val)) &&
    Number(val) >= 0 && Number(val) <= 100 || 'Оценка: число от 0 до 100'
]

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const parsed = new Date(value + 'T00:00:00')
  return !Number.isNaN(parsed.getTime()) && date.formatDate(parsed, 'YYYY-MM-DD') === value
}

const enrollmentDateRules = [
  val => !!val || 'Укажите дату поступления',
  val => isValidDate(val) || 'Введите дату в формате ГГГГ-ММ-ДД',
  val => val <= date.formatDate(new Date(), 'YYYY-MM-DD') || 'Дата не может быть в будущем'
]

const expelledReasonRules = [
  val => form.value.status !== 'expelled' || !!val?.trim() || 'Укажите причину отчисления'
]

const leaveEndDateRules = [
  val => form.value.status !== 'leave' || !!val || 'Укажите дату окончания отпуска',
  val => form.value.status !== 'leave' || isValidDate(val) || 'Введите дату в формате ГГГГ-ММ-ДД',
  val => form.value.status !== 'leave' || val >= form.value.enrollmentDate || 'Дата не может быть раньше даты поступления'
]

watch(show, value => {
  if (value) {
    step.value = 1
    const student = props.student
    form.value = student ? {
      name: student.name,
      group: student.group,
      grade: student.grade,
      enrollmentDate: student.enrollmentDate ?? '',
      status: student.status ?? 'active',
      expelledReason: student.expelledReason ?? '',
      leaveEndDate: student.leaveEndDate ?? ''
    } : emptyForm()
  }
})

function submit() {
  if (props.saving || step.value !== 3) return
  emit('save', {
    name: form.value.name.trim(),
    group: form.value.group,
    grade: Number(form.value.grade),
    enrollmentDate: form.value.enrollmentDate,
    status: form.value.status,
    expelledReason: form.value.status === 'expelled' ? form.value.expelledReason.trim() : '',
    leaveEndDate: form.value.status === 'leave' ? form.value.leaveEndDate : ''
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="width: 680px; max-width: 95vw">
      <q-card-section class="row items-center">
        <h2 class="text-h6 q-my-none col">{{ student ? 'Редактировать студента' : 'Добавить студента' }}</h2>
        <q-btn flat round dense icon="close" aria-label="Закрыть форму" v-close-popup :disable="saving" />
      </q-card-section>
      <q-separator />

      <q-stepper v-model="step" flat animated :contracted="$q.screen.xs" color="primary" class="student-stepper">
        <q-step :name="1" title="Личные данные" icon="person" :done="step > 1">
          <q-form @submit="step = 2">
            <h3 class="xs text-subtitle1 q-mt-none">Личные данные</h3>
            <q-input v-model="form.name" label="Имя" outlined lazy-rules :rules="nameRules" />
            <q-stepper-navigation class="row justify-end q-gutter-sm">
              <q-btn flat label="Отмена" v-close-popup no-caps />
              <q-btn type="submit" color="primary" label="Далее" no-caps />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="2" title="Учебные данные" icon="school" :done="step > 2">
          <q-form @submit="step = 3">
            <h3 class="xs text-subtitle1 q-mt-none">Учебные данные</h3>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-select v-model="form.group" :options="groupOptions" label="Группа" outlined emit-value map-options lazy-rules :rules="groupRules" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model.number="form.grade" type="number" step="any" label="Оценка" outlined lazy-rules :rules="gradeRules" />
              </div>
              <div class="col-12">
                <q-input v-model="form.enrollmentDate" label="Дата поступления" placeholder="ГГГГ-ММ-ДД" outlined lazy-rules :rules="enrollmentDateRules">
                  <template #append>
                    <q-btn flat round dense icon="event" aria-label="Выбрать дату поступления">
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                        <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD">
                          <div class="row justify-end">
                            <q-btn v-close-popup flat color="primary" label="Закрыть" no-caps />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-btn>
                  </template>
                </q-input>
              </div>
            </div>

            <div class="text-subtitle2">Статус обучения</div>
            <q-option-group v-model="form.status" :options="STATUS_OPTIONS" color="primary" />

            <q-input v-if="form.status === 'expelled'" v-model="form.expelledReason" label="Причина отчисления" type="textarea" autogrow outlined lazy-rules :rules="expelledReasonRules" class="q-mt-sm" />
            <q-input v-if="form.status === 'leave'" v-model="form.leaveEndDate" label="Дата окончания отпуска" placeholder="ГГГГ-ММ-ДД" outlined lazy-rules :rules="leaveEndDateRules" class="q-mt-sm">
              <template #append>
                <q-btn flat round dense icon="event" aria-label="Выбрать дату окончания отпуска">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                      <div class="row justify-end">
                        <q-btn v-close-popup flat color="primary" label="Закрыть" no-caps />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-btn>
              </template>
            </q-input>

            <q-stepper-navigation class="row justify-end q-gutter-sm">
              <q-btn flat label="Назад" no-caps @click="step = 1" />
              <q-btn type="submit" color="primary" label="Далее" no-caps />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <h3 class="xs text-subtitle1 q-mt-none">Подтверждение</h3>
          <q-list bordered separator class="rounded-borders student-details">
            <q-item>
              <q-item-section>Имя</q-item-section>
              <q-item-section side>{{ form.name }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Группа</q-item-section>
              <q-item-section side>{{ form.group }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Оценка</q-item-section>
              <q-item-section side>{{ form.grade }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Дата поступления</q-item-section>
              <q-item-section side>{{ date.formatDate(form.enrollmentDate, 'DD.MM.YYYY') }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Статус обучения</q-item-section>
              <q-item-section side>{{ enrollmentLabel(form.status) }}</q-item-section>
            </q-item>
            <q-item v-if="form.status === 'expelled'">
              <q-item-section>Причина отчисления</q-item-section>
              <q-item-section side>{{ form.expelledReason }}</q-item-section>
            </q-item>
            <q-item v-if="form.status === 'leave'">
              <q-item-section>Окончание отпуска</q-item-section>
              <q-item-section side>{{ date.formatDate(form.leaveEndDate, 'DD.MM.YYYY') }}</q-item-section>
            </q-item>
          </q-list>
          <q-stepper-navigation class="row justify-end q-gutter-sm">
            <q-btn flat label="Назад" no-caps :disable="saving" @click="step = 2" />
            <q-btn color="primary" label="Сохранить" no-caps :loading="saving" :disable="saving" @click="submit" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>
