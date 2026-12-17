<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Get pull token" width="min(35rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <p class="GetPullTokenDialog-description">
        As a developer, use this token to pull features alongside your code, as Gherkin files. You can use it with the Dentest CLI,
        or with the IDE plugin.
      </p>
      <el-input class="GetPullTokenDialog-token" :model-value="token" readonly aria-label="Pull token" />
      <div class="DialogActions">
        <RegenerateTokenButton @click="onRefresh" />
        <CopyButton type="primary" @click="onCopy" />
      </div>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'

const props = defineProps<{
  modelValue: boolean,
  project: { id: string }
}>()
const { $ketal } = useNuxtApp()

const emit = defineEmits(['update:modelValue'])

const token = ref((await $ketal.revealMyPullToken({ projectId: props.project.id })).token)

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}

const onCopy = async () => {
  try {
    await navigator.clipboard.writeText(token.value)

    ElNotification({
      title: 'Token copied',
      message: 'The pull token has been successfully copied to your clipboard',
      type: 'success',
    })
  } catch (err) {
    ElNotification({
      title: 'Failed to copy',
      message: 'An error occurred while copying the token to the clipboard',
      type: 'error',
    })
  }
}

const onRefresh = async () => {
  token.value = (await $ketal.regenerateMyPullToken({ projectId: props.project.id })).token
}
</script>

<style scoped>
.GetPullTokenDialog-description {
  color: var(--el-text-color-regular);
  margin: 0 0 1rem;
}

.GetPullTokenDialog-token {
  width: 100%;
}
</style>
