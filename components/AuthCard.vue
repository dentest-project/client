<template>
  <el-main class="Page Page--narrow">
    <el-card class="AuthCard" shadow="never">
      <Logo class="AuthCard-logo" />
      <h1 class="AuthCard-title">{{ title }}</h1>
      <p v-if="description" class="AuthCard-description">{{ description }}</p>
      <slot />
      <div v-if="$slots.footer" class="AuthCard-footer">
        <slot name="footer" />
      </div>
    </el-card>
  </el-main>
</template>

<script setup lang="ts">
defineProps<{
  description?: string
  title: string
}>()
</script>

<style>
.AuthCard.el-card {
  --el-card-padding: 2rem;
}

.AuthCard .AuthCard-logo {
  display: block;
  height: 40px;
  width: 40px;
}

.AuthCard-title {
  font-size: 1.5rem;
  padding: 1rem 0 0.25rem;
}

.AuthCard-description {
  color: var(--el-text-color-regular);
}

.AuthCard .el-form {
  margin-top: 1.25rem;
}

.AuthCard-hint {
  line-height: 1.4;
  margin-top: 0.375rem;
}

.AuthCard-submit.el-button {
  margin-top: 0.25rem;
  white-space: normal;
  width: 100%;
}

.AuthCard-footer {
  border-top: 1px solid var(--el-border-color-lighter);
  color: var(--el-text-color-regular);
  display: grid;
  font-size: 0.875rem;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding-top: 1.25rem;
}

@media (max-width: 640px) {
  .AuthCard.el-card {
    --el-card-padding: 1.25rem;
  }
}
</style>
