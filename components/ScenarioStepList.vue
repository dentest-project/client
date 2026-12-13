<template>
  <SlickList
    v-if="mode === Mode.Edit"
    :list="steps"
    useDragHandle
    @update:list="onReordered"
  >
    <SlickItem v-for="(step, i) in steps" :key="step.id" :index="i">
      <ScenarioStepForm :scenario-step="step" @delete="() => onDelete(step)" />
    </SlickItem>
  </SlickList>
  <ScenarioStepDisplay
    v-else
    v-for="(step) in steps"
    :step="step"
  />
</template>

<script setup lang="ts">
import { useFeatureEditor } from '~/helpers/featureEditor'
import { Mode, type ScenarioStep } from '~/types'

const props = defineProps<{
  steps: ScenarioStep[],
  mode: Mode
}>()

const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()

const movedStepOf = (reordered: ScenarioStep[]): { step: ScenarioStep, position: number } | null => {
  const first = reordered.findIndex((step, i) => step.id !== props.steps[i]?.id)

  if (first === -1) {
    return null
  }

  if (reordered[first].id === props.steps[first + 1]?.id) {
    const step = props.steps[first]

    return { step, position: reordered.findIndex((candidate) => candidate.id === step.id) }
  }

  return { step: reordered[first], position: first }
}

const onReordered = (reordered: ScenarioStep[]) => {
  const moved = movedStepOf(reordered)

  if (!moved) {
    return
  }

  editor.apply((featureId) => $ketal.moveStepInScenario({
    featureId,
    scenarioStepId: moved.step.id,
    position: moved.position,
  }))
}

const onDelete = (step: ScenarioStep) => {
  editor.apply((featureId) => $ketal.removeStepFromScenario({ featureId, scenarioStepId: step.id }))
}
</script>
