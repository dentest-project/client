<template>
  <div class="StepsBank">
    <div class="StepsBank-header">
      <h2 class="StepsBank-title">Steps library</h2>
      <el-button type="primary" size="small" @click="library.create()">
        <el-icon><Plus /></el-icon>
        <span>New step</span>
      </el-button>
    </div>
    <p class="StepsBank-help">
      Drag a step into a scenario to use it. Select a step to change its wording everywhere.
    </p>
    <el-input
      v-model="filterQuery"
      class="StepsBank-search"
      placeholder="Search steps by words or tag"
      aria-label="Search steps"
      clearable
      :prefix-icon="Search"
    />
    <div class="StepsBank-tagsFilters">
      <span class="StepsBank-tagsLabel">Filter by tag</span>
      <StepsTagsFilter v-model="filterTags" :project="project" />
      <el-button v-if="filterTags.length > 0" class="StepsBank-tagsClear" size="small" link @click="filterTags = []">Clear</el-button>
    </div>
    <section v-for="collection in displayedSteps" :key="collection.adverb" class="StepsBank-group">
      <h3 class="StepsBank-groupTitle">
        <button
          type="button"
          class="StepsBank-groupToggle"
          :aria-expanded="!collapsed.has(collection.adverb)"
          @click="toggle(collection.adverb)"
        >
          <el-icon class="StepsBank-groupChevron"><ArrowRight /></el-icon>
          <span>{{ keywordOf(collection.adverb) }}</span>
          <span class="StepsBank-groupCount">{{ collection.steps.length }}</span>
        </button>
      </h3>
      <template v-if="!collapsed.has(collection.adverb)">
        <ul v-if="collection.steps.length > 0" class="StepsBank-steps">
          <li v-for="step in collection.steps" :key="step.id">
            <div
              class="StepsBank-step"
              role="button"
              tabindex="0"
              draggable="true"
              :title="`Drag into a scenario, or select to edit`"
              @click="library.update(step)"
              @keydown.enter.prevent="library.update(step)"
              @keydown.space.prevent="library.update(step)"
              @dragstart.stop="() => moveStep(step)"
              @dragend.stop="stopMovingStep"
            >
              <el-icon class="StepsBank-grip"><Rank /></el-icon>
              <StepSentence class="StepsBank-sentence" :parts="step.parts" :extra-param-type="step.extraParamType" />
            </div>
          </li>
        </ul>
        <p v-else class="StepsBank-empty">
          {{ filtering ? 'No step matches the search.' : collection.empty }}
        </p>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, Plus, Rank, Search } from '@element-plus/icons-vue'
import { keywordOf, stepsMatching, stepTypes, useStepLibrary } from '~/helpers/stepLibrary'
import { useStepStore } from '~/store/step'
import { type Step, StepType, type Tag } from '~/types'

defineProps<{
  project: { id: string }
}>()

const library = useStepLibrary()
const { moveStep, stopMovingStep } = useStepStore()

const collapsed = ref(new Set<StepType>())
const filterQuery = ref('')
const filterTags = ref<Tag[]>([])

const filtering = computed(() => filterQuery.value.trim() !== '' || filterTags.value.length > 0)

const toggle = (type: StepType) => {
  if (collapsed.value.has(type)) {
    collapsed.value.delete(type)
  } else {
    collapsed.value.add(type)
  }
}

const hasFilteredTag = (step: Step) =>
  filterTags.value.length === 0 || step.tags.some((tag) => filterTags.value.some((filtered) => filtered.id === tag.id))

const empties = {
  [StepType.Given]: 'No Given step yet. A Given step sets a context.',
  [StepType.When]: 'No When step yet. A When step describes an action.',
  [StepType.Then]: 'No Then step yet. A Then step describes an expected outcome.',
}

const displayedSteps = computed(() => stepTypes.map((type) => ({
  adverb: type,
  empty: empties[type],
  steps: stepsMatching(library.steps.value.filter((step) => step.type === type && hasFilteredTag(step)), filterQuery.value),
})))
</script>

<style>
.StepsBank-header {
  align-items: center;
  display: flex;
  gap: 0.75rem;
  justify-content: space-between;
}

.StepsBank-header .el-icon {
  margin-right: 0.3rem;
}

.StepsBank-title {
  font-size: 1.125rem;
  line-height: 1.3;
  margin: 0;
  padding: 0;
}

.StepsBank-help {
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
  line-height: 1.45;
  margin: 0.5rem 0 0.875rem;
}

.StepsBank-search.el-input {
  width: 100%;
}

.StepsBank-tagsLabel {
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
  margin-right: 0.125rem;
}

.StepsBank-tagsFilters .TagChip[aria-pressed="true"] {
  box-shadow: 0 0 0 2px var(--el-bg-color), 0 0 0 4px var(--el-color-primary);
}

.StepsBank-tagsFilters {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.625rem;
}

.StepsBank-tagsFilters:not(:has(.el-tag)) {
  display: none;
}

.StepsBank-group {
  margin-top: 1rem;
}

.StepsBank-groupTitle {
  font-size: 0.875rem;
  margin: 0;
}

.StepsBank-groupToggle {
  align-items: center;
  background: none;
  border: 0;
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-primary);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-weight: 700;
  gap: 0.375rem;
  padding: 0.25rem 0.375rem 0.25rem 0;
  width: 100%;
}

.StepsBank-groupToggle:focus-visible,
.StepsBank-step:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 1px;
}

.StepsBank-groupChevron {
  color: var(--el-text-color-secondary);
  transition: transform 150ms ease-out;
}

.StepsBank-groupToggle[aria-expanded="true"] .StepsBank-groupChevron {
  transform: rotate(90deg);
}

.StepsBank-groupCount {
  color: var(--el-text-color-regular);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
}

.StepsBank-steps {
  list-style: none;
  margin: 0.25rem 0 0;
  padding: 0;
}

.StepsBank-step {
  align-items: flex-start;
  border-radius: var(--el-border-radius-base);
  cursor: grab;
  display: flex;
  font-size: 0.875rem;
  gap: 0.375rem;
  padding: 0.3rem 0.375rem 0.3rem 0.125rem;
}

.StepsBank-step:hover {
  background-color: var(--el-fill-color-light);
}

.StepsBank-step:active {
  cursor: grabbing;
}

.StepsBank-grip {
  color: var(--el-text-color-secondary);
  flex-shrink: 0;
  margin-top: 0.3rem;
}

.StepsBank-step:hover .StepsBank-grip {
  color: var(--el-text-color-regular);
}

.StepsBank-sentence {
  flex: 1;
  min-width: 0;
}

.StepsBank-empty {
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
  line-height: 1.45;
  margin: 0.25rem 0 0;
  padding-left: 1.4rem;
}
</style>
