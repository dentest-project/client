<template>
  <div
    class="DomainField"
    :class="{ 'DomainField--invalid': !!error }"
    :data-invalid="error ? 'true' : undefined"
  >
    <label v-if="label" :for="fieldId" class="DomainField-label">
      {{ label }}
      <span v-if="optional" class="DomainField-optional">Optional</span>
    </label>
    <slot :id="fieldId" />
    <p v-if="error" class="DomainField-error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="DomainField-hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  error?: string | null,
  hint?: string | null,
  label?: string,
  optional?: boolean
}>()

const fieldId = useId()
</script>

<style>
.DomainField {
  min-width: 0;
}

.DomainField-label {
  color: var(--el-text-color-primary);
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.3;
  margin-bottom: 0.375rem;
}

.DomainField-optional {
  color: var(--el-text-color-secondary);
  font-weight: 400;
  margin-left: 0.375rem;
}

.DomainField-error,
.DomainField-hint {
  font-size: 0.8125rem;
  line-height: 1.4;
  margin: 0.375rem 0 0;
}

.DomainField-error {
  color: var(--el-color-danger);
}

.DomainField-hint {
  color: var(--el-text-color-secondary);
  white-space: pre-line;
}

.DomainField--invalid .el-input__wrapper,
.DomainField--invalid .el-select__wrapper,
.DomainField--invalid .el-textarea__inner {
  box-shadow: 0 0 0 1px var(--el-color-danger) inset;
}

.DomainField .el-input,
.DomainField .el-select,
.DomainField .el-input-number,
.DomainField .el-date-editor.el-input,
.DomainField .el-date-editor.el-input__wrapper {
  width: 100%;
}

.DomainField .el-input-number .el-input__wrapper {
  padding-left: 11px;
  padding-right: 11px;
}

.DomainField .el-input-number .el-input__inner {
  text-align: left;
}
</style>
