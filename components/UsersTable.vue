<template>
  <UserSearch :search-within-organization-id="searchUsersWithinOrganizationId" @selected="onUserAdd" />
  <table class="el-table el-table--striped">
    <tbody>
    <UsersTableRow
      v-for="(user, index) in sortedUsers"
      :key="user.user.id"
      :user="user"
      :row-index="index"
      :context="context"
      @update:permissions="onUserUpdated"
      @remove="onUserRemoved"
    />
    </tbody>
  </table>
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
table {
  width: 100%;
}
</style>
