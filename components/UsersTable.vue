<template>
  <UserSearch :search-within-organization-id="searchUsersWithinOrganizationId" @selected="onUserAdd" />
  <el-table :data="sortedUsers" :row-key="(row) => row.user.id" empty-text="No member yet. Search a user above to add one.">
    <el-table-column label="Member" min-width="140">
      <template #default="{ row }">
        <span class="UsersTable-username">{{ row.user.username }}</span>
      </template>
    </el-table-column>
    <el-table-column label="Permissions" min-width="320">
      <template #default="{ row }">
        <UserPermissions :user="row" :context="context" @update:permissions="onUserUpdated" />
      </template>
    </el-table-column>
    <el-table-column width="170" align="right" fixed="right">
      <template #default="{ row }">
        <LeaveButton label="Remove user" @left="onUserRemoved({ ...row })" />
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import type { OrganizationMemberOutput, ProjectMemberOutput, UserListItemOutput } from '~/api/ketal'
import { Context } from '~/types'

const props = defineProps<{
  users: OrganizationMemberOutput[] | ProjectMemberOutput[],
  context: Context,
  searchUsersWithinOrganizationId?: string | null
}>()

const emit = defineEmits(['added', 'updated', 'removed'])

const sortedUsers = computed(() => [...props.users].sort((left, right) =>
  left.user.username.localeCompare(right.user.username, undefined, { sensitivity: 'base' }),
))

const onUserAdd = (user?: UserListItemOutput) => {
  if (user) {
    emit('added', user)
  }
}

const onUserUpdated = (user: OrganizationMemberOutput | ProjectMemberOutput) => {
  emit('updated', user)
}

const onUserRemoved = (user: OrganizationMemberOutput | ProjectMemberOutput) => {
  emit('removed', user)
}
</script>

<style scoped>
.UsersTable-username {
  font-weight: 500;
}
</style>
