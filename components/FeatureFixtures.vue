<template>
  <component
    :is="embedded ? 'div' : 'section'"
    v-if="embedded ? (tables.length > 0 || editing) : (canWrite || tables.length > 0)"
    :class="['FeatureFixtures', embedded ? 'FeatureFixtures--embedded' : 'FeatureFixtures--alone StepDropZone', highlighted && 'StepDropZone--highlighted']"
    :aria-label="embedded ? undefined : 'Background'"
    @dragenter.prevent="() => {}"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <h2 v-if="!embedded" class="FeatureFixtures-chip">Background</h2>
    <div v-for="(table, i) in tables" :key="table.entity.id" class="FeatureFixtures-group">
      <p class="FeatureFixtures-sentence">
        <span class="FeatureFixtures-adverb">{{ i === 0 ? 'Given' : 'And' }}</span>
        <span>{{ table.sentence }}</span>
      </p>
      <div class="FeatureFixtures-scroll" tabindex="0" role="region" :aria-label="`${table.entity.name} fixtures used`">
        <table class="FeatureFixtures-table">
          <thead>
            <tr>
              <th scope="col">{{ table.entity.name }}</th>
              <th v-for="column in table.columns" :key="column.id" scope="col">{{ column.name }}</th>
              <th v-if="editing" class="FeatureFixtures-actions" />
            </tr>
          </thead>
          <tbody>
            <tr v-for="fixture in table.fixtures" :key="fixture.id">
              <th scope="row">
                <NuxtLink :to="$routes.projectFixture(project, fixture.id)" class="FeatureFixtures-fixture" @click.stop>{{ fixture.name }}</NuxtLink>
              </th>
              <td v-for="(value, j) in fixture.values" :key="table.columns[j]?.id ?? j" :title="value || undefined">
                <span v-if="value">{{ value }}</span>
                <span v-else class="FeatureFixtures-none">—</span>
              </td>
              <td v-if="editing" class="FeatureFixtures-actions">
                <el-button
                  size="small"
                  text
                  :title="`Stop using ${fixture.name}`"
                  :aria-label="`Stop using ${fixture.name}`"
                  @click.stop="onStop(fixture.id)"
                >
                  <el-icon><Close /></el-icon>
                </el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div v-if="editing" class="FeatureFixtures-use" @click.stop>
      <el-select
        v-if="available.length > 0"
        class="FeatureFixtures-add"
        :model-value="null"
        placeholder="Use a fixture: search by name"
        aria-label="Use a fixture"
        filterable
        @update:model-value="onUse"
      >
        <template #prefix><el-icon><Plus /></el-icon></template>
        <el-option-group v-for="group in available" :key="group.entity.id" :label="group.entity.name">
          <el-option v-for="fixture in group.fixtures" :key="fixture.id" :label="fixture.name" :value="fixture.id" />
        </el-option-group>
      </el-select>
      <p v-if="tables.length === 0" class="FeatureFixtures-description">
        <template v-if="available.length > 0">
          Steps and fixtures added here run before every scenario.
        </template>
        <template v-else>
          This project has no fixture yet.
          <NuxtLink :to="$routes.projectFixtures(project)">Create fixtures in the domain model</NuxtLink>
          to use them here.
        </template>
      </p>
    </div>
    <div v-if="!embedded && editing" class="FeatureFixtures-steps" @click.stop>
      <ScenarioStepPicker @pick="onStepPicked" />
      <span class="FeatureFixtures-hint">or drag one from the library</span>
      <FeaturesWithBackgroundSelector :project="project" @update:model-value="onBackgroundCopied" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { Close, Plus } from '@element-plus/icons-vue'
import type { FeatureFixtureTableOutput, FeatureSummaryOutput, KetalProject } from '~/api/ketal'
import { useFeatureEditor } from '~/helpers/featureEditor'
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import { useStepDropZone } from '~/helpers/stepDropZone'
import type { Step } from '~/types'

const props = withDefaults(defineProps<{
  tables: FeatureFixtureTableOutput[]
  project: KetalProject
  canWrite: boolean
  embedded?: boolean
  editing?: boolean
}>(), {
  embedded: false,
  editing: undefined,
})

const editing = computed(() => props.canWrite && (props.editing ?? true))

const { $ketal, $routes } = useNuxtApp()
const editor = useFeatureEditor()
const featureFixtures = useFeatureFixtures()

const available = computed(() => {
  const fixtures = (featureFixtures?.fixtures.value ?? [])
    .filter((fixture) => !featureFixtures?.usedIds.value.has(fixture.id))

  return (featureFixtures?.entities.value ?? [])
    .map((entity) => ({
      entity,
      fixtures: fixtures
        .filter((fixture) => fixture.entity.id === entity.id)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter((group) => group.fixtures.length > 0)
})

const onUse = (fixtureId: string) => {
  editor.apply((featureId) => $ketal.useFixtureInFeature({ featureId, fixtureId }))
}

const onStop = (fixtureId: string) => {
  editor.apply((featureId) => $ketal.stopUsingFixtureInFeature({ featureId, fixtureId }))
}

const createBackground = async (featureId: string) => {
  const { scenarios } = await $ketal.addScenario({ featureId, title: '' })
  const scenarioId = scenarios[scenarios.length - 1].id

  for (let position = scenarios.length - 1; position > 0; position -= 1) {
    await $ketal.moveScenarioUp({ featureId, scenarioId })
  }

  await $ketal.turnScenarioIntoBackground({ featureId, scenarioId })

  return scenarioId
}

const onStepPicked = (step: Step) => {
  editor.apply(async (featureId) => $ketal.addStepToScenario({
    featureId,
    scenarioId: await createBackground(featureId),
    stepId: step.id,
  }))
}

const onBackgroundCopied = (source?: FeatureSummaryOutput) => {
  if (!source) {
    return
  }

  editor.apply(async (featureId) => $ketal.copyBackgroundFromFeature({
    featureId,
    backgroundId: await createBackground(featureId),
    sourceFeatureId: source.id,
  }))
}

const { highlighted, onDragOver, onDragLeave, onDrop } = useStepDropZone(onStepPicked, () => !props.embedded && editing.value)
</script>

<style scoped>
.FeatureFixtures {
  min-width: 0;
}

.FeatureFixtures--alone {
  background-color: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-light);
  border-radius: 0.75rem;
  margin: 0 0 1rem;
  padding: 1rem 1.25rem 1.25rem;
}

.FeatureFixtures--alone {
  --gherkin-keyword-width: 3.5rem;
  --gherkin-gap: 0.5rem;
}

.FeatureFixtures--embedded {
  margin: 0 0 0.5rem;
}

.FeatureFixtures-chip {
  font-size: 1.125rem;
  line-height: 2rem;
  margin: 0;
  padding: 0;
}

.FeatureFixtures-chip + .FeatureFixtures-use {
  margin-top: 1rem;
}

.FeatureFixtures-use {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-top: 0.75rem;
}

.FeatureFixtures-description {
  color: var(--el-text-color-secondary);
  flex: 1;
  font-size: 0.875rem;
  margin: 0;
  min-width: 14rem;
}

.FeatureFixtures-steps {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-left: calc(var(--gherkin-keyword-width) + var(--gherkin-gap));
  margin-top: 0.75rem;
}

.FeatureFixtures-hint {
  color: var(--el-text-color-secondary);
  font-size: 0.875rem;
}

.FeatureFixtures-add {
  max-width: 28rem;
  width: 100%;
}

.FeatureFixtures--embedded .FeatureFixtures-use {
  margin-left: 2rem;
}

.FeatureFixtures-group + .FeatureFixtures-group {
  margin-top: 0.75rem;
}

.FeatureFixtures-chip + .FeatureFixtures-group {
  margin-top: 0.75rem;
}

.FeatureFixtures-scroll {
  background-color: var(--el-bg-color);
}

.FeatureFixtures-sentence {
  column-gap: var(--gherkin-gap);
  display: grid;
  grid-template-columns: var(--gherkin-keyword-width) minmax(0, 1fr);
  line-height: 1.6;
  margin: 0 0 0.375rem;
}

.FeatureFixtures-adverb {
  font-weight: bold;
  text-align: right;
}

.FeatureFixtures-scroll,
.FeatureFixtures-use {
  margin-left: calc(var(--gherkin-keyword-width) + var(--gherkin-gap));
}

.FeatureFixtures-scroll {
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  overflow-x: auto;
}

.FeatureFixtures-scroll:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 1px;
}

.FeatureFixtures-table {
  border-collapse: collapse;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  min-width: 100%;
}

.FeatureFixtures-table th,
.FeatureFixtures-table td {
  max-width: 18rem;
  overflow: hidden;
  padding: 0.5rem 1rem;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.FeatureFixtures-table thead th {
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color-light);
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  font-weight: 600;
}

.FeatureFixtures-table tbody tr + tr > * {
  border-top: 1px solid var(--el-border-color-lighter);
}

.FeatureFixtures-table .FeatureFixtures-actions {
  padding: 0 0.5rem;
  text-align: right;
  width: 2.5rem;
}

.FeatureFixtures-fixture {
  color: var(--el-color-primary);
  font-weight: 600;
  text-decoration: none;
}

.FeatureFixtures-fixture:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.FeatureFixtures-none {
  color: var(--el-text-color-placeholder);
}

</style>
