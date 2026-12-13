<template>
  <el-row :gutter="20">
    <ScenarioContent
      v-for="(scenario, i) in scenarios"
      :key="scenario.id"
      :scenario="scenario"
      :can-move-up="i > 0 && !(i === 1 && scenarios[0].type === ScenarioType.Background)"
      :can-move-down="i < scenarios.length - 1 && !(i === 0 && scenario.type === ScenarioType.Background)"
      :can-write="canWrite"
      :can-be-background="i === 0"
      :project="project"
    />
  </el-row>
  <AddScenarioButton v-if="canWrite" @click="onAdd" />
</template>

<script setup lang="ts">
import { useFeatureEditor } from '~/helpers/featureEditor'
import { type Scenario, ScenarioType } from '~/types'

defineProps<{
  scenarios: Scenario[],
  project: { id: string },
  canWrite: boolean
}>()

const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()

const onAdd = () => {
  editor.apply((featureId) => $ketal.addScenario({ featureId, title: 'Scenario title' }))
}
</script>
