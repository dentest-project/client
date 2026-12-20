<template>
  <p v-if="items.length > 0" class="ProjectStageGaps">
    <span class="ProjectStageGaps-label">{{ label }}</span>
    <template v-for="(item, index) in visibleItems" :key="item.to">
      <NuxtLink :to="item.to">{{ item.text }}</NuxtLink
      ><span v-if="index < visibleItems.length - 1" aria-hidden="true">, </span>
    </template>
    <button
      v-if="hiddenCount > 0"
      type="button"
      class="ProjectStageGaps-more"
      @click="expanded = true"
    >
      and {{ hiddenCount }} more
    </button>
  </p>
</template>

<script setup lang="ts">
const LIMIT = 6

const props = defineProps<{
  label: string
  items: Array<{ text: string; to: string }>
}>()

const expanded = ref(false)

const visibleItems = computed(() =>
  expanded.value ? props.items : props.items.slice(0, LIMIT),
)
const hiddenCount = computed(
  () => props.items.length - visibleItems.value.length,
)
</script>

<style scoped>
.ProjectStageGaps {
  color: var(--el-text-color-regular);
  line-height: 1.55;
  margin-top: 0.375rem;
  max-width: 72ch;
}

.ProjectStageGaps-label {
  color: var(--el-text-color-secondary);
  margin-right: 0.375rem;
}

.ProjectStageGaps-more {
  background: none;
  border: 0;
  border-radius: var(--el-border-radius-small);
  color: var(--el-color-primary);
  cursor: pointer;
  font: inherit;
  margin-left: 0.375rem;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.ProjectStageGaps-more:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}
</style>
