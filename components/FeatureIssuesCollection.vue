<template>
  <div class="FeatureIssueCollection">
    <template v-if="mode === Mode.Edit">
    <el-button-group v-for="issue in issues" :key="issue.id" type="primary" class="FeatureIssueCollection-syncButtonGroup">
      <el-button class="FeatureIssueCollection-syncButton" size="small" plain :disabled="syncing" @click="() => onSync(issue)">
        <el-icon class="FeatureIssueCollection-syncButtonIcon" :class="syncing ? 'is-loading' : ''">
          <IssueTrackerIcon v-if="!syncing" :issue-tracker="issue.issueTracker" />
          <Loading v-else />
        </el-icon>
        Sync to {{ issueLabel(issue) }}
      </el-button>
      <el-button size="small" plain :aria-label="`Unlink ${issueLabel(issue)}`" :title="`Unlink ${issueLabel(issue)}`" @click="() => onCloseIssue(issue)"><el-icon><Close /></el-icon></el-button>
    </el-button-group>
    </template>
    <template v-if="mode === Mode.View">
    <a v-for="issue in issues" :key="issue.id" type="primary" class="el-button el-button--primary el-button--small is-plain" :href="issue.link" target="_blank" rel="noopener">
      <el-icon class="FeatureIssueCollection-syncButtonIcon">
        <IssueTrackerIcon :issue-tracker="issue.issueTracker" />
      </el-icon>
      {{ issueLabel(issue) }}
    </a>
    </template>
    <template v-if="mode === Mode.Edit">
    <form v-for="tracker in issueTrackers" :key="tracker" @submit.prevent="() => onNewIssue(tracker)">
      <el-input
        v-model="newIssues[tracker]"
        size="small"
        :aria-label="`Link a ${trackerName(tracker)} issue`"
        :placeholder="`Paste a ${trackerName(tracker)} issue link, then press Enter`"
        :pattern="newIssuePattern(tracker)"
      >
        <template #prefix>
          <el-icon><IssueTrackerIcon :issue-tracker="tracker" /></el-icon>
        </template>
      </el-input>
    </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import IssueTrackerIcon from '~/components/IssueTrackerIcon.vue'
import type { FeatureIssueOutput } from '~/api/ketal'
import { useFeatureEditor } from '~/helpers/featureEditor'
import { IssueTracker, Mode } from '~/types'
import { Close, Loading } from '@element-plus/icons-vue'

const props = defineProps<{
  issueTrackers: IssueTracker[]
  issues: FeatureIssueOutput[],
  mode: Mode
}>()

const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()

const newIssues = ref({
  [IssueTracker.Jira]: ''
})
const syncing = ref(false)

const trackerName = (issueTracker: IssueTracker) => issueTracker.charAt(0).toUpperCase() + issueTracker.slice(1)

const newIssuePattern = (issueTracker: IssueTracker) => {
  if (issueTracker === IssueTracker.Jira) {
    return '^https://.+/browse/[A-Z0-9\\-]+-\\d+$'
  }

  return ''
}

const onNewIssue = (issueTracker: IssueTracker) => {
  const link = newIssues.value[issueTracker]

  if (props.issues.find((issue) => issue.issueTracker === issueTracker && issue.link === link)) {
    return
  }

  editor.apply((featureId) => $ketal.linkIssue({ featureId, issueTracker, link }))
  newIssues.value[issueTracker] = ''
}

const issueLabel = (issue: FeatureIssueOutput) => {
  if (issue.issueTracker === IssueTracker.Jira) {
    const regex = /^https:\/\/.+\/browse\/([A-Z0-9-]+-\d+)$/
    const matches = regex.exec(issue.link)

    return matches?.[1] ?? ''
  }

  return ''
}

const onSync = async (issue: FeatureIssueOutput) => {
  if (syncing.value) {
    return
  }

  syncing.value = true

  try {
    await $ketal.synchronizeIssue({ featureId: editor.featureId(), issueId: issue.id })

    ElNotification({
      title: 'Feature synced',
      message: 'The feature has been successfully synced to the selected issue',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while syncing the feature to the selected issue',
      type: 'error',
    })
  }

  syncing.value = false
}

const onCloseIssue = (issue: FeatureIssueOutput) => {
  editor.apply((featureId) => $ketal.unlinkIssue({ featureId, issueId: issue.id }))
}
</script>

<style scoped>
.FeatureIssueCollection {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.FeatureIssueCollection-syncButtonIcon {
  margin-right: 0.5rem;
}

form {
  flex: 0 1 22rem;
}

form .el-input {
  width: 100%;
}

a {
  text-decoration: none;
}
</style>
