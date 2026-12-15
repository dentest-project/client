<template>
  <client-only>
    <el-dialog
      class="StepDialog"
      :model-value="modelValue"
      title="New step"
      width="min(46rem, calc(100vw - 2rem))"
      @update:model-value="onDialogStatusChanged"
      @open="onOpen"
    >
      <StepDialogSection
        title="Sentence"
        hint="Write the step as you would say it."
      >
        <div class="StepDialog-sentence">
          <el-select v-model="adverb" class="StepDialog-keyword" aria-label="Step keyword">
            <el-option v-for="adverbOption in adverbs" :key="adverbOption" :value="adverbOption" :label="keywordOf(adverbOption)" />
          </el-select>
          <div class="StepDialog-parts">
            <div v-for="(part, i) in parts" :key="part.id" :class="['StepDialog-part', `StepDialog-part--${part.type}`]">
              <el-input
                v-model="parts[i].content"
                :ref="(el) => { if (i === 0) firstInput = el as FocusableInput | null }"
                :placeholder="part.type === StepPartType.Param ? 'Parameter name' : adverbPlaceholder"
                :aria-label="part.type === StepPartType.Param ? 'Parameter name' : 'Sentence'"
                @select="(e) => onContentSelected(i, e)"
                @focus="onPotentialSelectionEnd"
                @blur="onPotentialSelectionEnd"
                @keydown="onPotentialSelectionEnd"
                @mousedown="onPotentialSelectionEnd"
                @update:model-value="onPartsUpdate"
              >
                <template v-if="part.type === StepPartType.Param" #suffix>
                  <el-icon
                    class="el-input__icon StepDialog-unparam"
                    title="Turn back into plain text"
                    role="button"
                    tabindex="0"
                    aria-label="Turn back into plain text"
                    @click="onInputCleared(i)"
                    @keydown.enter="onInputCleared(i)"
                  >
                    <CloseBold />
                  </el-icon>
                </template>
              </el-input>
              <template v-if="part.type === StepPartType.Param">
                <span class="StepDialog-partLabel">Filled with</span>
                <ContentStrategySelector
                  v-model="parts[i].strategy"
                  :with-row-id="false"
                  @update:model-value="(newStrategy) => onStrategyUpdate(i, newStrategy)"
                />
                <ContentChoicesInput
                  v-if="part.strategy === ContentStrategy.Choices"
                  v-model="parts[i].choices"
                  @update:model-value="onPartsUpdate"
                />
                <ContentFakeDataTypeSelector
                  v-else-if="part.strategy === ContentStrategy.FakeData"
                  v-model="parts[i].fakeDataType"
                  @update:model-value="onPartsUpdate"
                />
                <ContentFixtureElementSelector
                  v-else-if="part.strategy === ContentStrategy.FixtureElement"
                  v-model="parts[i].fixtureElement"
                  :entities="entities"
                  @update:model-value="onPartsUpdate"
                />
              </template>
            </div>
          </div>
        </div>
        <div class="StepDialog-selection" aria-live="polite">
          <SplitStepButton v-if="selection" type="primary" @mousedown.prevent @click="onSplitButtonClicked" />
          <span v-else>{{ adverbDescription }}. Select words in the sentence to turn them into a parameter.</span>
        </div>
        <div v-if="hasSentence" class="StepDialog-preview">
          <span class="StepDialog-previewLabel">Reads as</span>
          <StepSentence :keyword="keywordOf(adverb)" :parts="parts" />
        </div>
      </StepDialogSection>
      <StepDialogSection title="After the sentence" :hint="typeHint">
        <el-radio-group v-model="type" aria-label="What follows the sentence">
          <el-radio-button :value="StepParamType.None">Nothing</el-radio-button>
          <el-radio-button :value="StepParamType.Multiline">A paragraph</el-radio-button>
          <el-radio-button :value="StepParamType.Table">A data table</el-radio-button>
        </el-radio-group>
        <div v-if="type === StepParamType.Table" class="StepDialog-template">
          <template v-if="stepParamTemplate === null">
            <p class="StepDialog-templateHint">
              Without a template, each scenario draws its own table. A template fixes the columns and how each is filled.
            </p>
            <el-button size="small" @click="onStepParamTemplateRequest">Add a column template</el-button>
          </template>
          <TableParamTemplate v-else v-model="stepParamTemplate" :entities="entities" />
        </div>
      </StepDialogSection>
      <StepDialogSection title="Tags" hint="Tags help filter the steps library.">
        <TagsSelector v-model="tags" :project="project" />
      </StepDialogSection>
      <template #footer>
        <div class="StepDialog-footer">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button
            type="primary"
            :loading="!isSubmitEnabled"
            :disabled="!hasSentence || !fixtureElementsChosen"
            @click.stop="onSubmit"
          >
            Create step
          </el-button>
        </div>
      </template>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { CloseBold } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import { keywordOf } from '~/helpers/stepLibrary'
import { toStepPartInput, toStepTableColumns } from '~/helpers/stepInputs'
import {
  ContentStrategy,
  StepParamType,
  type StepPart,
  StepPartType,
  StepType,
  type TableStepParamTemplate,
  type Tag
} from '~/types'

interface InputSelection {
  inputId: number
  boundaries: {
    start: number
    end: number
  },
}

type FocusableInput = { focus: () => void }

const props = defineProps<{
  modelValue: boolean,
  project: { id: string },
  initialSentence?: string
}>()
const { $ketal } = useNuxtApp()
const featureFixtures = useFeatureFixtures()

const emit = defineEmits(['update:modelValue', 'created'])

const adverbs = [StepType.Given, StepType.When, StepType.Then]
const adverb = ref(StepType.Given)
const parts = ref<StepPart[]>([
  {
    id: uuidv4(),
    type: StepPartType.Sentence,
    priority: 0,
    content: '',
  }
])
const selection = ref<InputSelection>()
const type = ref(StepParamType.None)
const stepParamTemplate = ref<TableStepParamTemplate | null>(null)
const tags = ref<Tag[]>([])
const isSubmitEnabled = ref(true)
let firstInput: FocusableInput | null = null

const hasSentence = computed(() => parts.value.every((part) => part.content.trim() !== ''))

const onOpen = () => {
  if (props.initialSentence && parts.value.length === 1 && parts.value[0].content.trim() === '') {
    parts.value[0].content = props.initialSentence
  }

  nextTick(() => firstInput?.focus())
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}

const onContentSelected = (i: number, { target }: { target: HTMLInputElement }) => {
  if (parts.value[i].type === StepPartType.Param) {
    return
  }

  selection.value = {
    inputId: i,
    boundaries: {
      start: target.selectionStart ?? 0,
      end: target.selectionEnd ?? 0,
    },
  }
}

const onSplitButtonClicked = () => {
  if (!selection.value) {
    return
  }

  const value = parts.value[selection.value?.inputId].content

  const before = value.substring(0, selection.value?.boundaries.start).trim()
  const selected = value.substring(selection.value?.boundaries.start, selection.value?.boundaries.end).trim()
  const after = value.substring(selection.value?.boundaries.end).trim()

  const newParts = [...parts.value]

  if (after !== '') {
    newParts.splice(selection.value?.inputId + 1, 0, {
      id: uuidv4(),
      type: StepPartType.Sentence,
      priority: 0,
      content: after,
      choices: null
    })
  }
  newParts.splice(selection.value?.inputId + 1, 0, {
    id: uuidv4(),
    type: StepPartType.Param,
    priority: selection.value?.inputId + 1,
    content: selected,
    strategy: ContentStrategy.Free,
    choices: null
  })
  if (before !== '') {
    newParts.splice(selection.value?.inputId + 1, 0, {
      id: uuidv4(),
      type: StepPartType.Sentence,
      priority: 0,
      content: before,
      choices: null
    })
  }
  newParts.splice(selection.value?.inputId ?? 0, 1)
  selection.value = undefined
  parts.value = newParts
}

const onPotentialSelectionEnd = ({ target }: FocusEvent | KeyboardEvent | Event) => {
  const input = target as HTMLInputElement

  window.setTimeout(() => {
    if (input.selectionStart === input.selectionEnd) {
      selection.value = undefined
    }
  }, 50)
}

const onInputCleared = (i: number) => {
  const newParts = [...parts.value]

  if (newParts[i].type === StepPartType.Sentence) {
    if (newParts.length === 1) {
      newParts[0].content = ''
      return
    }

    newParts.splice(i, 1)

    return
  }

  let fullContent = ''
  const elementToReplace = i > 0 ? i - 1 : 0
  let amountToDelete = 1
  if (i > 0) {
    fullContent += newParts[i - 1].content + ' '
    amountToDelete++
  }
  fullContent += newParts[i].content
  if (i < newParts.length - 1) {
    fullContent += ' ' + newParts[i + 1].content
    amountToDelete++
  }

  newParts.splice(elementToReplace, amountToDelete, {
    id: uuidv4(),
    type: StepPartType.Sentence,
    content: fullContent,
    priority: 0,
    choices: null
  })

  parts.value = newParts
}

const onPartsUpdate = () => {
  parts.value = parts.value.map((part, i) => ({ ...part, priority: i }))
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
  (stepParamTemplate.value ?? []).every((column) => column.strategy !== ContentStrategy.FixtureElement || !!column.fixtureElement)
)

const onStepParamTemplateRequest = () => {
  if (type.value === StepParamType.Table) {
    stepParamTemplate.value = [{
      header: '',
      strategy: ContentStrategy.Free
    }]
  }
}

const onSubmit = async () => {
  try {
    isSubmitEnabled.value = false
    await $ketal.createStep({
      projectId: props.project.id,
      type: adverb.value,
      extraParamType: type.value,
      parts: parts.value.map((part) => toStepPartInput(part, false)),
      tagIds: tags.value.map((tag) => tag.id),
      extraParamTemplate: toStepTableColumns(stepParamTemplate.value),
    })

    ElNotification({
      title: 'Step created',
      message: 'The step is now in the steps library',
      type: 'success',
    })

    emit('created')
    parts.value = [
      {
        id: uuidv4(),
        type: StepPartType.Sentence,
        priority: 0,
        content: '',
        choices: null
      },
    ]
    adverb.value = StepType.Given
    type.value = StepParamType.None
    selection.value = undefined
    tags.value = []
    stepParamTemplate.value = null
    isSubmitEnabled.value = true
    emit('update:modelValue', false)
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'The step could not be created',
      type: 'error',
    })
  } finally {
    isSubmitEnabled.value = true
  }
}

const adverbDescription = computed(() => {
  if (adverb.value === StepType.Given) {
    return 'A Given step sets a context'
  }

  if (adverb.value === StepType.When) {
    return 'A When step describes an action'
  }

  return 'A Then step describes an expected outcome'
})

const adverbPlaceholder = computed(() => {
  if (adverb.value === StepType.Given) {
    return 'the patient has a visit booked'
  }

  if (adverb.value === StepType.When) {
    return 'the patient cancels the visit'
  }

  return 'the visit is cancelled'
})

const typeHint = computed(() => {
  if (type.value === StepParamType.Multiline) {
    return 'Each scenario writes a free text or a JSON document under the sentence.'
  }

  if (type.value === StepParamType.Table) {
    return 'Each scenario fills a table of rows under the sentence.'
  }

  return 'The sentence and its parameters say everything.'
})
</script>

