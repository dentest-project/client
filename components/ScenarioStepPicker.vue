<template>
  <el-select
    class="ScenarioStepPicker"
    popper-class="ScenarioStepPicker-popper"
    :model-value="null"
    placeholder="Add a step: search by words or tag"
    aria-label="Add a step"
    filterable
    :filter-method="onQuery"
    :fit-input-width="false"
    @visible-change="onVisibleChange"
    @update:model-value="onPicked"
  >
    <template #prefix><el-icon><Plus /></el-icon></template>
    <el-option-group v-for="group in groups" :key="group.type" :label="keywordOf(group.type)">
      <el-option v-for="step in group.steps" :key="step.id" :value="step.id" :label="sentenceOf(step)">
        <StepSentence :keyword="keywordOf(group.type)" :parts="step.parts" :extra-param-type="step.extraParamType" />
      </el-option>
    </el-option-group>
    <template #empty>
      <p class="ScenarioStepPicker-empty">
        {{ library.steps.value.length === 0 ? 'The library has no step yet.' : 'No step matches this search.' }}
      </p>
    </template>
    <template #footer>
      <el-button class="ScenarioStepPicker-create" size="small" text type="primary" @click="onCreate">
        <el-icon><Plus /></el-icon>
        <span>{{ query.trim() === '' ? 'Create a new step' : `Create the step “${query.trim()}”` }}</span>
      </el-button>
    </template>
  </el-select>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { keywordOf, sentenceOf, stepsMatching, stepTypes, useStepLibrary } from '~/helpers/stepLibrary'
import type { Step } from '~/types'

const emit = defineEmits<{ pick: [step: Step] }>()

const library = useStepLibrary()
const query = ref('')

const groups = computed(() => stepTypes
  .map((type) => ({
    type,
    steps: stepsMatching(library.steps.value.filter((step) => step.type === type), query.value),
  }))
  .filter((group) => group.steps.length > 0))

const onQuery = (typed: string) => {
  query.value = typed
}

const onVisibleChange = (visible: boolean) => {
  if (!visible) {
    query.value = ''
  }
}

const onPicked = (stepId: string) => {
  const step = library.steps.value.find((candidate) => candidate.id === stepId)

  if (step) {
    emit('pick', step)
  }
}

const onCreate = () => {
  library.create(query.value.trim())
}
</script>

<style>
.ScenarioStepPicker {
  max-width: 28rem;
  width: 100%;
}

.ScenarioStepPicker-popper {
  max-width: min(40rem, calc(100vw - 2rem));
  min-width: 22rem;
}

.ScenarioStepPicker-popper .el-select-dropdown__item {
  height: auto;
  line-height: 1.6;
  padding-bottom: 0.3rem;
  padding-top: 0.3rem;
  white-space: normal;
}

.ScenarioStepPicker-popper .el-select-group__title {
  display: none;
}

.ScenarioStepPicker-empty {
  color: var(--el-text-color-secondary);
  font-size: 0.875rem;
  margin: 0;
  padding: 0.75rem 1.25rem;
}

.ScenarioStepPicker-create.el-button {
  gap: 0.4rem;
  justify-content: flex-start;
  width: 100%;
}
</style>
