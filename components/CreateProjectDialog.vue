<template>
  <client-only>
    <el-dialog :model-value="modelValue" @update:model-value="onDialogStatusChanged" title="Create a project">
      <form @submit.prevent="onSubmit">
        <el-input v-model="projectName" placeholder="Project name" autofocus required clearable />
        <el-select v-model="projectVisibility">
          <el-option
            v-for="visibility of visibilities"
            :key="visibility.value"
            :label="visibility.label"
            :value="visibility.value"
          />
        </el-select>
        <el-input type="submit" value="Create project" />
      </form>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { CreateProjectErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import { ProjectVisibility } from '~/types'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    organization?: { id: string }
  }>(),
  {
    modelValue: false,
  },
)
const { $ketal } = useNuxtApp()

const emit = defineEmits(['created', 'update:modelValue'])

const projectName = ref('')
const projectVisibility = ref(ProjectVisibility.Public)

const onSubmit = async () => {
  if (projectName.value.trim() === '') {
    return
  }

  try {
    await $ketal.createProject({
      title: projectName.value,
      visibility: projectVisibility.value,
      organizationId: props.organization?.id ?? null,
    })

    ElNotification({
      title: 'Project created',
      message: 'The project has been successfully created',
      type: 'success',
    })

    emit('created')
    emit('update:modelValue', false)

    projectName.value = ''
    projectVisibility.value = ProjectVisibility.Public
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === CreateProjectErrorCode.ProjectAlreadyExists) {
      ElNotification({
        title: 'Already taken',
        message: 'The project name already exists',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while creating the project',
        type: 'error',
      })
    }
  }
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}

const visibilities = computed(() => props.organization ? [
  {
    label: 'Public',
    value: ProjectVisibility.Public
  },
  {
    label: 'Internal',
    value: ProjectVisibility.Internal
  },
  {
    label: 'Private',
    value: ProjectVisibility.Private
  },
] : [
  {
    label: 'Public',
    value: ProjectVisibility.Public
  },
  {
    label: 'Private',
    value: ProjectVisibility.Private
  },
])
</script>

<style scoped>
.el-input, .el-select {
  margin: 0.5rem;
}
</style>
