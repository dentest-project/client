<template>
  <AccountSection
    title="Password"
    description="Choose the password you will log in with from now on."
  >
    <form class="AccountSection-form" @submit.prevent="onSubmit">
      <DomainField
        v-slot="{ id }"
        label="New password"
        hint="Between 8 and 64 characters."
      >
        <el-input
          :id="id"
          v-model="password"
          autocomplete="new-password"
          maxlength="64"
          minlength="8"
          required
          show-password
          type="password"
        />
      </DomainField>
      <div class="AccountSection-formActions">
        <el-button type="primary" native-type="submit" :loading="saving">
          Change password
        </el-button>
      </div>
    </form>
  </AccountSection>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { loggedInUser } from '~/helpers/auth'

const { $ketal } = useNuxtApp()
const { data } = useAuth()

const password = ref('')
const saving = ref(false)

const onSubmit = async (): Promise<void> => {
  const { username, email } = loggedInUser(data.value)

  saving.value = true
  try {
    await $ketal.updateMyPersonalInformation({
      username,
      email,
      password: password.value,
    })
    password.value = ''

    ElNotification({
      title: 'Password changed',
      message: 'Use your new password the next time you log in',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while changing your password.',
      type: 'error',
    })
  } finally {
    saving.value = false
  }
}
</script>
