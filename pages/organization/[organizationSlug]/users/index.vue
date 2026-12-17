<template>
  <el-main class="Page">
    <Breadcrumb :items="breadcrumb" />
    <h1>Organization "{{ organization.name }}" users</h1>
    <UsersTable
      :context="Context.Organization"
      :users="users"
      @added="onUserAdded"
      @updated="onUserUpdated"
      @removed="onUserRemoved"
    />
  </el-main>
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
import {
  AddUserToOrganizationErrorCode,
  ChangeOrganizationMemberPermissionsErrorCode,
  RemoveUserFromOrganizationErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type { OrganizationMemberOutput, UserListItemOutput } from '~/api/ketal'
import {
  type BreadcrumbItems,
  Context,
} from '~/types'

const { $ketal, $routes } = useNuxtApp()
const { params } = useRoute()

const organization = ref(await $ketal.showOrganization({ organizationSlug: params.organizationSlug as string }))
const loadUsers = () => $ketal.listOrganizationMembers({ organizationId: organization.value.id })
const users = ref(await loadUsers())

const onUserAdded = async (user: UserListItemOutput) => {
  try {
    await $ketal.addUserToOrganization({
      organizationId: organization.value.id,
      userId: user.id,
    })
    ElNotification({
      title: 'User added',
      message: 'The user has been successfully added to the organization',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (
      isKetalJsonRpcError(error) &&
      error.code ===
        AddUserToOrganizationErrorCode.UserAlreadyPartOfOrganization
    ) {
      ElNotification({
        title: 'User already in',
        message: 'The user is already part of the organization',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while adding the user to the organization',
        type: 'error',
      })
    }
  }
}

const onUserRemoved = async (user: OrganizationMemberOutput) => {
  try {
    await $ketal.removeUserFromOrganization({
      organizationId: organization.value.id,
      userId: user.user.id,
    })
    ElNotification({
      title: 'User removed',
      message: 'The user has been successfully removed from the organization',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (
      isKetalJsonRpcError(error) &&
      error.code ===
        RemoveUserFromOrganizationErrorCode.OrganizationNeedsAnAdministrator
    ) {
      ElNotification({
        title: 'Last administrator',
        message: 'The last administrator of the organization cannot be removed',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message:
          'An error occurred while removing the user from the organization',
        type: 'error',
      })
    }
  }
}

const onUserUpdated = async (user: OrganizationMemberOutput) => {
  try {
    await $ketal.changeOrganizationMemberPermissions({
      organizationId: organization.value.id,
      userId: user.user.id,
      permissions: user.permissions,
    })
    ElNotification({
      title: 'User updated',
      message: 'The organization user has been successfully updated',
      type: 'success',
    })
    await reload()
  } catch (error) {
    if (
      isKetalJsonRpcError(error) &&
      error.code ===
        ChangeOrganizationMemberPermissionsErrorCode.OrganizationNeedsAnAdministrator
    ) {
      ElNotification({
        title: 'Last administrator',
        message: 'The last administrator of the organization must stay administrator',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while updating the organization user',
        type: 'error',
      })
    }
    await reload()
  }
}

const reload = async () => {
  users.value = await loadUsers()
}

const breadcrumb = computed(
  (): BreadcrumbItems => [
    {
      text: organization.value.name,
      href: $routes.organization(organization.value.slug),
      disabled: false,
    },
    {
      text: 'Users',
      href: '',
      disabled: true,
    },
  ],
)

useHead({
  title: `Users - ${organization.value.name} | Dentest`,
})
</script>
