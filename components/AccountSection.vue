<template>
  <section class="AccountSection" :aria-labelledby="titleId">
    <div class="AccountSection-header">
      <div>
        <h2 :id="titleId">{{ title }}</h2>
        <p v-if="description" class="AccountSection-description">
          {{ description }}
        </p>
      </div>
      <div v-if="$slots.action" class="AccountSection-action">
        <slot name="action" />
      </div>
    </div>
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{
  description?: string
  title: string
}>()

const titleId = useId()
</script>

<style>
.AccountSection + .AccountSection {
  border-top: 1px solid var(--el-border-color);
  margin-top: 2.5rem;
  padding-top: 2rem;
}

.AccountSection-header {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  justify-content: space-between;
}

.AccountSection-header h2 {
  font-size: 1.375rem;
  line-height: 1.3;
  padding: 0 0 0.375rem;
}

.AccountSection-description {
  color: var(--el-text-color-regular);
  line-height: 1.5;
  margin: 0;
  max-width: 70ch;
}

.AccountSection-form {
  display: grid;
  gap: 1.125rem;
  margin-top: 1.5rem;
  max-width: 26rem;
}

.AccountSection-formActions {
  margin-top: 0.375rem;
}
</style>
