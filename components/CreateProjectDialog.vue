<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Create a project" width="min(30rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <el-form label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="Project name">
          <el-input v-model="projectName" autofocus required clearable />
        </el-form-item>
        <el-form-item label="Visibility">
          <el-select v-model="projectVisibility">
            <el-option
              v-for="visibility of visibilities"
              :key="visibility.value"
              :label="visibility.label"
              :value="visibility.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Description (optional)">
          <el-input
            v-model="projectDescription"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 5 }"
            maxlength="1024"
            placeholder="What this project specifies, and for whom"
          />
        </el-form-item>
        <div class="DialogActions">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button type="primary" native-type="submit">Create project</el-button>
        </div>
      </el-form>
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
const { $ketal, $router, $routes } = useNuxtApp()

const emit = defineEmits(['created', 'update:modelValue'])

const projectName = ref('')
const projectVisibility = ref(ProjectVisibility.Public)
const projectDescription = ref('')

const onSubmit = async () => {
  if (projectName.value.trim() === '') {
    return
  }

  try {
    const project = await $ketal.createProject({
      title: projectName.value,
      visibility: projectVisibility.value,
      description: projectDescription.value,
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
    projectDescription.value = ''

    await $router.push($routes.project(project))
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
