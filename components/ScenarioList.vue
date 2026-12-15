<template>
  <div class="ScenarioList">
    <ScenarioContent
      v-for="(scenario, i) in scenarios"
      :key="scenario.id"
      :scenario="scenario"
      :can-move-up="i > 0 && !(i === 1 && scenarios[0].type === ScenarioType.Background)"
      :can-move-down="i < scenarios.length - 1 && !(i === 0 && scenario.type === ScenarioType.Background)"
      :can-write="canWrite"
      :can-be-background="i === 0"
      :start-editing="added.has(scenario.id)"
      :project="project"
    />
    <div v-if="scenarios.length === 0" class="ScenarioList-empty">
      <p class="ScenarioList-emptyTitle">No scenario yet</p>
      <p v-if="canWrite">
        A scenario is one example of the feature: a context, an action and the outcome you expect.
      </p>
      <p v-else>This feature has not been described yet.</p>
    </div>
    <div v-if="canWrite" class="ScenarioList-actions">
      <el-button type="primary" :loading="adding" @click="onAdd">
        <el-icon v-if="!adding"><Plus /></el-icon>
        <span>Add a scenario</span>
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { useFeatureEditor } from '~/helpers/featureEditor'
import { type Scenario, ScenarioType } from '~/types'

const props = defineProps<{
  scenarios: Scenario[],
  project: { id: string },
  canWrite: boolean
}>()

const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()

const added = ref(new Set<string>())
const adding = ref(false)

const onAdd = async () => {
  if (adding.value) {
    return
  }

  const known = new Set(props.scenarios.map((scenario) => scenario.id))

  adding.value = true
  await editor.apply((featureId) => $ketal.addScenario({ featureId, title: '' }))
  await nextTick()
  adding.value = false

  const created = props.scenarios.filter((scenario) => !known.has(scenario.id))

  if (created.length === 1) {
    added.value.add(created[0].id)
  }
}
</script>

<style scoped>
.ScenarioList {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr);
}

.ScenarioList-empty {
  border: 1px dashed var(--el-border-color);
  border-radius: 0.75rem;
  color: var(--el-text-color-regular);
  line-height: 1.5;
  padding: 1.5rem;
}

.ScenarioList-empty p {
  margin: 0;
  max-width: 60ch;
}

.ScenarioList-emptyTitle {
  color: var(--el-text-color-primary);
  font-weight: 700;
  padding-bottom: 0.25rem;
}

.ScenarioList-actions .el-icon {
  margin-right: 0.4rem;
}
</style>
