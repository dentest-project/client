<template>
  <header class="WorkspaceHeader">
    <div class="WorkspaceHeader-context">
      <template v-for="parent in parents" :key="parent.to">
        <NuxtLink class="WorkspaceHeader-parent" :to="parent.to">{{
          parent.text
        }}</NuxtLink>
        <span class="WorkspaceHeader-separator" aria-hidden="true">/</span>
      </template>
      <component :is="heading ? 'h1' : 'p'" class="WorkspaceHeader-title">
        <NuxtLink :to="to">{{ title }}</NuxtLink>
      </component>
      <el-tag v-if="archived" type="info" disable-transitions>ARCHIVED</el-tag>
    </div>
    <nav class="WorkspaceHeader-tabs" :aria-label="`${title} sections`">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.id"
        :to="tab.to"
        :class="[
          'WorkspaceHeader-tab',
          tab.id === active && 'WorkspaceHeader-tab--active',
        ]"
        :aria-current="tab.id === active ? 'page' : undefined"
      >
        <el-icon><component :is="tab.icon" /></el-icon>
        <span>{{ tab.label }}</span>
        <span
          v-if="tab.count !== undefined && tab.count !== null"
          class="WorkspaceHeader-count"
          >{{ tab.count }}</span
        >
      </NuxtLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

export interface WorkspaceTab {
  id: string
  label: string
  to: string
  icon: Component
  count?: number | null
}

defineProps<{
  title: string
  to: string
  parents?: Array<{ text: string; to: string }>
  tabs: WorkspaceTab[]
  active: string
  heading?: boolean
  archived?: boolean
}>()
</script>

<style scoped>
.WorkspaceHeader {
  margin: -0.25rem 0 1.5rem;
}

.WorkspaceHeader-context {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  margin-bottom: 0.5rem;
}

.WorkspaceHeader-parent,
.WorkspaceHeader-separator {
  color: var(--el-text-color-secondary);
  font-size: 1.25rem;
}

.WorkspaceHeader-parent {
  text-decoration: none;
}

.WorkspaceHeader-parent:hover {
  color: var(--el-text-color-primary);
  text-decoration: underline;
}

.WorkspaceHeader-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
  padding: 0;
}

.WorkspaceHeader-title a {
  color: var(--el-text-color-primary);
  text-decoration: none;
}

.WorkspaceHeader-title a:hover {
  text-decoration: underline;
}

.WorkspaceHeader-context a:focus-visible,
.WorkspaceHeader-tab:focus-visible {
  border-radius: var(--el-border-radius-small);
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.WorkspaceHeader-tabs {
  border-bottom: 1px solid var(--el-border-color-light);
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  scrollbar-width: thin;
}

.WorkspaceHeader-tab {
  align-items: center;
  border-bottom: 2px solid transparent;
  color: var(--el-text-color-regular);
  display: flex;
  flex: none;
  gap: 0.5rem;
  line-height: 1.3;
  margin-bottom: -1px;
  padding: 0.625rem 0.75rem;
  text-decoration: none;
  transition:
    border-color 150ms ease-out,
    color 150ms ease-out;
  white-space: nowrap;
}

.WorkspaceHeader-tab .el-icon {
  font-size: 1.0625rem;
}

.WorkspaceHeader-tab:hover {
  border-bottom-color: var(--el-border-color-darker);
  color: var(--el-text-color-primary);
}

.WorkspaceHeader-tab:focus-visible {
  outline-offset: -2px;
}

.WorkspaceHeader-tab--active,
.WorkspaceHeader-tab--active:hover {
  border-bottom-color: var(--el-color-primary);
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.WorkspaceHeader-tab--active .el-icon {
  color: var(--el-color-primary);
}

.WorkspaceHeader-count {
  background: var(--el-fill-color);
  border-radius: 999px;
  color: var(--el-text-color-regular);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-width: 1.25rem;
  padding: 0.25rem 0.4375rem;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .WorkspaceHeader-tab {
    transition: none;
  }
}
</style>
