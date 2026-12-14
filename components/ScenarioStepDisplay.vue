<template>
  <div class="ScenarioStepDisplay">
    <span class="ScenarioStepDisplay-adverb">{{ adverb }}</span>
    <template v-for="(part, i) in parts" :key="i">
      <span v-if="part.fixtureName" class="ScenarioStepDisplay-part">
        <FixtureValueDisplay :name="part.fixtureName" :value="part.content" />
      </span>
      <span v-else :class="['ScenarioStepDisplay-part', 'ScenarioStepDisplay-part--' + part.type]">{{ part.content }}</span>
    </template>
    <div v-if="step.step?.extraParamType === StepParamType.Multiline" class="ScenarioStepDisplay-extraParam--multiline">
      <vueJsonPretty v-if="isExtraParamJson" :data="JSON.parse(extraParamValue.content)" showLength />
      <div v-else v-for="line in (extraParamValue.content as string).split('\n')">
        {{ line }}
      </div>
    </div>
    <TableStepParamDisplay v-else-if="isTableStepParam(extraParamValue)" :param="extraParamValue" />
  </div>
</template>

<script setup lang="ts">
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import isJson from '~/helpers/isJson'
import { isInlineStepParam, isTableStepParam, type ScenarioStep, StepParamType, StepPartType } from '~/types'

const props = defineProps<{
  step: ScenarioStep
}>()

const featureFixtures = useFeatureFixtures()

const adverb = computed(() => props.step.adverb.charAt(0).toUpperCase() + props.step.adverb.slice(1).toLowerCase())

const parts = computed(() => props.step.step?.parts.map((part) => {
  if (part.type === StepPartType.Sentence) {
    return {
      type: StepPartType.Sentence,
      content: part.content,
      fixtureName: null
    }
  }

  const param = props.step.params.filter(isInlineStepParam).find((candidate) => candidate.stepPart.id === part.id)

  return {
    type: StepPartType.Param,
    content: param?.content || '',
    fixtureName: param?.fixtureId ? featureFixtures?.nameOf(param.fixtureId) ?? 'Fixture' : null
  }
}))

const extraParamValue = computed(() => props.step.params.find(p => !isInlineStepParam(p)))

const isExtraParamJson = computed(() => props.step.step?.extraParamType === StepParamType.Multiline && isJson(extraParamValue.value.content))
</script>

<style scoped>
.ScenarioStepDisplay {
  margin: 0.7rem;
}

.ScenarioStepDisplay-adverb {
  font-weight: bold;
}

.ScenarioStepDisplay-part--param {
  color: var(--el-color-primary-light-5);
  font-weight: bold;
}

.ScenarioStepDisplay-adverb, .ScenarioStepDisplay-part {
  display: inline-block;
  margin-right: 0.3rem;
}

.ScenarioStepDisplay-extraParam--multiline {
  background-color: var(--el-fill-color);
  min-height: 75px;
  padding: 0.5rem;
  color: var(--el-text-color-regular);
  font-size: 0.8rem;
  border-radius: 0.4rem;
}
</style>
