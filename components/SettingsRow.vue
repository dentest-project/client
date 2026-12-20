<template>
  <div class="SettingsRow">
    <div class="SettingsRow-text">
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>
    <div class="SettingsRow-action">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<style scoped>
.SettingsRow {
  align-items: center;
  border-bottom: 1px solid var(--el-border-color-light);
  column-gap: 1.5rem;
  display: flex;
  justify-content: space-between;
  padding: 1rem 0;
  row-gap: 0.75rem;
}

.SettingsRow h3 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  padding: 0;
}

.SettingsRow p {
  color: var(--el-text-color-regular);
  line-height: 1.5;
  margin: 0.125rem 0 0;
  max-width: 60ch;
}

.SettingsRow-action {
  flex: none;
}

@media (max-width: 640px) {
  .SettingsRow {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
