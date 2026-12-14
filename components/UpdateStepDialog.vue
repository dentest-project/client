<template>
  <client-only>
    <el-dialog :model-value="modelValue" @update:model-value="onDialogStatusChanged" title="Update the step">
      <div class="UpdateStepDialog-inputs">
        <div class="UpdateStepDialog-adverb">
          {{ step.type.charAt(0).toUpperCase() + step.type.slice(1) }}
        </div>
        <div class="UpdateStepDialog-parts">
          <div v-for="(part, i) in parts" class="UpdateStepDialog-input">
            <el-input v-model="parts[i].content" :class="`UpdateStepDialog-input--${part.type}`" />
            <div v-if="part.type === StepPartType.Param">
              <ContentChoicesInput v-if="part.strategy === ContentStrategy.Choices" v-model="parts[i].choices" :key="step.id" />
              <ContentFakeDataTypeSelector
                v-else-if="part.strategy === ContentStrategy.FakeData"
                v-model="parts[i].fakeDataType"
              />
              <ContentFixtureElementSelector
                v-else-if="part.strategy === ContentStrategy.FixtureElement"
                v-model="parts[i].fixtureElement"
                :entities="entities"
              />
              <ContentStrategySelector
                v-model="parts[i].strategy"
                :with-row-id="false"
                @update:model-value="(newStrategy) => onStrategyUpdate(i, newStrategy)"
              />
            </div>
          </div>
        </div>
      </div>
      <div v-if="step.extraParamType === StepParamType.Table" class="UpdateStepDialog-tableStepParam">
        <el-button v-if="extraParamTemplate === null" size="small" @click="onExtraParamTemplateRequest">
          Add data template
        </el-button>
        <TableParamTemplate v-else v-model="extraParamTemplate" :entities="entities" />
      </div>
      <div class="UpdateStepDialog-tags">
        <TagsSelector v-model="tags" :project="project" />
        <div class="UpdateStepDialog-tagsDescription">
          Use tags to classify your steps, in order to retrieve them easily while designing scenarios
        </div>
      </div>
      <div class="UpdateStepDialog-actions">
        <el-button @click.stop="onSubmit" :disabled="!isSubmitEnabled || !fixtureElementsChosen">Update the scenario step</el-button>
        <DeleteButton label="Delete the scenario step" @deleted="onDelete" />
      </div>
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

const parts = ref<StepPart[]>([...props.step.parts])
const tags = ref([...props.step.tags])
const extraParamTemplate = ref(props.step.extraParamTemplate ?? null)

const isSubmitEnabled = ref(true)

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
      message: 'The scenario step has been successfully updated.',
      type: 'success',
    })

    emit('updated')
    isSubmitEnabled.value = true
    emit('update:modelValue', false)
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === RewriteStepErrorCode.StepPartUsedInScenarios) {
      ElNotification({
        title: 'Parameter in use',
        message: 'A removed parameter is still used in scenarios',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while updating the scenario step',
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
      message: 'The scenario step has been successfully deleted.',
      type: 'success',
    })

    emit('deleted')
    emit('update:modelValue', false)
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while deleting the scenario step',
      type: 'error',
    })
  }
}

watch(props, () => {
  parts.value = props.step.parts
  tags.value = props.step.tags
  extraParamTemplate.value = props.step.extraParamTemplate ?? null
})
</script>

<style>
.UpdateStepDialog-inputs {
  display: flex;
  width: 100%;
  align-items: flex-start;
  gap: 0.5rem;
}

.UpdateStepDialog-adverb {
  padding-top: 7px;
  width: 50px;
}

.UpdateStepDialog-parts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}

.UpdateStepDialog-input {
  flex: 1 0 calc(20% - 0.5rem);
  min-width: 160px;
  text-align: center;
}

.UpdateStepDialog-input .el-input, .UpdateStepDialog-input .el-input input {
  width: 100%;
}

.UpdateStepDialog-input--param input {
  color: var(--el-color-primary);
  font-weight: bold;
}

.UpdateStepDialog-tags {
  margin-top: 4rem;
}

.UpdateStepDialog-tagsDescription {
  font-size: 0.8rem;
  font-style: italic;
  color: var(--el-color-info);
}

.UpdateStepDialog-actions {
  margin-top: 2rem;
}
</style>
