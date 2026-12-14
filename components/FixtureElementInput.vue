<template>
  <el-autocomplete
    ref="autocomplete"
    :class="['FixtureElementInput', linkedName && 'FixtureElementInput--linked']"
    :model-value="content"
    :fetch-suggestions="suggest"
    :placeholder="placeholder"
    :aria-label="label"
    popper-class="FixtureElementInput-popper"
    value-key="value"
    size="small"
    @focus="typing = false"
    @update:model-value="onTyped"
    @select="onPicked"
  >
    <template v-if="linkedName" #prefix>
      <span class="FixtureElementInput-link" :title="`Follows the fixture ${linkedName}. Type to write your own value instead.`">
        <el-icon><Connection /></el-icon>
        <span class="FixtureElementInput-linkName">{{ linkedName }}</span>
      </span>
    </template>
    <template #default="{ item }">
      <div class="FixtureElementInput-choice">
        <span class="FixtureElementInput-choiceName">{{ item.name }}</span>
        <span :class="['FixtureElementInput-choiceValue', !item.value && 'FixtureElementInput-choiceValue--none']">
          {{ item.value || 'No value' }}
        </span>
        <span v-if="!item.used" class="FixtureElementInput-choiceHint">Adds it to the feature</span>
      </div>
    </template>
  </el-autocomplete>
</template>

<script setup lang="ts">
import { Connection } from '@element-plus/icons-vue'
import { type FixtureChoice, useFeatureFixtures } from '~/helpers/featureFixtures'
import type { FixtureElement } from '~/types'

const props = defineProps<{
  content: string
  fixtureId?: string | null
  element?: FixtureElement | null
}>()

const emit = defineEmits<{
  typed: [content: string]
  picked: [choice: FixtureChoice]
}>()

const featureFixtures = useFeatureFixtures()

const choices = computed(() => props.element && featureFixtures ? featureFixtures.choicesFor(props.element) : [])

const linkedName = computed(() => props.fixtureId ? featureFixtures?.nameOf(props.fixtureId) ?? 'Fixture' : null)

const label = computed(() => (props.element && featureFixtures?.memberLabel(props.element)) || 'Value')

const placeholder = computed(() => choices.value.length > 0 ? 'Pick a fixture or type' : '')

const typing = ref(false)

const suggest = (query: string, show: (matching: FixtureChoice[]) => void) => {
  const typed = typing.value ? query.trim().toLowerCase() : ''

  show(choices.value.filter((choice) =>
    typed === '' ||
    choice.name.toLowerCase().includes(typed) ||
    choice.value.toLowerCase().includes(typed),
  ))
}

const onTyped = (content: string) => {
  typing.value = true
  emit('typed', content)
}

const autocomplete = ref<{ blur: () => void } | null>(null)

const onPicked = (choice: Record<string, unknown>) => {
  typing.value = false
  emit('picked', choice as unknown as FixtureChoice)
  nextTick(() => autocomplete.value?.blur())
}
</script>

<style>
.FixtureElementInput {
  min-width: 11rem;
  vertical-align: middle;
}

.FixtureElementInput--linked .el-input__wrapper {
  background-color: var(--el-color-primary-light-9);
  box-shadow: 0 0 0 1px var(--el-color-primary-light-5) inset;
}

.FixtureElementInput-link {
  align-items: center;
  color: var(--el-color-primary);
  display: inline-flex;
  font-size: 0.75rem;
  font-weight: 600;
  gap: 0.25rem;
  max-width: 8rem;
}

.FixtureElementInput-linkName {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.FixtureElementInput-popper {
  min-width: 16rem;
}

.FixtureElementInput-choice {
  align-items: baseline;
  display: flex;
  gap: 0.75rem;
  line-height: 1.4;
  padding: 0.35rem 0;
}

.FixtureElementInput-choiceName {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.FixtureElementInput-choiceValue {
  color: var(--el-text-color-regular);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.FixtureElementInput-choiceValue--none {
  color: var(--el-text-color-placeholder);
}

.FixtureElementInput-choiceHint {
  color: var(--el-text-color-secondary);
  font-size: 0.75rem;
}
</style>
