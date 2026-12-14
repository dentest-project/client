<template>
  <div class="DomainFormActions">
    <el-alert
      v-if="messages.length > 0"
      class="DomainFormActions-messages"
      :closable="false"
      show-icon
      title="This could not be saved"
      type="error"
    >
      <ul class="DomainFormActions-messageList">
        <li v-for="message in messages" :key="message">{{ message }}</li>
      </ul>
    </el-alert>
    <div class="DomainFormActions-bar">
      <el-button type="primary" :loading="saving" @click="$emit('save')">
        {{ saveLabel }}
      </el-button>
      <p v-if="problemCount > 0" class="DomainFormActions-problems" role="alert">
        <el-icon><WarningFilled /></el-icon>
        <span>{{ problemLabel }}</span>
        <el-button link type="danger" @click="$emit('show-problem')">Show me</el-button>
      </p>
      <p v-else-if="hint" class="DomainFormActions-hint">{{ hint }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'

const props = defineProps<{
  hint?: string,
  messages: string[],
  problemCount: number,
  saveLabel: string,
  saving?: boolean
}>()

defineEmits<{
  save: [],
  'show-problem': []
}>()

const problemLabel = computed(() => props.problemCount === 1
  ? 'One field needs your attention before saving.'
  : `${props.problemCount} fields need your attention before saving.`)
</script>

<style scoped>
.DomainFormActions {
  background: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color-light);
  bottom: 0;
  margin-top: 2.5rem;
  padding: 0.875rem 0;
  position: sticky;
  z-index: 5;
}

html.light .DomainFormActions {
  background: #EEEEEE;
}

.DomainFormActions-bar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
}

.DomainFormActions-hint,
.DomainFormActions-problems {
  font-size: 0.875rem;
  margin: 0;
}

.DomainFormActions-hint {
  color: var(--el-text-color-secondary);
}

.DomainFormActions-messages {
  margin-bottom: 0.875rem;
}

.DomainFormActions-messageList {
  margin: 0.25rem 0 0;
  padding-left: 1.1rem;
}

.DomainFormActions-problems {
  align-items: center;
  color: var(--el-color-danger);
  display: flex;
  gap: 0.375rem;
}
</style>
