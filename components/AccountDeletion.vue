<template>
  <AccountSection
    title="Delete account"
    description="Deleting your account erases all of your information. This cannot be undone."
  >
    <el-popconfirm
      title="Delete your account? All of your information will be erased, and this cannot be undone."
      confirm-button-text="Delete my account"
      confirm-button-type="danger"
      :icon="WarningFilled"
      icon-color="var(--el-color-danger)"
      :width="320"
      @confirm="onDelete"
    >
      <template #reference>
        <el-button class="AccountDeletion-button" type="danger" plain>
          Delete my account
        </el-button>
      </template>
    </el-popconfirm>
  </AccountSection>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'

const { $ketal } = useNuxtApp()
const { signOut } = useAuth()

const onDelete = async (): Promise<void> => {
  try {
    await $ketal.closeMyAccount()

    ElNotification({
      title: 'Account deleted',
      message: 'Your account has been successfully deleted',
      type: 'success',
    })

    await signOut({ callbackUrl: '/' })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while deleting your account',
      type: 'error',
    })
  }
}
</script>

<style scoped>
.AccountDeletion-button {
  margin-top: 1.25rem;
}
</style>
