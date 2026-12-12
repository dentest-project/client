<template>
  <client-only>
    <el-dialog :model-value="modelValue" @update:model-value="onDialogStatusChanged" title="Create a feature">
      <form @submit.prevent="onSubmit">
        <el-input v-model="title" placeholder="Feature title" autofocus required clearable />
        <el-input type="submit" value="Create feature" />
      </form>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { CreateFeatureErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import type { PathListItemOutput } from '~/api/ketal'

const props = defineProps<{
  modelValue: boolean,
  folder: PathListItemOutput
}>()
const { $ketal } = useNuxtApp()

const emit = defineEmits(['created', 'update:modelValue'])

const title = ref('')

const onSubmit = async () => {
  if (title.value.trim() === '') {
    return
  }

  try {
    await $ketal.createFeature({
      folderId: props.folder.id,
      title: title.value,
    })

    ElNotification({
      title: 'Feature created',
      message: 'The feature has been successfully created',
      type: 'success',
    })

    emit('created')
    emit('update:modelValue', false)

    title.value = ''
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === CreateFeatureErrorCode.FeatureAlreadyExists) {
      ElNotification({
        title: 'Already taken',
        message: 'The feature name already exists',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while creating the feature',
        type: 'error',
      })
    }
  }
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}
</script>

<style scoped>
.el-input {
  margin: 0.5rem;
}
</style>
