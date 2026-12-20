<template>
  <el-main class="Page">
    <OrganizationNav :organization="organization" active="settings" />
    <Breadcrumb :items="breadcrumb" />
    <h1>Issue trackers</h1>

    <el-row :gutter="20">
      <el-col v-for="configuration in configurations" :key="configuration.issueTracker" :lg="8" :md="12" :sm="24" :xs="24">
        <IssueTrackerConfigurationForm
          :issue-tracker-configuration="configuration"
          :organization="organization"
          @deleted="load"
          @saved="load"
        />
      </el-col>
    </el-row>

    <div class="new-trackers" v-if="availableNewTrackers.length > 0">
      <IssueTrackerButton v-for="issueTracker in availableNewTrackers" :issue-tracker="issueTracker" @click="() => addNewConfiguration(issueTracker)" />
    </div>
  </el-main>
</template>

<script setup async lang="ts">
import type { OrganizationIssueTrackerOutput } from '~/api/ketal'
import { IssueTracker } from '~/types'
import type { BreadcrumbItems } from '~/types'

const { $ketal, $routes } = useNuxtApp()
const { params } = useRoute()

const organization = ref(await $ketal.showOrganization({ organizationSlug: params.organizationSlug as string }))
const configurations = ref<OrganizationIssueTrackerOutput[]>([])

const load = async () => {
  configurations.value = await $ketal.listOrganizationIssueTrackers({ organizationId: organization.value.id })
}

const addNewConfiguration = (issueTracker: IssueTracker) => {
  configurations.value.push({
    issueTracker,
    userIdentifier: '',
    accessToken: '',
    apiUrl: '',
    id: ''
  })
}

await load()

const breadcrumb = computed((): BreadcrumbItems => [
  {
    text: 'Settings',
    href: $routes.organizationSettings(organization.value.slug),
    disabled: false,
  },
  {
    text: 'Issue trackers',
    href: '',
    disabled: true,
  }
])

const availableNewTrackers = computed(() => (Object.values(IssueTracker) as IssueTracker[])
  .filter((issueTracker) => !configurations.value.map(c => c.issueTracker).includes(issueTracker)))

useHead({
  title: `Issue trackers - ${organization.value.name} | Dentest`
})
</script>
