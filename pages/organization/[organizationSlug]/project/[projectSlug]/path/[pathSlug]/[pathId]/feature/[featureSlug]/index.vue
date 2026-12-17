<template>
  <el-container class="Feature">
    <el-main class="Feature-main">
      <div class="Feature-document">
        <Breadcrumb :items="breadcrumb" />
        <header class="Feature-header">
          <EditableTitle
            v-if="canEdit"
            v-model="title"
            label="Feature title"
            @submit="onTitleSubmitted"
          />
          <h1 v-else>{{ feature.title }}</h1>
          <div class="Feature-statusLine">
            <FeatureStatusChip :status="feature.status" />
            <el-button v-if="canWrite" size="small" :type="feature.status === FeatureStatus.Live ? 'default' : 'primary'" plain @click="onStatusChanged">
              {{ nextStatusLabel }}
            </el-button>
            <SaveStatusChip v-if="canEdit" :status="saveStatus" />
            <el-tooltip v-if="canWrite && !canEdit" :content="lockedReason" placement="bottom">
              <span class="Feature-locked" tabindex="0">
                <el-icon><Lock /></el-icon>
                <span>Read-only</span>
              </span>
            </el-tooltip>
            <span class="Feature-statusSpacer" />
            <el-button v-if="canEdit" class="Feature-libraryButton" size="small" @click="libraryDrawerOpened = true">Steps library</el-button>
            <PullFeatureButton v-if="canPull" size="small" @click="pullFeatureDialogOpened = true" />
            <FeatureHistoryButton size="small" @click="historyDialogOpened = true" />
            <el-dropdown v-if="canEdit" trigger="click" placement="bottom-end" @command="onDeleteRequested">
              <el-button class="Feature-more" size="small" aria-label="More actions on this feature">
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="delete" class="Feature-deleteItem">Delete the feature</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div v-if="canEdit || feature.description.trim() !== ''" class="Feature-description">
            <EditableParagraph
              v-model="description"
              placeholder="Feature description"
              empty-label="Add a description: who needs this feature, and why"
              :editable="canEdit"
              @cancel="description = feature.description"
              @submit="onDescriptionSubmitted"
            />
          </div>
          <dl v-if="showsTags || showsIssues" class="Feature-details">
            <div v-if="showsTags" class="Feature-detail">
              <dt>Tags</dt>
              <dd>
                <TagsSelector
                  v-if="canEdit"
                  :project="project"
                  :model-value="feature.tags"
                  @update:model-value="onTagsSelected"
                />
                <TagsList v-else :tags="feature.tags" />
              </dd>
            </div>
            <div v-if="showsIssues" class="Feature-detail">
              <dt>Issues</dt>
              <dd>
                <FeatureIssuesCollection
                  :issues="feature.issues"
                  :mode="canEdit ? Mode.Edit : Mode.View"
                  :issue-trackers="issueTrackers"
                />
              </dd>
            </div>
          </dl>
        </header>
        <FeatureFixtures
          v-if="!hasBackground"
          :tables="feature.fixtureTables"
          :project="project"
          :can-write="canEdit"
        />
        <ScenarioList
          :scenarios="scenarios"
          :project="project"
          :can-write="canEdit"
        />
      </div>
    </el-main>
    <el-aside v-if="canEdit" class="Feature-side" width="22rem">
      <StepsBank :project="project" />
    </el-aside>
  </el-container>
  <el-drawer
    v-if="canEdit"
    v-model="libraryDrawerOpened"
    class="Feature-libraryDrawer"
    direction="rtl"
    size="min(24rem, 100vw)"
    :with-header="false"
  >
    <StepsBank :project="project" />
  </el-drawer>
  <CreateStepDialog
    v-if="canEdit"
    v-model="createStepDialogOpened"
    :project="project"
    :initial-sentence="newStepSentence"
    @created="loadSteps"
  />
  <UpdateStepDialog
    v-if="canEdit && stepToUpdate"
    v-model="updateStepDialogOpened"
    :project="project"
    :step="stepToUpdate"
    @updated="onStepChanged"
    @deleted="onStepChanged"
  />
  <PullFeatureDialog v-if="canPull" v-model="pullFeatureDialogOpened" :feature-id="feature.id" :project-id="project.id" />
  <FeatureHistoryDialog v-model="historyDialogOpened" :feature-id="feature.id" :project-id="project.id" />
</template>

<script setup async lang="ts">
import { Lock, MoreFilled } from '@element-plus/icons-vue'
import { ElMessageBox, ElNotification } from 'element-plus'
import {
  RenameFeatureErrorCode,
  ShowFeatureErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type {
  DomainEntityOutput,
  DomainFixtureOutput,
  FeatureDetailedOutput,
  FolderParentOutput,
  KetalFolder,
  KetalJsonRpcError,
} from '~/api/ketal'
import { isAuthenticated } from '~/helpers/auth'
import { applyTagChanges, createFeatureEditor, featureEditorKey } from '~/helpers/featureEditor'
import { createFeatureFixtures, featureFixturesKey } from '~/helpers/featureFixtures'
import { scenariosOf } from '~/helpers/featureScenarios'
import { stepLibraryKey } from '~/helpers/stepLibrary'
import {
  type BreadcrumbItems,
  FeatureStatus,
  IssueTracker,
  Mode,
  SaveStatus,
  ScenarioType,
  type Step,
  type Tag
} from '~/types'

definePageMeta({
  auth: false
})

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()
const { status, data } = useAuth()

const loadFeature = () => $ketal.showFolderFeature({
  folderId: params.pathId as string,
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
  featureSlug: params.featureSlug as string,
})

const loaded = await loadFeature()
const folder = ref<KetalFolder>(loaded.folder)
const feature = ref<FeatureDetailedOutput>(loaded.feature)
const scenarios = ref(scenariosOf(loaded.feature))
const hasBackground = computed(() => scenarios.value.some((scenario) => scenario.type === ScenarioType.Background))
const title = ref(loaded.feature.title)
const description = ref(loaded.feature.description)
const saveStatus = ref(SaveStatus.Saved)
const pullFeatureDialogOpened = ref(false)
const historyDialogOpened = ref(false)
const project = computed(() => folder.value.rootProject)

const show = (shown: FeatureDetailedOutput) => {
  const slugChanged = shown.slug !== feature.value.slug

  feature.value = shown
  scenarios.value = scenariosOf(shown)
  title.value = shown.title
  description.value = shown.description

  if (slugChanged) {
    $router.replace($routes.folderFeature(project.value, folder.value, shown))
  }
}

const reload = async () => {
  const reloaded = await loadFeature()

  folder.value = reloaded.folder
  show(reloaded.feature)
}

const editor = createFeatureEditor({
  featureId: () => feature.value.id,
  onStatus: (newStatus) => {
    saveStatus.value = newStatus

    if (newStatus === SaveStatus.Saved && waiting) {
      const received = waiting

      waiting = null
      receive(received)
    }
  },
  onSaved: show,
  onFailed: async (error) => {
    ElNotification({
      title: 'An error occurred',
      message: isKetalJsonRpcError(error) && error.code === RenameFeatureErrorCode.FeatureAlreadyExists
        ? 'Another feature of this folder already has this title'
        : 'An error occurred while saving the feature',
      type: 'error',
    })
    await reload()
  },
})

provide(featureEditorKey, editor)

const domainEntities = ref<DomainEntityOutput[]>([])
const domainFixtures = ref<DomainFixtureOutput[]>([])

const loadDomain = async () => {
  try {
    const [entities, fixtures] = await Promise.all([
      $ketal.showProjectDomainModel({ projectId: project.value.id }),
      $ketal.listProjectFixtures({ projectId: project.value.id }),
    ])

    domainEntities.value = entities
    domainFixtures.value = fixtures
  } catch {
    domainEntities.value = []
    domainFixtures.value = []
  }
}

provide(featureFixturesKey, createFeatureFixtures({
  feature,
  entities: domainEntities,
  fixtures: domainFixtures,
  useFixture: (featureId, fixtureId) => $ketal.useFixtureInFeature({ featureId, fixtureId }),
}))

const steps = ref<Step[]>([])
const createStepDialogOpened = ref(false)
const updateStepDialogOpened = ref(false)
const newStepSentence = ref('')
const stepToUpdate = ref<Step | null>(null)

const loadSteps = async () => {
  try {
    steps.value = (await $ketal.listProjectSteps({ projectId: project.value.id })) as Step[]
  } catch {
    ElNotification({
      title: 'An error occurred',
      message: 'The steps library could not be loaded',
      type: 'error',
    })
  }
}

const onStepChanged = async () => {
  await loadSteps()
  await reload()
}

provide(stepLibraryKey, {
  steps,
  load: loadSteps,
  create: (sentence = '') => {
    newStepSentence.value = sentence
    createStepDialogOpened.value = true
  },
  update: (step) => {
    stepToUpdate.value = step
    updateStepDialogOpened.value = true
  },
})

let waiting: FeatureDetailedOutput | null = null
let deleting = false
let unfollow: (() => void) | null = null

const receive = (received: FeatureDetailedOutput) => {
  if (saveStatus.value !== SaveStatus.Saved) {
    waiting = received

    return
  }

  const typedTitle = title.value !== feature.value.title ? title.value : null
  const typedDescription =
    description.value !== feature.value.description ? description.value : null

  show(received)

  if (typedTitle !== null) {
    title.value = typedTitle
  }

  if (typedDescription !== null) {
    description.value = typedDescription
  }
}

const onUnfollowed = (error: KetalJsonRpcError) => {
  if (error.code !== ShowFeatureErrorCode.FeatureNotFound) {
    ElNotification({
      title: 'Changes are no longer shown',
      message: 'Changes made by others to this feature are no longer shown',
      type: 'warning',
    })

    return
  }

  if (deleting) {
    return
  }

  ElNotification({
    title: 'Feature deleted',
    message: 'This feature has been deleted',
    type: 'warning',
  })
  $router.push($routes.folder(project.value, folder.value))
}

onMounted(() => {
  loadDomain()
  window.addEventListener('focus', loadDomain)
  unfollow = $ketal.followFeature(feature.value.id, {
    onNews: ({ feature: received }) => receive(received),
    onUnfollowed,
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', loadDomain)
  unfollow?.()
})

useHead({
  title: (project.value.organization
    ? `${feature.value.title} - ${project.value.title} - ${project.value.organization.name}`
    : `${feature.value.title} - ${project.value.title}`) + ' | Dentest'
})

const onTitleSubmitted = () => {
  if (title.value === feature.value.title) {
    return
  }

  editor.apply((featureId) => $ketal.renameFeature({ featureId, title: title.value }))
}

const onDescriptionSubmitted = () => {
  if (description.value === feature.value.description) {
    return
  }

  editor.apply((featureId) => $ketal.describeFeature({ featureId, description: description.value }))
}

const onTagsSelected = (tags: Tag[]) => {
  applyTagChanges(editor, feature.value.tags, tags, {
    tag: (featureId, tagId) => $ketal.tagFeature({ featureId, tagId }),
    untag: (featureId, tagId) => $ketal.untagFeature({ featureId, tagId }),
  })
}

const onStatusChanged = async () => {
  await editor.apply((featureId) => {
    if (feature.value.status === FeatureStatus.Draft) {
      return $ketal.markFeatureReadyToDev({ featureId })
    }

    return feature.value.status === FeatureStatus.ReadyToDev
      ? $ketal.markFeatureLive({ featureId })
      : $ketal.returnFeatureToDraft({ featureId })
  })

  ElNotification({
    title: 'Feature status updated',
    message: 'The feature status has been successfully updated',
    type: 'success',
  })
}

const onDeleteRequested = async () => {
  try {
    await ElMessageBox.confirm(
      `The feature “${feature.value.title}” and its scenarios will be deleted. This cannot be undone.`,
      'Delete the feature?',
      { confirmButtonText: 'Delete', cancelButtonText: 'Cancel', type: 'warning', confirmButtonClass: 'el-button--danger' },
    )
  } catch {
    return
  }

  await onDeleted()
}

const onDeleted = async () => {
  deleting = true

  try {
    await $ketal.deleteFeature({ featureId: feature.value.id })

    ElNotification({
      title: 'Feature deleted',
      message: 'The feature has been successfully deleted',
      type: 'success',
    })

    $router.push($routes.folder(project.value, folder.value))
  } catch (error) {
    deleting = false
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while deleting the feature',
      type: 'error',
    })
  }
}

const isLoggedIn = computed(() => isAuthenticated(status.value, data.value))

const canWrite = computed(() => isLoggedIn.value && !project.value.archived &&
  (
    project.value.permissions.some(p => p === 'admin' || p === 'write') ||
    (
      !!project.value.organization &&
      project.value.organization.permissions.some(p => p === 'admin' || p === 'project_write')
    )
  )
)

const canEdit = computed(() => canWrite.value && feature.value.status === FeatureStatus.Draft)

watch(canEdit, (editable) => {
  if (import.meta.client && editable && steps.value.length === 0) {
    loadSteps()
  }
}, { immediate: true })

const nextStatusLabel = computed(() => {
  if (feature.value.status === FeatureStatus.Draft) {
    return 'Mark as ready to dev'
  }

  return feature.value.status === FeatureStatus.ReadyToDev ? 'Mark as live' : 'Return to draft'
})

const libraryDrawerOpened = ref(false)

const lockedReason = computed(() => feature.value.status === FeatureStatus.ReadyToDev
  ? 'A feature ready to dev cannot be edited until it is live and returned to draft.'
  : 'Return the feature to draft to edit it.')

const showsTags = computed(() => canEdit.value || feature.value.tags.length > 0)

const showsIssues = computed(() => feature.value.issues.length > 0 || (canEdit.value && issueTrackers.value.length > 0))

const canPull = computed(() => project.value.permissions.includes('pull') && feature.value.status === FeatureStatus.ReadyToDev)

const issueTrackers = computed(() => (project.value.organization?.issueTrackers ?? [])
  .map((tracker) => tracker.issueTracker as IssueTracker))

const breadcrumb = computed((): BreadcrumbItems => {
  const items = [
    {
      text: feature.value.title,
      href: '',
      disabled: true
    }
  ] as BreadcrumbItems
  let currentFolder: FolderParentOutput | KetalFolder | null = folder.value

  while (currentFolder) {
    const isRootFolder = currentFolder.parent === null

    items.push({
      text: isRootFolder ? project.value.title : currentFolder.name,
      href: $routes.folder(project.value, currentFolder),
      disabled: false,
    })

    if (isRootFolder && project.value.organization) {
      items.push({
        text: project.value.organization.name,
        href: $routes.organization(project.value.organization.slug),
        disabled: false,
      })
    }

    currentFolder = currentFolder.parent
  }

  return items.reverse()
})
</script>

<style scoped>
.Feature-main,
.Feature-side {
  height: calc(100vh - var(--app-header-height));
  overflow-y: auto;
}

.Feature-main {
  padding: 1.25rem 1.5rem 4rem;
}

.Feature-document {
  margin: 0 auto;
  max-width: 60rem;
  min-width: 0;
}

.Feature-header {
  margin-bottom: 1.5rem;
}

.Feature-header :deep(h1) {
  font-size: 2rem;
  line-height: 1.2;
  padding: 0.75rem 0 0.625rem;
  text-wrap: balance;
}

.Feature-statusLine {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
}

.Feature-statusLine :deep(.FeatureStatusChip) {
  margin-right: 0;
}

.Feature-statusLine :deep(.el-button + .el-button) {
  margin-left: 0;
}

.Feature-statusSpacer {
  flex: 1;
}

.Feature-more.el-button {
  padding: 0 0.5rem;
}

.Feature-locked {
  align-items: center;
  color: var(--el-text-color-regular);
  cursor: default;
  display: inline-flex;
  font-size: 0.875rem;
  gap: 0.3rem;
}

.Feature-locked:focus-visible {
  border-radius: var(--el-border-radius-small);
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.Feature-description {
  background-color: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 0.75rem;
  margin-top: 1rem;
  padding: 0.875rem 1.25rem;
}

.Feature-description :deep(.EditableParagraph--editable:hover) {
  background-color: var(--el-fill-color);
}

.Feature-details {
  display: grid;
  gap: 0.5rem;
  margin: 1rem 0 0;
}

.Feature-detail {
  align-items: center;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: 3.5rem minmax(0, 1fr);
}

.Feature-detail dt {
  color: var(--el-text-color-regular);
  font-size: 0.875rem;
}

.Feature-detail dd {
  margin: 0;
  min-width: 0;
}

.Feature-detail :deep(.TagsSelector) {
  max-width: 28rem;
}

.Feature-detail :deep(.tagsList-tag) {
  margin: 0 0.375rem 0 0;
}

.Feature-side {
  background-color: var(--el-bg-color);
  border-left: 1px solid var(--el-border-color-light);
  padding: 1.25rem 1rem 3rem;
}

.Feature-libraryButton {
  display: none;
}

@media (max-width: 960px) {
  .Feature-side {
    display: none;
  }

  .Feature-libraryButton {
    display: inline-flex;
  }

  .Feature-main {
    padding: 1rem 1rem 3rem;
  }
}
</style>

<style>
.Feature-deleteItem.el-dropdown-menu__item {
  color: var(--el-color-danger);
}

.Feature-deleteItem.el-dropdown-menu__item:not(.is-disabled):focus,
.Feature-deleteItem.el-dropdown-menu__item:not(.is-disabled):hover {
  background-color: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}
</style>
