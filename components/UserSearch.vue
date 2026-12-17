<template>
  <el-autocomplete
    v-model="state"
    :fetch-suggestions="querySearchAsync"
    placeholder="Search users to add..."
    value-key="username"
    class="user-search"
    @select="handleSelect"
  />
</template>

<script setup lang="ts">
import type { UserListItemOutput } from '~/api/ketal'

const { $ketal } = useNuxtApp()

const props = defineProps<{
  searchWithinOrganizationId?: string | null
}>()

const emit = defineEmits(['selected'])

const state = ref('')

const querySearchAsync = async (queryString: string, cb: (arg: any) => void) => {
  if (queryString.trim().length === 0) {
    cb([])
    return
  }

  const items = props.searchWithinOrganizationId
    ? await $ketal.searchOrganizationMembers({
        organizationId: props.searchWithinOrganizationId,
        search: queryString,
      })
    : await $ketal.searchUsers({ search: queryString })

  cb(items)
}

const handleSelect = (item: UserListItemOutput) => {
  emit('selected', item)
}
</script>

<style>
.el-autocomplete.user-search,
.el-autocomplete.user-search .el-input,
.el-autocomplete.user-search input,
.el-autocomplete.user-search .el-input__wrapper {
  width: 100%;
}

.el-autocomplete.user-search {
  margin-bottom: 1rem;
  max-width: 28rem;
}
</style>
