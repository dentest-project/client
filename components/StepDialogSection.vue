<template>
  <section class="StepDialogSection">
    <h3 class="StepDialogSection-title">{{ title }}</h3>
    <p v-if="hint" class="StepDialogSection-hint">{{ hint }}</p>
    <div class="StepDialogSection-content">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  hint?: string
}>()
</script>

<style>
.StepDialogSection + .StepDialogSection {
  border-top: 1px solid var(--el-border-color-lighter);
  margin-top: 1.25rem;
  padding-top: 1.125rem;
}

.StepDialogSection-title {
  color: var(--el-text-color-primary);
  font-size: 0.9375rem;
  line-height: 1.3;
  margin: 0;
}

.StepDialogSection-hint {
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  line-height: 1.45;
  margin: 0.25rem 0 0;
  max-width: 68ch;
}

.StepDialogSection-content {
  margin-top: 0.75rem;
}

.StepDialog .el-dialog__body {
  padding-top: 0.5rem;
}

.StepDialog-sentence {
  align-items: flex-start;
  display: flex;
  gap: 0.5rem;
}

.StepDialog-keyword {
  flex-shrink: 0;
  width: 6rem;
}

.StepDialog-keyword--fixed {
  font-weight: 700;
  line-height: 2rem;
  width: auto;
}

.StepDialog-parts {
  align-items: flex-start;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;
}

.StepDialog-part {
  align-content: start;
  display: grid;
  flex: 1 1 11rem;
  gap: 0.25rem;
  min-width: 0;
}

.StepDialog-part--param {
  flex: 0 1 12rem;
}

.StepDialog-part .el-input,
.StepDialog-part .el-input input,
.StepDialog-part .el-select {
  width: 100%;
}

.StepDialog-part--param .el-input__wrapper {
  background-color: var(--el-color-primary-light-9);
  box-shadow: 0 0 0 1px var(--el-color-primary-light-5) inset;
}

.StepDialog-part--param > .el-input input {
  color: var(--el-color-primary);
  font-weight: 600;
}

.StepDialog-partLabel {
  color: var(--el-text-color-secondary);
  font-size: 0.75rem;
}

.StepDialog-unparam {
  cursor: pointer;
}

.StepDialog-selection {
  align-items: center;
  color: var(--el-text-color-secondary);
  display: flex;
  font-size: 0.8125rem;
  gap: 0.5rem;
  margin-top: 0.625rem;
  min-height: 1.5rem;
}

.StepDialog-preview {
  background-color: var(--el-fill-color-light);
  border-radius: var(--el-border-radius-base);
  margin-top: 0.75rem;
  padding: 0.5rem 0.75rem;
}

.StepDialog-previewLabel {
  color: var(--el-text-color-secondary);
  display: block;
  font-size: 0.75rem;
}

.StepDialog-template {
  margin-top: 0.75rem;
  overflow-x: auto;
}

.StepDialog-templateHint {
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  margin: 0 0 0.5rem;
}

.StepDialog-footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: flex-end;
}

.StepDialog-footerStart {
  margin-right: auto;
}

@media (max-width: 640px) {
  .StepDialog-sentence {
    flex-direction: column;
  }
}
</style>
