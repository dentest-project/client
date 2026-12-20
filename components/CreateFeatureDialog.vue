<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Create a feature" width="min(30rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <el-form label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="Feature title">
          <el-input v-model="title" autofocus required clearable />
        </el-form-item>
        <div class="DialogActions">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button type="primary" native-type="submit">Create feature</el-button>
        </div>
      </el-form>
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
    const feature = await $ketal.createFeature({
      folderId: props.folder.id,
      title: title.value,
    })

    ElNotification({
      title: 'Feature created',
      message: 'The feature has been successfully created',
      type: 'success',
    })

    emit('created', feature)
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
