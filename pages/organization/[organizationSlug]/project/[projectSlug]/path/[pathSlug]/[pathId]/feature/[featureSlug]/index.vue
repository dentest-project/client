<template>
  <el-container>
    <el-main class="Feature-main">
      <div style="width: 100%; box-sizing: border-box;">
        <Breadcrumb :items="breadcrumb" />
        <EditableTitle
          v-if="canEdit"
          v-model="title"
          label="Title"
          @submit="onTitleSubmitted"
        />
        <h1 v-else>{{ feature.title }}</h1>
        <ActionsBar>
          <FeatureStatusButton v-if="canWrite" :status="feature.status" @click="onStatusChanged" />
          <FeatureStatusChip v-else :status="feature.status" />
          <SaveStatusChip v-if="canEdit" :status="saveStatus" />
          <PullFeatureButton v-if="canPull" @click="pullFeatureDialogOpened = true" />
          <FeatureHistoryButton @click="historyDialogOpened = true" />
          <DeleteButton v-if="canEdit" label="Delete feature" @deleted="onDeleted" />
        </ActionsBar>
        <div>
          <FeatureIssuesCollection
            :issues="feature.issues"
            :mode="canEdit ? Mode.Edit : Mode.View"
            :issue-trackers="issueTrackers"
          />
        </div>
        <TagsSelector
          v-if="canEdit"
          :project="project"
          :model-value="feature.tags"
          @update:model-value="onTagsSelected"
        />
        <TagsList v-else :tags="feature.tags" />
        <Panel type="info">
          <EditableParagraph
            placeholder="Feature description"
            :editable="canEdit"
            v-model="description"
            @cancel="description = feature.description"
            @submit="onDescriptionSubmitted"
          />
        </Panel>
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
    <el-aside v-if="canEdit" class="Feature-side">
      <StepsBank :project="project" @step-updated="reload" />
    </el-aside>
  </el-container>
  <PullFeatureDialog v-if="canPull" v-model="pullFeatureDialogOpened" :feature-id="feature.id" :project-id="project.id" />
  <FeatureHistoryDialog v-model="historyDialogOpened" :feature-id="feature.id" :project-id="project.id" />
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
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
import {
  type BreadcrumbItems,
  FeatureStatus,
  IssueTracker,
  Mode,
  SaveStatus,
  ScenarioType,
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
.Feature-main, .Feature-side {
  overflow-y: auto;
  height: calc(100vh - 65px);
}

.Feature-side {
  padding: 1rem;
}

@media (max-width: 800px), (orientation: portrait) {
  .Feature-side {
    display: none;
  }
}

</style>
