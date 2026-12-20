<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="settings" heading />
    <el-form
      v-if="canChangeProject"
      class="Settings-form"
      label-position="top"
      @submit.prevent="onGeneralSubmitted"
    >
      <el-form-item label="Name">
        <el-input v-model="title" maxlength="255" />
      </el-form-item>
      <el-form-item label="Description">
        <el-input
          v-model="description"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 6 }"
          maxlength="1024"
          placeholder="What this project specifies, and for whom"
        />
      </el-form-item>
      <el-button
        type="primary"
        native-type="submit"
        :loading="saving"
        :disabled="!hasGeneralChanges || title.trim().length === 0"
      >
        Save
      </el-button>
    </el-form>
    <div class="Settings-rows">
      <SettingsRow
        v-if="canChangeProject"
        title="Visibility"
        :description="visibilityDescription"
      >
        <VisibilityButton
          :visibility="project.visibility"
          @click="onVisibilityUpdated"
        />
      </SettingsRow>
      <SettingsRow
        v-if="canPull"
        title="Pull token"
        description="Developers use it to pull the features as Gherkin files alongside their code."
      >
        <GetPullTokenButton @click="getPullTokenDialog = true" />
      </SettingsRow>
      <SettingsRow
        v-if="project.member"
        title="Leave this project"
        description="You lose your access until an administrator adds you again."
      >
        <LeaveButton label="Leave project" @left="onProjectLeft" />
      </SettingsRow>
      <SettingsRow
        v-if="canAdministrate"
        title="Delete this project"
        description="Its features, domain model and fixtures are deleted with it. This cannot be undone."
      >
        <DeleteButton label="Delete project" @deleted="onDeleted" />
      </SettingsRow>
    </div>
  </el-main>
  <GetPullTokenDialog
    v-if="canPull"
    v-model="getPullTokenDialog"
    :project="project"
  />
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
import { RenameProjectErrorCode, isKetalJsonRpcError } from '~/api/ketal'
import type { KetalProject } from '~/api/ketal'

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()

const loadProject = () =>
  $ketal.showProjectWithOrganization({
    projectSlug: params.projectSlug as string,
    organizationSlug: (params.organizationSlug as string | undefined) ?? null,
  })

const project = ref<KetalProject>(await loadProject())
const title = ref(project.value.title)
const description = ref(project.value.description)
const saving = ref(false)
const getPullTokenDialog = ref(false)

useHead({
  title: `Settings - ${project.value.title}${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`,
})

const canAdministrate = computed(() =>
  project.value.permissions.includes('admin'),
)

const canChangeProject = computed(
  () => canAdministrate.value && !project.value.archived,
)

const canPull = computed(() => project.value.permissions.includes('pull'))

const hasGeneralChanges = computed(
  () =>
    title.value !== project.value.title ||
    description.value !== project.value.description,
)

const nextVisibility = computed(() => {
  if (project.value.visibility === 'public') {
    return project.value.organization ? 'internal' : 'private'
  }

  return project.value.visibility === 'internal' ? 'private' : 'public'
})

const visibilityDescription = computed(
  () =>
    ({
      public: 'Anyone can read this project.',
      internal: 'Members of the organization can read this project.',
      private: 'Only the members of this project can read it.',
    })[project.value.visibility],
)

const reload = async () => {
  project.value = await loadProject()
  title.value = project.value.title
  description.value = project.value.description
}

const onGeneralSubmitted = async () => {
  saving.value = true

  try {
    if (description.value !== project.value.description) {
      await $ketal.describeProject({
        projectId: project.value.id,
        description: description.value,
      })
    }

    if (title.value !== project.value.title) {
      const renamed = await $ketal.renameProject({
        projectId: project.value.id,
        title: title.value,
      })

      if (renamed.slug !== params.projectSlug) {
        await $router.push(
          $routes.projectSettings({ ...project.value, slug: renamed.slug }),
        )

        return
      }
    }

    await reload()

    ElNotification({
      title: 'Project updated',
      message: 'The project has been successfully updated',
      type: 'success',
    })
  } catch (error) {
    ElNotification(
      isKetalJsonRpcError(error) &&
        error.code === RenameProjectErrorCode.ProjectAlreadyExists
        ? {
            title: 'Already taken',
            message: 'The project name already exists',
            type: 'error',
          }
        : {
            title: 'An error occurred',
            message: 'An error occurred while updating the project',
            type: 'error',
          },
    )
  } finally {
    saving.value = false
  }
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
}
</script>

<style scoped>
.Settings-form {
  margin-bottom: 1.5rem;
  max-width: 36rem;
}

.Settings-rows {
  border-top: 1px solid var(--el-border-color-light);
}
</style>
