<template>
  <FixtureElementInput
    v-if="modelValue.stepPart.strategy === ContentStrategy.FixtureElement"
    :content="modelValue.content"
    :fixture-id="modelValue.fixtureId"
    :element="modelValue.stepPart.fixtureElement"
    @typed="(v) => onUpdate(v, Delay.Delayed)"
    @picked="onFixturePicked"
  />
  <el-input
    v-else-if="modelValue.stepPart.strategy !== ContentStrategy.Choices"
    :model-value="modelValue.content"
    :placeholder="modelValue.stepPart.content"
    :aria-label="modelValue.stepPart.content"
    @update:model-value="(v) => onUpdate(v, Delay.Delayed)"
  />
  <el-select
    v-else
    :model-value="modelValue.content"
    :placeholder="modelValue.stepPart.content"
    :aria-label="modelValue.stepPart.content"
    @update:model-value="(v) => onUpdate(v, Delay.Delayed)"
  >
    <el-option v-for="choice in sortedChoices" :key="choice" :value="choice" :label="choice" />
  </el-select>
</template>

<script setup lang="ts">
import type { FixtureChoice } from '~/helpers/featureFixtures'
import { type InlineStepParam, ContentStrategy, Delay } from '~/types'

const props = defineProps<{
  modelValue: InlineStepParam
}>()

const emit = defineEmits(['update:modelValue'])

const sortedChoices = computed(() => {
  const choices = props.modelValue.stepPart.choices ?? []

  return [...choices].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
})

const onUpdate = (content: string, delay: Delay) => {
  emit('update:modelValue', {
    ...props.modelValue,
    content,
    fixtureId: null,
  }, delay)
}

const onFixturePicked = (choice: FixtureChoice) => {
  emit('update:modelValue', {
    ...props.modelValue,
    content: choice.value,
    fixtureId: choice.id,
  }, Delay.Instantly)
}
</script>
