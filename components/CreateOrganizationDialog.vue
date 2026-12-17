<template>
  <client-only>
    <el-dialog :model-value="modelValue" title="Create an organization" width="min(30rem, calc(100vw - 2rem))" align-center @update:model-value="onDialogStatusChanged">
      <el-form label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="Organization name">
          <el-input
            v-model="organizationName"
            maxlength="255"
            autofocus
            required
            clearable
          />
        </el-form-item>
        <div class="DialogActions">
          <el-button @click="onDialogStatusChanged(false)">Cancel</el-button>
          <el-button type="primary" native-type="submit">Create organization</el-button>
        </div>
      </el-form>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { CreateOrganizationErrorCode, isKetalJsonRpcError } from '~/api/ketal'

withDefaults(
  defineProps<{
    modelValue?: boolean
  }>(),
  {
    modelValue: false,
  },
)
const { $ketal } = useNuxtApp()

const emit = defineEmits(['created', 'update:modelValue'])

const organizationName = ref('')

const onSubmit = async () => {
  if (organizationName.value.trim() === '') {
    return
  }

  try {
    await $ketal.createOrganization({ name: organizationName.value.trim() })

    ElNotification({
      title: 'Organization created',
      message: 'The organization has been successfully created',
      type: 'success',
    })

    emit('created')
    emit('update:modelValue', false)

    organizationName.value = ''
  } catch (error) {
    if (
      isKetalJsonRpcError(error) &&
      error.code === CreateOrganizationErrorCode.OrganizationAlreadyExists
    ) {
      ElNotification({
        title: 'Already taken',
        message: 'The organization name already exists on Dentest',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while creating the organization',
        type: 'error',
      })
    }
  }
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}
</script>
