<template>
  <HomeContent v-if="!isLoggedIn" />
  <el-main v-else class="Page">
    <ActionsBar>
      <AddProjectButton @click="createProjectDialog = true" />
      <AddOrganizationButton @click="createOrganizationDialog = true" />
    </ActionsBar>
    <section v-if="organizations.length > 0" class="Home-section">
      <h2>Organizations</h2>
      <OrganizationsTable :organizations="organizations" />
    </section>
    <section v-if="projects.length > 0" class="Home-section">
      <h2>Projects</h2>
      <ProjectsTable :projects="projects" show-organization />
    </section>
    <EmptyState v-if="shouldDisplayEmptyMessage" :icon="DataBoard">
      <template #description>
        <p class="Home-empty">
          You're not part of any project nor organization on Dentest. If you
          joined Dentest via your company, please ask an administrator to add you
          to the company's organization or project.
        </p>
        <p class="Home-empty">
          Otherwise, you can start by creating your first project by clicking on
          the according button. You'll then be able to create directories, specify
          features, manage collaborators, and, if you are a developer, pull the
          features as Gherkin files alongside your code.
        </p>
      </template>
    </EmptyState>
  </el-main>
  <CreateOrganizationDialog
    v-model="createOrganizationDialog"
    @created="loadOrganizations"
  />
  <CreateProjectDialog v-model="createProjectDialog" @created="loadProjects" />
</template>

<script setup async lang="ts">
import { DataBoard } from '@element-plus/icons-vue'
import type {
  ListMyOrganizationsResult,
  ListMyProjectsResult,
} from '~/api/ketal'
import { isAuthenticated } from '~/helpers/auth'

useHead({
  title: 'Dentest, a BDD solution',
})

definePageMeta({
  auth: false,
})

const { $ketal } = useNuxtApp()
const { status, data } = useAuth()

const organizations = ref<ListMyOrganizationsResult>([])
const projects = ref<ListMyProjectsResult>([])
const createOrganizationDialog = ref(false)
const createProjectDialog = ref(false)

const loadOrganizations = async () => {
  organizations.value = await $ketal.listMyOrganizations()
}

const loadProjects = async () => {
  projects.value = await $ketal.listMyProjects()
}

if (isAuthenticated(status.value, data.value)) {
  const result = await $ketal.listMyOrganizationsAndProjects()
  organizations.value = result.organizations
  projects.value = result.projects
}

const isLoggedIn = computed(() => isAuthenticated(status.value, data.value))

const shouldDisplayEmptyMessage = computed(
  () => organizations.value.length === 0 && projects.value.length === 0,
)
</script>

<style scoped>
.Home-section + .Home-section {
  margin-top: 2rem;
}

.Home-empty {
  color: var(--el-text-color-regular);
  margin: 0 auto 0.75rem;
  max-width: 65ch;
}
</style>
