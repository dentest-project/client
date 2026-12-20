<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="features" :heading="isProject" />
    <template v-if="isProject">
      <div
        v-if="canDescribe || description.length > 0"
        class="ProjectDescription"
      >
        <EditableParagraph
          v-model="description"
          placeholder="Project description"
          empty-label="Add a description: what this project specifies, and for whom"
          :editable="canDescribe"
          @cancel="description = project.description"
          @submit="onDescriptionSubmitted"
        />
      </div>
    </template>
    <template v-else>
      <Breadcrumb :items="breadcrumb" />
      <EditableTitle
        v-if="isLoggedIn && canWrite"
        v-model="title"
        label="Title"
        @submit="onTitleSubmitted"
      />
      <h1 v-else>{{ title }}</h1>
    </template>
    <ActionsBar>
      <AddFeatureButton v-if="canWrite" @click="createFeatureDialog = true" />
      <AddFolderButton v-if="canWrite" @click="createFolderDialog = true" />
      <DeleteButton v-if="canDelete" label="Delete folder" @deleted="onDeleted" />
    </ActionsBar>
    <el-table v-if="rows.length > 0" :data="rows" row-key="key">
      <el-table-column label="Name" min-width="180">
        <template #default="{ row }">
          <NuxtLink v-if="row.folder" class="RowLink" :to="$routes.folder(project, row.folder)">
            <el-icon><Folder /></el-icon>
            <span>{{ row.folder.name }}</span>
          </NuxtLink>
          <NuxtLink v-else class="RowLink" :to="$routes.folderFeature(project, folder, row.feature)">
            <el-icon><Document /></el-icon>
            <span>{{ row.feature.title }}</span>
          </NuxtLink>
        </template>
      </el-table-column>
      <el-table-column label="Status" min-width="110">
        <template #default="{ row }">
          <FeatureStatusChip v-if="row.feature" :status="row.feature.status" />
          <el-text v-else type="info">Folder</el-text>
        </template>
      </el-table-column>
      <el-table-column v-if="canWrite" width="100" align="right" fixed="right">
        <template #default="{ row }">
          <MoveFolderAction v-if="row.folder" :folder="row.folder" :parent="folder" :project="project" @moved="reload" />
          <MoveFeatureAction v-else :feature="row.feature" :folder="folder" :project="project" @moved="reload" />
        </template>
      </el-table-column>
    </el-table>
    <ProjectGettingStarted
      v-else-if="gettingStarted"
      :project="project"
      :entities="counts?.entities ?? 0"
      @write="createFeatureDialog = true"
      @created="refreshCounts"
    />
    <EmptyState
      v-else-if="canWrite"
      :icon="FolderOpened"
      description="Nothing here yet. Create a feature, or a folder to organize several of them, with the buttons above."
    />
    <EmptyState v-else :icon="FolderOpened" description="There is nothing here yet." />
  </el-main>
  <CreateFolderDialog v-if="canWrite" v-model="createFolderDialog" :folder="folder" @created="reload" />
  <CreateFeatureDialog v-if="canWrite" v-model="createFeatureDialog" :folder="folder" @created="onFeatureCreated" />
</template>

<script setup async lang="ts">
import { Document, Folder, FolderOpened } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'
import { RenameFolderErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import type { FeatureSummaryOutput, FolderParentOutput, KetalFolder } from '~/api/ketal'
import { isAuthenticated } from '~/helpers/auth'
import type { BreadcrumbItems } from '~/types'

definePageMeta({
  auth: false
})

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()
const { status, data } = useAuth()

const loadFolder = () => $ketal.showFolderWithProject({
  folderId: params.pathId as string,
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
})

const folder = ref<KetalFolder>(await loadFolder())
const project = computed(() => folder.value.rootProject)
const rows = computed(() => [
  ...folder.value.subFolders.map(subFolder => ({ key: `folder-${subFolder.id}`, folder: subFolder, feature: null })),
  ...folder.value.features.map(feature => ({ key: `feature-${feature.id}`, folder: null, feature })),
])
const isProject = computed(() => folder.value.parent === null)
const folderTitle = () => isProject.value ? 'Features' : folder.value.name
const title = ref(folderTitle())
const description = ref(project.value.description)
const { counts, refresh: refreshCounts } = useProjectCounts(() => project.value.id)
const createFolderDialog = ref(false)
const createFeatureDialog = ref(false)

useHead({
  title: (project.value.organization
    ? `${folderTitle()} - ${project.value.title} - ${project.value.organization.name}`
    : `${folderTitle()} - ${project.value.title}`) + ' | Dentest'
})

const reload = async () => {
  folder.value = await loadFolder()
  title.value = folderTitle()
  description.value = project.value.description
  await refreshCounts()
}

const onFeatureCreated = async (feature?: FeatureSummaryOutput) => {
  if (feature && gettingStarted.value) {
    await $router.push($routes.folderFeature(project.value, folder.value, feature))

    return
  }

  await reload()
}

const onDescriptionSubmitted = async () => {
  try {
    await $ketal.describeProject({
      projectId: project.value.id,
      description: description.value,
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while updating the project description',
      type: 'error',
    })
  }

  await reload()
}

const onTitleSubmitted = async () => {
  try {
    if (folder.value.name === title.value) {
      return
    }

    const updatedFolder = await $ketal.renameFolder({
      folderId: folder.value.id,
      name: title.value,
    })

    ElNotification({
      title: 'Folder title updated',
      message: 'The folder title has been successfully updated',
      type: 'success',
    })

    if (updatedFolder.slug !== params.pathSlug) {
      await $router.push($routes.folder(project.value, updatedFolder))
    }
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === RenameFolderErrorCode.FolderAlreadyExists) {
      ElNotification({
        title: 'Already taken',
        message: 'The folder name already exists',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while updating the folder title',
        type: 'error',
      })
    }
  }

  await reload()
}

const onDeleted = async () => {
  try {
    await $ketal.deleteFolder({ folderId: folder.value.id })

    ElNotification({
      title: 'Folder deleted',
      message: 'The folder has been successfully deleted',
      type: 'success',
    })

    $router.push($routes.project(project.value))
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while deleting the folder',
      type: 'error',
    })
  }
}

const isArchived = computed(() => project.value.archived)

const canWrite = computed(() => !isArchived.value &&
  (
    project.value.permissions.some(p => p === 'admin' || p === 'write') ||
    (
      !!project.value.organization &&
      project.value.organization.permissions.some(p => p === 'admin' || p === 'project_write')
    )
  )
)

const canDescribe = computed(() => !isArchived.value && project.value.permissions.includes('admin'))

const gettingStarted = computed(() =>
  canWrite.value && isProject.value && counts.value !== null && counts.value.features === 0
)

const canDelete = computed(() => !isProject.value && canWrite.value)

const breadcrumb = computed((): BreadcrumbItems => {
  const items = [] as BreadcrumbItems
  let currentFolder: FolderParentOutput | KetalFolder | null = folder.value

  while (currentFolder) {
    const isRootFolder = currentFolder.parent === null

    items.push({
      text: isRootFolder ? 'Features' : currentFolder.name,
      href: $routes.folder(project.value, currentFolder),
      disabled: currentFolder.id === folder.value.id,
    })

    currentFolder = currentFolder.parent
  }

  return items.reverse()
})

const isLoggedIn = computed(() => isAuthenticated(status.value, data.value))
</script>

<style scoped>
.ProjectDescription {
  color: var(--el-text-color-regular);
  margin: -0.5rem 0 1rem;
}
</style>
