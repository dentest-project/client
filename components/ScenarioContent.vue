<template>
  <section
    :class="[
      'ScenarioContent',
      isBackground && 'ScenarioContent--background',
      editing && 'ScenarioContent--editing',
      draggedOver && getMovingStep() && 'ScenarioContent--draggedOver',
    ]"
    :aria-label="isBackground ? 'Background' : (scenario.title || 'Untitled scenario')"
    @dragenter.prevent="() => {}"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <header class="ScenarioContent-header">
      <div class="ScenarioContent-heading">
        <h2 v-if="isBackground" class="ScenarioContent-title">Background</h2>
        <template v-else>
          <span class="ScenarioContent-keyword">{{ scenario.examples ? 'Scenario outline' : 'Scenario' }}</span>
          <EditableSubtitle
            v-if="canWrite"
            v-model="title"
            class="ScenarioContent-title"
            label="Scenario title"
            empty-label="Untitled scenario"
            :start-editing="startEditing && scenario.title === ''"
            @submit="onTitleUpdate"
          />
          <h2 v-else class="ScenarioContent-title">{{ scenario.title || 'Untitled scenario' }}</h2>
        </template>
      </div>
      <div class="ScenarioContent-toolbar">
        <template v-if="canWrite">
          <IconAction v-if="canMoveUp" label="Move up" :icon="Top" @click="onMoveUp" />
          <IconAction v-if="canMoveDown" label="Move down" :icon="Bottom" @click="onMoveDown" />
          <IconAction v-if="!isBackground" label="Duplicate" :icon="CopyDocument" @click="onDuplicate" />
          <IconAction
            v-if="shouldDisplayBackgroundSwitch"
            :label="isBackground ? 'Turn into a scenario' : 'Turn into the background'"
            :icon="Switch"
            @click="onTypeChange"
          />
          <el-dropdown trigger="click" placement="bottom-end" @command="onCommand">
            <el-button class="ScenarioContent-more" size="small" text :aria-label="isBackground ? 'More actions on the background' : 'More actions on this scenario'">
              <el-icon><MoreFilled /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-if="shouldDisplayBackgroundSwitch" command="type">
                  {{ isBackground ? 'Turn into a scenario' : 'Turn into the background' }}
                </el-dropdown-item>
                <el-dropdown-item command="delete" class="ScenarioContent-deleteItem" :divided="shouldDisplayBackgroundSwitch">
                  {{ isBackground ? 'Delete the background' : 'Delete the scenario' }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button v-if="editing" class="ScenarioContent-mode" size="small" type="primary" plain @click="mode = Mode.View">
            <el-icon><Check /></el-icon>
            <span>Done</span>
          </el-button>
          <el-button v-else class="ScenarioContent-mode" size="small" @click="edit">
            <el-icon><EditPen /></el-icon>
            <span>Edit</span>
          </el-button>
        </template>
        <IconAction
          v-if="isBackground"
          :label="minimized ? 'Show the background' : 'Hide the background'"
          :icon="minimized ? ArrowDown : ArrowUp"
          @click="minimized = !minimized"
        />
      </div>
    </header>
    <div v-if="!isBackground && (editing || scenario.tags.length > 0)" class="ScenarioContent-tags">
      <TagsSelector v-if="editing" :project="project" :model-value="scenario.tags" @update:model-value="onTagsUpdate" />
      <TagsList v-else :tags="scenario.tags" />
    </div>
    <div
      v-if="!minimized"
      :class="['ScenarioContent-body', canWrite && !editing && 'ScenarioContent-body--clickable']"
      @click="edit"
    >
      <FeatureFixtures
        v-if="isBackground && featureFixtures"
        :tables="featureFixtures.tables.value"
        :project="(project as KetalProject)"
        :can-write="canWrite"
        :editing="editing"
        embedded
      />
      <ScenarioStepList :steps="scenario.steps" :mode="editing ? Mode.Edit : Mode.View" />
      <p v-if="scenario.steps.length === 0 && !editing && !(isBackground && hasFixtures)" class="ScenarioContent-empty">
        <template v-if="canWrite">
          {{ isBackground ? 'The background has no step yet.' : 'This scenario has no step yet.' }}
          <el-button size="small" type="primary" link @click.stop="edit">Add steps</el-button>
        </template>
        <template v-else>{{ isBackground ? 'The background has no step.' : 'This scenario has no step.' }}</template>
      </p>
      <div v-if="editing" class="ScenarioContent-add">
        <ScenarioStepPicker @pick="onStepPicked" />
        <span class="ScenarioContent-addHint">or drag one from the library</span>
        <FeaturesWithBackgroundSelector
          v-if="isBackground && scenario.steps.length === 0"
          v-model="featuresToCopyBackgroundFrom"
          :project="project"
          @update:model-value="onFeatureWithBackgroundSelected"
        />
      </div>
      <ExamplesContent
        v-if="scenario.examples"
        :mode="editing ? Mode.Edit : Mode.View"
        :model-value="scenario.examples"
        @update:model-value="onExamplesUpdate"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, Bottom, Check, CopyDocument, EditPen, MoreFilled, Switch, Top } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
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
  type Step,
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
  startEditing?: boolean,
  project: { id: string }
}>()

const title = ref(props.scenario.title)
const draggedOver = ref(false)
const mode = ref(props.startEditing && props.canWrite ? Mode.Edit : Mode.View)
const featuresToCopyBackgroundFrom = ref<FeatureSummaryOutput>()
const minimized = ref(false)
const scenarioId = () => props.scenario.id
const isBackground = computed(() => props.scenario.type === ScenarioType.Background)
const editing = computed(() => props.canWrite && mode.value === Mode.Edit)
const hasFixtures = computed(() => (featureFixtures?.tables.value.length ?? 0) > 0)

const edit = () => {
  if (props.canWrite) {
    mode.value = Mode.Edit
    minimized.value = false
  }
}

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

const addStep = (step: Step) => {
  editor.apply((featureId) => $ketal.addStepToScenario({ featureId, scenarioId: scenarioId(), stepId: step.id }))
}

const onDragOver = () => {
  draggedOver.value = true
}

const onDragLeave = (event: DragEvent) => {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
    draggedOver.value = false
  }
}

const onDrop = () => {
  draggedOver.value = false

  const droppedStep = getMovingStep()

  if (droppedStep) {
    addStep(droppedStep)
  }
}

const onStepPicked = (step: Step) => {
  addStep(step)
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

const onDelete = async () => {
  try {
    await ElMessageBox.confirm(
      isBackground.value
        ? 'The background and its steps will be deleted.'
        : `The scenario “${props.scenario.title || 'Untitled scenario'}” and its steps will be deleted.`,
      isBackground.value ? 'Delete the background?' : 'Delete the scenario?',
      { confirmButtonText: 'Delete', cancelButtonText: 'Cancel', type: 'warning', confirmButtonClass: 'el-button--danger' },
    )
  } catch {
    return
  }

  editor.apply((featureId) => $ketal.removeScenario({ featureId, scenarioId: scenarioId() }))
}

const onCommand = (command: string) => {
  if (command === 'type') {
    onTypeChange()
  } else {
    onDelete()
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

const shouldDisplayBackgroundSwitch = computed(() => !props.scenario.examples && props.canBeBackground)

watch(() => props.startEditing, (startEditing) => {
  if (startEditing) {
    edit()
  }
})

watch(() => props.scenario, (newScenario) => {
  title.value = newScenario.title
})
</script>

<style scoped>
.ScenarioContent {
  --gherkin-keyword-width: 3.5rem;
  --gherkin-gap: 0.5rem;
  background-color: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-light);
  border-radius: 0.75rem;
  min-width: 0;
  padding: 1rem 1.25rem 1.25rem;
  transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
}

.ScenarioContent--background {
  background-color: var(--el-fill-color-light);
}

.ScenarioContent--editing {
  border-color: var(--el-color-primary-light-5);
  box-shadow: 0 0 0 3px var(--el-color-primary-light-9);
}

.ScenarioContent--draggedOver {
  border-color: var(--el-color-primary);
  border-style: dashed;
  box-shadow: 0 0 0 3px var(--el-color-primary-light-8);
}

.ScenarioContent-header {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  justify-content: space-between;
}

.ScenarioContent-heading {
  align-items: baseline;
  display: flex;
  flex: 1 1 16rem;
  flex-wrap: wrap;
  gap: 0 0.5rem;
  min-width: 0;
}

.ScenarioContent-keyword {
  color: var(--el-text-color-regular);
  font-size: 1.125rem;
  line-height: 2rem;
  white-space: nowrap;
}

.ScenarioContent-title {
  flex: 1 1 12rem;
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 2rem;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.ScenarioContent-toolbar {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 0.125rem;
}

.ScenarioContent-more.el-button {
  color: var(--el-text-color-regular);
  font-size: 1rem;
  height: 2rem;
  margin: 0;
  padding: 0;
  width: 2rem;
}

.ScenarioContent-mode.el-button {
  margin-left: 0.5rem;
}

.ScenarioContent-mode .el-icon {
  margin-right: 0.35rem;
}

.ScenarioContent-tags {
  margin-top: 0.5rem;
}

.ScenarioContent-tags :deep(.TagsSelector) {
  max-width: 28rem;
}

.ScenarioContent-tags :deep(.tagsList-tag) {
  margin: 0 0.375rem 0 0;
}

.ScenarioContent-body {
  border-radius: var(--el-border-radius-base);
  margin: 0.75rem -0.5rem -0.5rem;
  padding: 0.5rem;
}

.ScenarioContent-body--clickable {
  cursor: pointer;
  transition: background-color 150ms ease-out;
}

.ScenarioContent-body--clickable:hover {
  background-color: var(--el-fill-color-lighter);
}

.ScenarioContent--background .ScenarioContent-body--clickable:hover {
  background-color: var(--el-fill-color);
}

.ScenarioContent-empty {
  align-items: center;
  color: var(--el-text-color-regular);
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  margin: 0;
}

.ScenarioContent-add {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  margin-top: 0.5rem;
  padding-left: 2rem;
}

.ScenarioContent-addHint {
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
}

@media (max-width: 960px) {
  .ScenarioContent-addHint {
    display: none;
  }
}

@media (max-width: 640px) {
  .ScenarioContent {
    --gherkin-keyword-width: 3rem;
    --gherkin-gap: 0.5rem;
    padding: 0.875rem;
  }

  .ScenarioContent-add {
    padding-left: 0;
  }
}
</style>

<style>
.ScenarioContent-deleteItem.el-dropdown-menu__item {
  color: var(--el-color-danger);
}

.ScenarioContent-deleteItem.el-dropdown-menu__item:not(.is-disabled):focus,
.ScenarioContent-deleteItem.el-dropdown-menu__item:not(.is-disabled):hover {
  background-color: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}
</style>
