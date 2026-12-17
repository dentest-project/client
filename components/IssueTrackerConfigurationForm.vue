<template>
  <el-card shadow="never">
    <template #header>
      <h3 class="IssueTrackerConfigurationForm-title">
        <IssueTrackerIcon class="IssueTrackerConfigurationForm-icon" :issue-tracker="issueTrackerConfiguration.issueTracker" />
        {{ props.issueTrackerConfiguration.issueTracker.toUpperCase() }}
      </h3>
    </template>
    <el-form label-position="top" @submit.prevent="onSave">
      <el-form-item label="Tracker URL">
        <el-input v-model="apiUrl" />
      </el-form-item>
      <el-form-item label="User identifier">
        <el-input v-model="userIdentifier" />
      </el-form-item>
      <el-form-item label="Access token">
        <el-input v-model="accessToken" type="password" />
      </el-form-item>
    </el-form>
    <div class="DialogActions">
      <DeleteButton label="Delete configuration" :disabled="loading" @deleted="onDelete" />
      <SaveButton label="Save configuration" :disabled="loading" @click.stop="onSave" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import type { OrganizationIssueTrackerOutput } from '~/api/ketal'

const props = defineProps<{
  issueTrackerConfiguration: OrganizationIssueTrackerOutput
  organization: { id: string }
}>()

const { $ketal } = useNuxtApp()

const apiUrl = ref(props.issueTrackerConfiguration.apiUrl)
const userIdentifier = ref(props.issueTrackerConfiguration.userIdentifier)
const accessToken = ref(props.issueTrackerConfiguration.accessToken)
const loading = ref(false)

const emit = defineEmits(['saved', 'deleted'])

const onDelete = async () => {
  if (props.issueTrackerConfiguration.id) {
    try {
      loading.value = true

      await $ketal.removeOrganizationIssueTracker({
        organizationId: props.organization.id,
        issueTracker: props.issueTrackerConfiguration.issueTracker,
      })

      ElNotification({
        title: 'Configuration deleted',
        message: 'The issue tracker configuration has been successfully deleted',
        type: 'success',
      })

      emit('deleted')
    } catch (error) {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while deleting the issue tracker configuration',
        type: 'error',
      })
    } finally {
      loading.value = false
    }
  } else {
    emit('deleted')
  }
}

const onSave = async () => {
  try {
    loading.value = true

    await $ketal.configureOrganizationIssueTracker({
      organizationId: props.organization.id,
      issueTracker: props.issueTrackerConfiguration.issueTracker,
      apiUrl: apiUrl.value,
      accessToken: accessToken.value,
      userIdentifier: userIdentifier.value,
    })

    emit('saved')

    ElNotification({
      title: 'Configuration saved',
      message: 'The issue tracker configuration has been successfully saved',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while saving the issue tracker configuration',
      type: 'error',
    })
  } finally {
    loading.value = false
  }
}

watchEffect(() => {
  apiUrl.value = props.issueTrackerConfiguration.apiUrl
  userIdentifier.value = props.issueTrackerConfiguration.userIdentifier
  accessToken.value = props.issueTrackerConfiguration.accessToken
})
</script>

<style lang="css">
.IssueTrackerConfigurationForm-title {
  align-items: center;
  display: flex;
  gap: 0.5rem;
}

.IssueTrackerConfigurationForm-icon {
  width: 1rem;
}
</style>
