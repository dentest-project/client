<template>
  <el-main class="Page">
    <Breadcrumb :items="breadcrumb" />
    <EditableTitle
      v-if="isLoggedIn && (isProject ? canChangeProject : canWrite)"
      v-model="title"
      label="Title"
      @submit="onTitleSubmitted"
    />
    <h1 v-else>{{ title }}</h1>
    <ActionsBar>
      <AddFeatureButton v-if="canWrite" @click="createFeatureDialog = true" />
      <AddFolderButton v-if="canWrite" @click="createFolderDialog = true" />
      <GetPullTokenButton v-if="canPull" @click="getPullTokenDialog = true" />
      <DomainModelLink :to="domainModelLink" />
      <UsersLink v-if="canAdministrate" :to="usersLink" />
      <VisibilityButton v-if="canChangeProject" :visibility="project.visibility" @click="onVisibilityUpdated" />
      <LeaveButton v-if="isProjectUser" label="Leave project" @left="onProjectLeft" />
      <DeleteButton v-if="canDelete" :label="deleteButtonLabel" @deleted="onDeleted" />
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
    <EmptyState
      v-else-if="canWrite"
      :icon="FolderOpened"
      description="Currently, there's nothing here. You can either create features, or folders to organize them, by clicking on the dedicated buttons above."
    />
    <EmptyState v-else :icon="FolderOpened" description="There is nothing here yet." />
  </el-main>
  <CreateFolderDialog v-if="canWrite" v-model="createFolderDialog" :folder="folder" @created="reload" />
  <CreateFeatureDialog v-if="canWrite" v-model="createFeatureDialog" :folder="folder" @created="reload" />
  <GetPullTokenDialog v-if="canPull" v-model="getPullTokenDialog" :project="project" />
</template>

<script setup async lang="ts">
import { Document, Folder, FolderOpened } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'
import {
  RenameFolderErrorCode,
  RenameProjectErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type { FolderParentOutput, KetalFolder } from '~/api/ketal'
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
const folderTitle = () => isProject.value ? project.value.title : folder.value.name
const title = ref(folderTitle())
const createFolderDialog = ref(false)
const createFeatureDialog = ref(false)
const getPullTokenDialog = ref(false)

useHead({
  title: (project.value.organization
    ? `${folder.value.name} - ${project.value.title} - ${project.value.organization.name}`
    : `${folder.value.name} - ${project.value.title}`) + ' | Dentest'
})

const reload = async () => {
  folder.value = await loadFolder()
  title.value = folderTitle()
}

const onTitleSubmitted = async () => {
  if (isProject.value) {
    try {
      if (project.value.title === title.value) {
        return
      }

      const updatedProject = await $ketal.renameProject({
        projectId: project.value.id,
        title: title.value,
      })

      ElNotification({
        title: 'Project title updated',
        message: 'The project title has been successfully updated',
        type: 'success',
      })

      if (updatedProject.slug !== params.projectSlug) {
        await $router.push($routes.project(updatedProject))
      }
    } catch (error) {
      if (isKetalJsonRpcError(error) && error.code === RenameProjectErrorCode.ProjectAlreadyExists) {
        ElNotification({
          title: 'Already taken',
          message: 'The project name already exists',
          type: 'error',
        })
      } else {
        ElNotification({
          title: 'An error occurred',
          message: 'An error occurred while updating the project title',
          type: 'error',
        })
      }
    }
  } else {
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
  }

  await reload()
}

const onVisibilityUpdated = async () => {
  try {
    await $ketal.changeProjectVisibility({
      projectId: project.value.id,
      visibility: nextVisibility.value,
    })
    await reload()

    ElNotification({
      title: 'Project visibility updated',
      message: 'The project visibility has been successfully updated',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while updating the project visibility',
      type: 'error',
    })
  }
}

const onProjectLeft = async () => {
  try {
    await $ketal.leaveProject({ projectId: project.value.id })

    ElNotification({
      title: 'Project left',
      message: 'The project has been successfully left',
      type: 'success',
    })

    $router.push($routes.home())
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while leaving the project',
      type: 'error',
    })
  }
}

const onDeleted = async () => {
  if (isProject.value) {
    try {
      await $ketal.deleteProject({ projectId: project.value.id })

      ElNotification({
        title: 'Project deleted',
        message: 'The project has been successfully deleted',
        type: 'success',
      })

      $router.push($routes.home())
    } catch (error) {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while deleting the project',
        type: 'error',
      })
    }
  } else {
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
}

const isArchived = computed(() => project.value.archived)

const canAdministrate = computed(() => project.value.permissions.includes('admin'))

const canChangeProject = computed(() => canAdministrate.value && !isArchived.value)

const canWrite = computed(() => !isArchived.value &&
  (
    project.value.permissions.some(p => p === 'admin' || p === 'write') ||
    (
      !!project.value.organization &&
      project.value.organization.permissions.some(p => p === 'admin' || p === 'project_write')
    )
  )
)

const canDelete = computed(() => isProject.value ? canAdministrate.value : canWrite.value)

const canPull = computed(() => project.value.permissions.includes('pull'))

const isProjectUser = computed(() => project.value.member)

const deleteButtonLabel = computed(() => isProject.value ? 'Delete project' : 'Delete folder')

const nextVisibility = computed(() => {
  if (project.value.visibility === 'public') {
    return project.value.organization ? 'internal' : 'private'
  }

  return project.value.visibility === 'internal' ? 'private' : 'public'
})

const usersLink = computed(() => $routes.projectUsers(project.value))
const domainModelLink = computed(() => $routes.projectDomainModel(project.value))

const breadcrumb = computed((): BreadcrumbItems => {
  const items = [] as BreadcrumbItems
  let currentFolder: FolderParentOutput | KetalFolder | null = folder.value

  while (currentFolder) {
    const isRootFolder = currentFolder.parent === null

    items.push({
      text: isRootFolder ? project.value.title : currentFolder.name,
      href: $routes.folder(project.value, currentFolder),
      disabled: currentFolder.id === folder.value.id,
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

const isLoggedIn = computed(() => isAuthenticated(status.value, data.value))
</script>
