<template>
  <el-main>
    <h1 v-if="!isLoggedIn || !canChangeOrganization">{{ organizationName }}</h1>
    <EditableTitle v-else v-model="organizationName" label="Organization name" @submit="onNameSubmitted" />
    <ActionsBar>
      <AddProjectButton v-if="canCreateProject" @click="createProjectDialog = true" />
      <UsersLink v-if="canAdministrateOrganization" :to="`/organization/${organization.slug}/users`" />
      <OrganizationIssueTrackersLink v-if="canAdministrateOrganization" :organization="organization" />
      <LeaveButton v-if="isOrganizationUser" label="Leave organization" @left="onOrganizationLeft" />
      <DeleteButton v-if="canAdministrateOrganization" label="Delete organization" @deleted="onOrganizationDeleted" />
    </ActionsBar>
    <el-row :gutter="20">
      <el-col v-for="project in projects" :span="6" :md="6" :sm="12" :xs="24">
        <ProjectCard :project="project" />
      </el-col>
    </el-row>
    <Panel v-if="projects.length === 0 && isOrganizationUser" type="warning">
      <el-text size="default">
        This organization has no project yet. You can create one by clicking on the button above.
      </el-text>
    </Panel>
  </el-main>
  <CreateProjectDialog v-model="createProjectDialog" :organization="organization" @created="onProjectCreated" />
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
import { RenameOrganizationErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import { isAuthenticated } from '~/helpers/auth'

definePageMeta({
  auth: false
})

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()
const { status, data } = useAuth()

const organization = await $ketal.showOrganization({ organizationSlug: params.organizationSlug as string })
const organizationName = ref(organization.name)
const createProjectDialog = ref(false)

const loadProjects = () => $ketal.listOrganizationProjects({ organizationId: organization.id })

const projects = ref(await loadProjects())

useHead({
  title: `${organization.name} | Dentest`
})

const onProjectCreated = () => {
  reloadProjects()
}

const onNameSubmitted = async () => {
  try {
    if (organizationName.value === organization.name) {
      return
    }

    const newOrganization = await $ketal.renameOrganization({
      organizationId: organization.id,
      name: organizationName.value,
    })

    ElNotification({
      title: 'Organization name updated',
      message: 'The organization name has been successfully updated',
      type: 'success',
    })

    $router.push($routes.organization(newOrganization.slug))
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === RenameOrganizationErrorCode.OrganizationAlreadyExists) {
      ElNotification({
        title: 'Already taken',
        message: 'The organization name already exists',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while updating the organization name',
        type: 'error',
      })
    }
  }
}

const onOrganizationLeft = async () => {
  try {
    await $ketal.leaveOrganization({ organizationId: organization.id })

    ElNotification({
      title: 'Organization left',
      message: 'The organization has been successfully left',
      type: 'success',
    })

    $router.push($routes.home())
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while leaving the organization',
      type: 'error',
    })
  }
}

const onOrganizationDeleted = async () => {
  try {
    await $ketal.deleteOrganization({ organizationId: organization.id })

    ElNotification({
      title: 'Organization deleted',
      message: 'The organization has been successfully deleted',
      type: 'success',
    })

    $router.push($routes.home())
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while deleting the organization',
      type: 'error',
    })
  }
}

const reloadProjects = async () => {
  projects.value = await loadProjects()
}

const canAdministrateOrganization = computed(() => organization.permissions.includes('admin'))

const canChangeOrganization = computed(() => canAdministrateOrganization.value && !organization.archived)

const canCreateProject = computed(() => !organization.archived && organization.permissions.some(
  (p) => p === 'admin' || p === 'project_create'
))

const isOrganizationUser = computed(() => organization.permissions.length > 0)

const isLoggedIn = computed(() => isAuthenticated(status.value, data.value))
</script>
