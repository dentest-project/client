<template>
  <div class="ScenarioStepDisplay">
    <span class="ScenarioStepDisplay-adverb">{{ adverb }}</span>
    <div class="ScenarioStepDisplay-content">
      <p class="ScenarioStepDisplay-sentence">
        <template v-for="(part, i) in parts" :key="i">
          <FixtureValueDisplay v-if="part.fixtureName" :name="part.fixtureName" :value="part.content" />
          <span v-else-if="part.type === StepPartType.Param && part.content === ''" class="ScenarioStepDisplay-missing">{{ part.name }}</span>
          <span v-else :class="part.type === StepPartType.Param ? 'ScenarioStepDisplay-param' : undefined">{{ part.content }}</span>{{ ' ' }}
        </template>
      </p>
      <div v-if="step.step?.extraParamType === StepParamType.Multiline && extraParamValue" class="ScenarioStepDisplay-multiline">
        <vueJsonPretty v-if="isExtraParamJson" :data="JSON.parse(extraParamValue.content as string)" showLength />
        <pre v-else>{{ extraParamValue.content }}</pre>
      </div>
      <TableStepParamDisplay v-else-if="isTableStepParam(extraParamValue)" class="ScenarioStepDisplay-table" :param="extraParamValue" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import isJson from '~/helpers/isJson'
import { keywordOf } from '~/helpers/stepLibrary'
import { isInlineStepParam, isTableStepParam, type ScenarioStep, StepParamType, StepPartType } from '~/types'

const props = defineProps<{
  step: ScenarioStep
}>()

const featureFixtures = useFeatureFixtures()

const adverb = computed(() => keywordOf(props.step.adverb))

const parts = computed(() => props.step.step?.parts.map((part) => {
  if (part.type === StepPartType.Sentence) {
    return {
      type: StepPartType.Sentence,
      content: part.content,
      name: part.content,
      fixtureName: null
    }
  }

  const param = props.step.params.filter(isInlineStepParam).find((candidate) => candidate.stepPart.id === part.id)

  return {
    type: StepPartType.Param,
    content: param?.content || '',
    name: part.content,
    fixtureName: param?.fixtureId ? featureFixtures?.nameOf(param.fixtureId) ?? 'Fixture' : null
  }
}))

const extraParamValue = computed(() => props.step.params.find(p => !isInlineStepParam(p)))

const isExtraParamJson = computed(() => props.step.step?.extraParamType === StepParamType.Multiline && isJson(extraParamValue.value?.content))
</script>

<style scoped>
.ScenarioStepDisplay {
  column-gap: var(--gherkin-gap, 0.75rem);
  display: grid;
  grid-template-columns: var(--gherkin-keyword-width, 3.5rem) minmax(0, 1fr);
  line-height: 1.5;
  padding: 0.125rem 0;
}

.ScenarioStepDisplay-adverb {
  font-weight: 700;
  text-align: right;
}

.ScenarioStepDisplay-content {
  min-width: 0;
}

.ScenarioStepDisplay-sentence {
  margin: 0;
  overflow-wrap: anywhere;
}

.ScenarioStepDisplay-param {
  background-color: var(--el-color-primary-light-9);
  border-radius: var(--el-border-radius-small);
  color: var(--el-color-primary);
  font-weight: 600;
  padding: 0.05em 0.25em;
}

.ScenarioStepDisplay-missing {
  border: 1px dashed var(--el-color-warning);
  border-radius: var(--el-border-radius-small);
  color: var(--el-color-warning);
  font-size: 0.875em;
  padding: 0 0.35em;
}

.ScenarioStepDisplay-multiline {
  background-color: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
  margin: 0.25rem 0 0.375rem;
  max-width: 100%;
  overflow-x: auto;
  padding: 0.625rem 0.875rem;
  width: fit-content;
  min-width: min(24rem, 100%);
}

.ScenarioStepDisplay-multiline pre {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  margin: 0;
  white-space: pre-wrap;
}

.ScenarioStepDisplay-table {
  margin: 0.25rem 0 0.375rem;
}
</style>
