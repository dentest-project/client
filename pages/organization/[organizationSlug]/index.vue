<template>
  <el-main class="Page">
    <OrganizationNav :organization="organization" active="projects" heading />
    <ActionsBar v-if="canCreateProject && projects.length > 0">
      <AddProjectButton @click="createProjectDialog = true" />
    </ActionsBar>
    <ProjectsTable v-if="projects.length > 0" :projects="projects" />
    <section v-else-if="canCreateProject" class="OrganizationStart">
      <h2>Create your first project</h2>
      <p>A project holds the domain and the features of one product.</p>
      <AddProjectButton @click="createProjectDialog = true" />
    </section>
    <EmptyState
      v-else
      :icon="DataBoard"
      description="This organization has no project yet."
    />
  </el-main>
  <CreateProjectDialog v-model="createProjectDialog" :organization="organization" @created="onProjectCreated" />
</template>

<script setup async lang="ts">
import { DataBoard } from '@element-plus/icons-vue'

definePageMeta({
  auth: false
})

const { $ketal } = useNuxtApp()
const { params } = useRoute()

const organization = await $ketal.showOrganization({ organizationSlug: params.organizationSlug as string })
const createProjectDialog = ref(false)

const loadProjects = () => $ketal.listOrganizationProjects({ organizationId: organization.id })

const projects = ref(await loadProjects())

useHead({
  title: `${organization.name} | Dentest`
})

const onProjectCreated = () => {
  reloadProjects()
}

const reloadProjects = async () => {
  projects.value = await loadProjects()
}

const canCreateProject = computed(() => !organization.archived && organization.permissions.some(
  (p) => p === 'admin' || p === 'project_create'
))

</script>

<style scoped>
.OrganizationStart {
  max-width: 40rem;
}

.OrganizationStart h2 {
  font-size: 1.125rem;
  padding: 0;
}

.OrganizationStart p {
  color: var(--el-text-color-regular);
  line-height: 1.55;
  margin: 0.25rem 0 0.75rem;
}
</style>
