<template>
  <el-col
    :class="['ScenarioContent', (draggedOver && getMovingStep() && 'ScenarioContent--draggedOver')]"
    :span="24"
    :sm="24"
    :md="24"
    :lg="scenario.type === ScenarioType.Background ? 24 : 12"
    @dragenter.prevent="() => {}"
    @dragover.prevent="draggedOver = true"
    @dragleave.prevent="draggedOver = false"
    @drop.prevent="onDrop"
  >
    <el-card
      :class="[
        'ScenarioContent-card',
        `ScenarioContent-card--${mode === Mode.View ? 'view' : 'edit'}`,
        scenario.type === ScenarioType.Background && 'ScenarioContent-card--background',
        (canWrite && 'ScenarioContent-card--canWrite')
      ]"
      @click="onScenarioClick"
    >
      <template #header>
        <el-button size="small" class="ScenarioContent-close" v-if="mode === Mode.Edit && canWrite" @click.stop="mode = Mode.View">
          <el-icon>
            <Close />
          </el-icon>
        </el-button>
        <h2 v-if="!canWrite && scenario.type !== ScenarioType.Background">{{ scenario.title }}</h2>
        <EditableSubtitle v-else-if="canWrite && scenario.type !== ScenarioType.Background" label="Scenario title" empty-label="Untitled scenario" v-model="title" @submit="onTitleUpdate" />
        <BackgroundChip v-else class="ScenarioContent-backgroundChip" />
        <div v-if="scenario.type === ScenarioType.Background" class="ScenarioContent-minimizeButtons">
          <MinimizeButton v-if="!minimized" @click.stop="minimize" />
          <ExpandButton v-else @click.stop="expand" />
        </div>
        <div v-if="canWrite" class="ScenarioContent-actions">
          <SwitchToBackgroundButton v-if="shouldDisplayBackgroundSwitch" :current-type="scenario.type" @click.stop="onTypeChange" />
          <MoveUpButton v-if="canMoveUp" @click.stop="onMoveUp" />
          <MoveDownButton v-if="canMoveDown" @click.stop="onMoveDown" />
          <DuplicateButton v-if="scenario.type !== ScenarioType.Background" @click.stop="onDuplicate" />
          <DeleteButton label="Delete" size="small" @deleted="onDelete" />
        </div>
        <div v-if="scenario.type !== ScenarioType.Background" class="ScenarioContent-tags">
          <TagsSelector v-if="canWrite && mode === Mode.Edit" :project="project" :model-value="scenario.tags" @update:model-value="onTagsUpdate" />
          <TagsList v-else :tags="scenario.tags" />
        </div>
      </template>
      <FeatureFixtures
        v-if="scenario.type === ScenarioType.Background && featureFixtures && !minimized"
        :tables="featureFixtures.tables.value"
        :project="(project as KetalProject)"
        :can-write="canWrite"
        :editing="mode === Mode.Edit"
        embedded
      />
      <ScenarioStepList
        v-if="!minimized"
        :steps="scenario.steps"
        :mode="canWrite ? mode : Mode.View"
      />
      <ExamplesContent
        v-if="scenario.examples && !minimized"
        :mode="canWrite ? mode : Mode.View"
        :model-value="scenario.examples"
        @update:model-value="onExamplesUpdate"
      />
      <div v-if="canWrite && scenario.steps.length === 0 && !minimized" class="ScenarioContent-empty">
        <span>To build {{ scenario.type === ScenarioType.Background ? 'the background' : 'a scenario' }}, drag'n'drop steps from the steps bank on the right</span>
        <FeaturesWithBackgroundSelector
          v-if="scenario.type === ScenarioType.Background && mode === Mode.Edit"
          v-model="featuresToCopyBackgroundFrom"
          :project="project"
          @update:model-value="onFeatureWithBackgroundSelected"
        />
      </div>
    </el-card>
  </el-col>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'
import type { FeatureSummaryOutput, KetalProject } from '~/api/ketal'
import FeaturesWithBackgroundSelector from '~/components/FeaturesWithBackgroundSelector.vue'
import { applyTagChanges, useFeatureEditor } from '~/helpers/featureEditor'
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import { examplesInputOf } from '~/helpers/featureScenarios'
import { useStepStore } from '~/store/step'
import {
  Delay,
  Mode,
  type Scenario,
  ScenarioType,
  type Tag
} from '~/types'

const { getMovingStep } = useStepStore()
const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()
const featureFixtures = useFeatureFixtures()

const props = defineProps<{
  scenario: Scenario,
  canMoveUp: boolean,
  canMoveDown: boolean,
  canBeBackground: boolean,
  canWrite: boolean,
  project: { id: string }
}>()

const title = ref(props.scenario.title)
const draggedOver = ref(false)
const mode = ref(Mode.View)
const featuresToCopyBackgroundFrom = ref<FeatureSummaryOutput>()
const minimized = ref(false)
const scenarioId = () => props.scenario.id

const onTitleUpdate = () => {
  if (title.value === props.scenario.title) {
    return
  }

  editor.apply((featureId) => $ketal.renameScenario({ featureId, scenarioId: scenarioId(), title: title.value }))
}

const onTypeChange = () => {
  editor.apply((featureId) => props.scenario.type === ScenarioType.Background
    ? $ketal.turnBackgroundIntoScenario({ featureId, scenarioId: scenarioId() })
    : $ketal.turnScenarioIntoBackground({ featureId, scenarioId: scenarioId() }))
}

const onDrop = () => {
  draggedOver.value = false

  const droppedStep = getMovingStep()

  if (!droppedStep) {
    return
  }

  editor.apply((featureId) => $ketal.addStepToScenario({ featureId, scenarioId: scenarioId(), stepId: droppedStep.id }))
}

const onExamplesUpdate = (examples: Record<string, string[]>, delay: Delay) => {
  const change = (featureId: string) => $ketal.fillExamples({
    featureId,
    scenarioId: scenarioId(),
    examples: examplesInputOf(examples),
  })

  if (delay === Delay.Delayed) {
    editor.applyLater(`examples-${scenarioId()}`, change)
  } else {
    editor.apply(change)
  }
}

const onTagsUpdate = (tags: Tag[]) => {
  applyTagChanges(editor, props.scenario.tags, tags, {
    tag: (featureId, tagId) => $ketal.tagScenario({ featureId, scenarioId: scenarioId(), tagId }),
    untag: (featureId, tagId) => $ketal.untagScenario({ featureId, scenarioId: scenarioId(), tagId }),
  })
}

const onMoveUp = () => {
  editor.apply((featureId) => $ketal.moveScenarioUp({ featureId, scenarioId: scenarioId() }))
}

const onMoveDown = () => {
  editor.apply((featureId) => $ketal.moveScenarioDown({ featureId, scenarioId: scenarioId() }))
}

const onDuplicate = () => {
  editor.apply((featureId) => $ketal.duplicateScenario({ featureId, scenarioId: scenarioId() }))
}

const onDelete = () => {
  editor.apply((featureId) => $ketal.removeScenario({ featureId, scenarioId: scenarioId() }))
}

const onScenarioClick = () => {
  if (props.canWrite && mode.value === Mode.View) {
    mode.value = Mode.Edit
  }
}

const onFeatureWithBackgroundSelected = (source: FeatureSummaryOutput) => {
  featuresToCopyBackgroundFrom.value = undefined

  editor.apply((featureId) => $ketal.copyBackgroundFromFeature({
    featureId,
    backgroundId: scenarioId(),
    sourceFeatureId: source.id,
  }))
}

const minimize = () => {
  minimized.value = true
}

const expand = () => {
  minimized.value = false
}

const shouldDisplayBackgroundSwitch = computed(() => !props.scenario.examples && props.canBeBackground)

watch(() => props.scenario, (newScenario) => {
  title.value = newScenario.title
})
</script>

<style scoped>
.ScenarioContent {
  margin-bottom: 20px;
  position: relative;
}

.ScenarioContent-card--canWrite.ScenarioContent-card--view:hover {
  cursor: pointer;
  background-color: var(--el-fill-color-light);
}

.ScenarioContent-actions {
  margin-top: 0;
}

h2 + .ScenarioContent-actions, .ScenarioContent-backgroundChip + .ScenarioContent-actions {
  margin-top: 1rem;
}

.ScenarioContent-minimizeButtons {
  margin: 1rem 0;
}

.ScenarioContent .ScenarioContent-card--background {
  background-color: rgba(128, 128, 128, 0.2);
}

.ScenarioContent--draggedOver .ScenarioContent-card {
  background-color: var(--el-color-success-light-7);
}

.ScenarioContent-card {
  height: 100%;
  border-radius: 1rem;
}

.ScenarioContent-empty {
  align-items: center;
  color: var(--el-color-info);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  margin-top: 2rem;
}

.ScenarioContent-tags {
  padding-top: 1rem;
}

.ScenarioContent-close {
  position: absolute;
  top: 0.5rem;
  right: 1.2rem;
}
</style>
