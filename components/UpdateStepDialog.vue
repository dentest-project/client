<template>
  <client-only>
    <el-dialog
      class="StepDialog"
      :model-value="modelValue"
      title="Edit step"
      width="min(46rem, calc(100vw - 2rem))"
      @update:model-value="onDialogStatusChanged"
    >
      <StepDialogSection title="Sentence" hint="The new wording applies to every scenario that uses this step.">
        <div class="StepDialog-sentence">
          <span class="StepDialog-keyword StepDialog-keyword--fixed">{{ keywordOf(step.type) }}</span>
          <div class="StepDialog-parts">
            <div v-for="(part, i) in parts" :key="part.id" :class="['StepDialog-part', `StepDialog-part--${part.type}`]">
              <el-input
                v-model="parts[i].content"
                :aria-label="part.type === StepPartType.Param ? 'Parameter name' : 'Sentence'"
              />
              <template v-if="part.type === StepPartType.Param">
                <span class="StepDialog-partLabel">Filled with</span>
                <ContentStrategySelector
                  v-model="parts[i].strategy"
                  :with-row-id="false"
                  @update:model-value="(newStrategy) => onStrategyUpdate(i, newStrategy)"
                />
                <ContentChoicesInput v-if="part.strategy === ContentStrategy.Choices" :key="step.id" v-model="parts[i].choices" />
                <ContentFakeDataTypeSelector
                  v-else-if="part.strategy === ContentStrategy.FakeData"
                  v-model="parts[i].fakeDataType"
                />
                <ContentFixtureElementSelector
                  v-else-if="part.strategy === ContentStrategy.FixtureElement"
                  v-model="parts[i].fixtureElement"
                  :entities="entities"
                />
              </template>
            </div>
          </div>
        </div>
        <div class="StepDialog-preview">
          <span class="StepDialog-previewLabel">Reads as</span>
          <StepSentence :keyword="keywordOf(step.type)" :parts="parts" />
        </div>
      </StepDialogSection>
      <StepDialogSection
        v-if="step.extraParamType === StepParamType.Table"
        title="Data table"
        hint="A template fixes the columns of the table and how each is filled."
      >
        <el-button v-if="extraParamTemplate === null" size="small" @click="onExtraParamTemplateRequest">
          Add a column template
        </el-button>
        <div v-else class="StepDialog-template">
          <TableParamTemplate v-model="extraParamTemplate" :entities="entities" />
        </div>
      </StepDialogSection>
      <StepDialogSection title="Tags" hint="Tags help filter the steps library.">
        <TagsSelector v-model="tags" :project="project" />
      </StepDialogSection>
      <template #footer>
        <div class="StepDialog-footer">
          <div class="StepDialog-footerStart">
            <DeleteButton label="Delete step" @deleted="onDelete" />
          </div>
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button
            type="primary"
            :loading="!isSubmitEnabled"
            :disabled="!hasSentence || !fixtureElementsChosen"
            @click.stop="onSubmit"
          >
            Save step
          </el-button>
        </div>
      </template>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import {
  RewriteStepErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import { keywordOf } from '~/helpers/stepLibrary'
import { toStepPartInput, toStepTableColumns } from '~/helpers/stepInputs'
import {
  type Step,
  type StepPart,
  ContentStrategy,
  StepPartType,
  StepParamType
} from '~/types'

const props = defineProps<{
  modelValue: boolean,
  project: { id: string },
  step: Step
}>()

const { $ketal } = useNuxtApp()
const featureFixtures = useFeatureFixtures()

const emit = defineEmits(['update:modelValue', 'updated', 'deleted'])

const partsOf = (step: Step): StepPart[] => step.parts.map((part) => ({
  ...part,
  choices: part.choices ? [...part.choices] : part.choices,
}))

const templateOf = (step: Step) => step.extraParamTemplate
  ? step.extraParamTemplate.map((column) => ({ ...column }))
  : null

const parts = ref<StepPart[]>(partsOf(props.step))
const tags = ref([...props.step.tags])
const extraParamTemplate = ref(templateOf(props.step))

const isSubmitEnabled = ref(true)

const hasSentence = computed(() => parts.value.every((part) => part.content.trim() !== ''))

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}

const onStrategyUpdate = (i: number, newStrategy: ContentStrategy) => {
  parts.value[i].choices = newStrategy === ContentStrategy.Choices ? [] : null
  if (newStrategy !== ContentStrategy.FixtureElement) {
    parts.value[i].fixtureElement = null
  }
}

const entities = computed(() => featureFixtures?.entities.value ?? [])

const fixtureElementsChosen = computed(() =>
  parts.value.every((part) => part.strategy !== ContentStrategy.FixtureElement || !!part.fixtureElement) &&
  (extraParamTemplate.value ?? []).every((column) => column.strategy !== ContentStrategy.FixtureElement || !!column.fixtureElement)
)

const onExtraParamTemplateRequest = () => {
  if (props.step.extraParamType === StepParamType.Table) {
    extraParamTemplate.value = [{
      header: '',
      strategy: ContentStrategy.Free
    }]
  }
}

const onSubmit = async () => {
  try {
    isSubmitEnabled.value = false

    await $ketal.rewriteStep({
      stepId: props.step.id,
      parts: parts.value.map((part) => toStepPartInput(part, true)),
      tagIds: tags.value.map((tag) => tag.id),
      extraParamTemplate: toStepTableColumns(extraParamTemplate.value),
    })

    ElNotification({
      title: 'Step updated',
      message: 'Every scenario using the step now shows the new wording',
      type: 'success',
    })

    emit('updated')
    isSubmitEnabled.value = true
    emit('update:modelValue', false)
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === RewriteStepErrorCode.StepPartUsedInScenarios) {
      ElNotification({
        title: 'Parameter in use',
        message: 'A parameter you removed is still filled in some scenarios',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'The step could not be saved',
        type: 'error',
      })
    }
  } finally {
    isSubmitEnabled.value = true
  }
}

const onDelete = async () => {
  try {
    await $ketal.deleteStep({ stepId: props.step.id })

    ElNotification({
      title: 'Step deleted',
      message: 'The step has left the steps library',
      type: 'success',
    })

    emit('deleted')
    emit('update:modelValue', false)
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'The step could not be deleted',
      type: 'error',
    })
  }
}

watch(props, () => {
  parts.value = partsOf(props.step)
  tags.value = [...props.step.tags]
  extraParamTemplate.value = templateOf(props.step)
})
</script>

