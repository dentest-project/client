<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Create a folder" width="min(30rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <el-form label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="Folder name">
          <el-input v-model="name" autofocus required clearable />
        </el-form-item>
        <div class="DialogActions">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button type="primary" native-type="submit">Create folder</el-button>
        </div>
      </el-form>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { CreateFolderErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import type { PathListItemOutput } from '~/api/ketal'

const props = defineProps<{
  modelValue: boolean,
  folder: PathListItemOutput
}>()
const { $ketal } = useNuxtApp()

const emit = defineEmits(['created', 'update:modelValue'])

const name = ref('')

const onSubmit = async () => {
  if (name.value.trim() === '') {
    return
  }

  try {
    await $ketal.createFolder({
      parentFolderId: props.folder.id,
      name: name.value,
    })

    ElNotification({
      title: 'Folder created',
      message: 'The folder has been successfully created',
      type: 'success',
    })

    emit('created')
    emit('update:modelValue', false)

    name.value = ''
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === CreateFolderErrorCode.FolderAlreadyExists) {
      ElNotification({
        title: 'Already taken',
        message: 'The folder name already exists',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while creating the folder',
        type: 'error',
      })
    }
  }
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}
</script>
