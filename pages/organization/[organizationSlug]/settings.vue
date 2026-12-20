<template>
  <el-main class="Page">
    <OrganizationNav :organization="organization" active="settings" heading />
    <el-form
      v-if="canChangeOrganization"
      class="Settings-form"
      label-position="top"
      @submit.prevent="onNameSubmitted"
    >
      <el-form-item label="Name">
        <el-input v-model="name" maxlength="255" />
      </el-form-item>
      <el-button
        type="primary"
        native-type="submit"
        :loading="saving"
        :disabled="name === organization.name || name.trim().length === 0"
      >
        Save
      </el-button>
    </el-form>
    <div class="Settings-rows">
      <SettingsRow
        v-if="canAdministrate"
        title="Issue trackers"
        description="Connect an issue tracker to link the features of this organization to its issues."
      >
        <OrganizationIssueTrackersLink :organization="organization" />
      </SettingsRow>
      <SettingsRow
        title="Leave this organization"
        description="You lose your access to its projects until an administrator adds you again."
      >
        <LeaveButton label="Leave organization" @left="onOrganizationLeft" />
      </SettingsRow>
      <SettingsRow
        v-if="canAdministrate"
        title="Delete this organization"
        description="Its projects are deleted with it. This cannot be undone."
      >
        <DeleteButton
          label="Delete organization"
          @deleted="onOrganizationDeleted"
        />
      </SettingsRow>
    </div>
  </el-main>
</template>

<script setup async lang="ts">
import { ElNotification } from 'element-plus'
import { RenameOrganizationErrorCode, isKetalJsonRpcError } from '~/api/ketal'

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()

const organization = ref(
  await $ketal.showOrganization({
    organizationSlug: params.organizationSlug as string,
  }),
)
const name = ref(organization.value.name)
const saving = ref(false)

useHead({
  title: `Settings - ${organization.value.name} | Dentest`,
})

const canAdministrate = computed(() =>
  organization.value.permissions.includes('admin'),
)

const canChangeOrganization = computed(
  () => canAdministrate.value && !organization.value.archived,
)

const onNameSubmitted = async () => {
  saving.value = true

  try {
    const renamed = await $ketal.renameOrganization({
      organizationId: organization.value.id,
      name: name.value,
    })

    ElNotification({
      title: 'Organization name updated',
      message: 'The organization name has been successfully updated',
      type: 'success',
    })

    if (renamed.slug !== params.organizationSlug) {
      await $router.push($routes.organizationSettings(renamed.slug))

      return
    }

    organization.value = await $ketal.showOrganization({
      organizationSlug: renamed.slug,
    })
    name.value = organization.value.name
  } catch (error) {
    ElNotification(
      isKetalJsonRpcError(error) &&
        error.code === RenameOrganizationErrorCode.OrganizationAlreadyExists
        ? {
            title: 'Already taken',
            message: 'The organization name already exists',
            type: 'error',
          }
        : {
            title: 'An error occurred',
            message: 'An error occurred while updating the organization name',
            type: 'error',
          },
    )
  } finally {
    saving.value = false
  }
}

const onOrganizationLeft = async () => {
  try {
    await $ketal.leaveOrganization({ organizationId: organization.value.id })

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
    await $ketal.deleteOrganization({ organizationId: organization.value.id })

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
