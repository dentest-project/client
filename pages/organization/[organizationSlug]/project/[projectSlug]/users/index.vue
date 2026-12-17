<template>
  <el-main class="Page">
    <Breadcrumb :items="breadcrumb" />
    <h1>Project "{{ project.title }}" users</h1>
    <UsersTable
      :context="Context.Project"
      :users="users"
      :search-users-within-organization-id="project.organization?.id ?? null"
      @added="onUserAdded"
      @updated="onUserUpdated"
      @removed="onUserRemoved"
    />
  </el-main>
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
import {
  AddUserToProjectErrorCode,
  ChangeProjectMemberPermissionsErrorCode,
  RemoveUserFromProjectErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type { ProjectMemberOutput, UserListItemOutput } from '~/api/ketal'
import {
  type BreadcrumbItems,
  Context,
} from '~/types'

const { $ketal, $routes } = useNuxtApp()
const { params } = useRoute()

const project = ref(await $ketal.showProject({
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
}))
const loadUsers = () => $ketal.listProjectMembers({ projectId: project.value.id })
const users = ref(await loadUsers())

const onUserAdded = async (user: UserListItemOutput) => {
  try {
    await $ketal.addUserToProject({
      projectId: project.value.id,
      userId: user.id,
    })
    ElNotification({
      title: 'User added',
      message: 'The user has been successfully added to the project',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === AddUserToProjectErrorCode.UserAlreadyPartOfProject) {
      ElNotification({
        title: 'User already in',
        message: 'The user is already part of the project',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while adding the user to the project',
        type: 'error',
      })
    }
  }
}

const onUserRemoved = async (user: ProjectMemberOutput) => {
  try {
    await $ketal.removeUserFromProject({
      projectId: project.value.id,
      userId: user.user.id,
    })
    ElNotification({
      title: 'User removed',
      message: 'The user has been successfully removed from the project',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === RemoveUserFromProjectErrorCode.ProjectNeedsAnAdministrator) {
      ElNotification({
        title: 'Last administrator',
        message: 'The last administrator of the project cannot be removed',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while removing the user from the project',
        type: 'error',
      })
    }
  }
}

const onUserUpdated = async (user: ProjectMemberOutput) => {
  try {
    await $ketal.changeProjectMemberPermissions({
      projectId: project.value.id,
      userId: user.user.id,
      permissions: user.permissions,
    })
    ElNotification({
      title: 'User updated',
      message: 'The project user has been successfully updated',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === ChangeProjectMemberPermissionsErrorCode.ProjectNeedsAnAdministrator) {
      ElNotification({
        title: 'Last administrator',
        message: 'The last administrator of the project must stay administrator',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while updating the project user',
        type: 'error',
      })
    }
    await reload()
  }
}

const reload = async () => {
  users.value = await loadUsers()
}

const breadcrumb = computed((): BreadcrumbItems => (
  project.value.organization
    ? [
        {
          text: project.value.organization.name,
          href: $routes.organization(project.value.organization.slug),
          disabled: false,
        }
      ]
    : []
).concat([
  {
    text: project.value.title,
    href: $routes.project(project.value),
    disabled: false
  },
  {
    text: 'Users',
    href: '',
    disabled: true,
  }
]))

const title = computed(() => project.value.organization ? `Users - ${project.value.title} - ${project.value.organization.name} | Dentest` : `Users - ${project.value.title} | Dentest`)

useHead({
  title
})
</script>
