<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Create a tag" width="min(30rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <el-form label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="Tag name">
          <el-input v-model="name" class="CreateTagDialog-input" :style="{ backgroundColor: color, color: blackOrWhite(color) }" autofocus>
            <template #prepend>
              <el-color-picker v-model="color" aria-label="Tag colour" />
            </template>
          </el-input>
        </el-form-item>
        <div class="DialogActions">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button type="primary" native-type="submit">Create tag</el-button>
        </div>
      </el-form>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { blackOrWhite } from '~/helpers/blackOrWhite'

const props = defineProps<{
  modelValue: boolean,
  initialTagName: string,
  project: { id: string }
}>()
const { $ketal } = useNuxtApp()

const color = ref('#AA00AA')
const name = ref(props.initialTagName)

const emit = defineEmits(['update:modelValue', 'created'])

const onSubmit = async () => {
  try {
    const createdTag = await $ketal.createTag({
      projectId: props.project.id,
      name: name.value,
      color: color.value,
    })

    emit('created', createdTag)
    reset()

    ElNotification({
      title: 'Tag created',
      message: 'The tag has been successfully created',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while creating the tag',
      type: 'error',
    })
  }
}

const reset = () => {
  color.value = '#AA00AA'
  name.value = ''
}

const onDialogStatusChanged = (e: boolean) => {
  if (e) {
    reset()
  }

  emit('update:modelValue', e)
}

watch(props, () => {
  if (props.modelValue) {
    name.value = props.initialTagName
  }
})
</script>

<style>
.CreateTagDialog-input input,
.CreateTagDialog-input .el-input__wrapper {
  background-color: inherit;
  color: inherit;
}

.CreateTagDialog-input .el-input-group__prepend {
  padding: 0 0.5rem;
}
</style>
