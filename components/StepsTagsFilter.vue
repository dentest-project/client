<template>
  <TagChip
    v-for="tag in tags"
    :key="tag.id"
    :tag="tag"
    :outline="!displayTagAsSelected(tag)"
    :hoverable="true"
    role="button"
    tabindex="0"
    :aria-pressed="displayTagAsSelected(tag)"
    @keydown.enter.prevent="() => onTagClicked(tag)"
    @keydown.space.prevent="() => onTagClicked(tag)"
    @click="() => onTagClicked(tag)"
  />
</template>

<script setup lang="ts">
import type { Tag } from '~/types'

const props = defineProps<{
  modelValue: Tag[],
  project: { id: string }
}>()

const { $ketal } = useNuxtApp()

const tags = ref<Tag[]>([])

const emit = defineEmits(['update:modelValue'])

const displayTagAsSelected = (tag: Tag) => {
  return props.modelValue.map(t => t.id).includes(tag.id)
}

const onTagClicked = (tag: Tag) => {
  const selectedIndex = props.modelValue.findIndex(t => t.id === tag.id)

  if (selectedIndex === -1) {
    emit('update:modelValue', [...props.modelValue, tag])
  } else {
    const out = [...props.modelValue]

    out.splice(selectedIndex, 1)
    emit('update:modelValue', out)
  }
}

tags.value = await $ketal.listProjectTags({ projectId: props.project.id })
</script>
