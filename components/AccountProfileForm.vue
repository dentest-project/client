<template>
  <AccountSection
    title="Profile"
    description="Your username and the email address of your account."
  >
    <form class="AccountSection-form" @submit.prevent="onSubmit">
      <DomainField v-slot="{ id }" label="Username">
        <el-input
          :id="id"
          v-model="username"
          autocomplete="username"
          maxlength="50"
          required
        />
      </DomainField>
      <DomainField v-slot="{ id }" label="Email">
        <el-input
          :id="id"
          v-model="email"
          autocomplete="email"
          maxlength="255"
          required
          type="email"
        />
      </DomainField>
      <div class="AccountSection-formActions">
        <el-button type="primary" native-type="submit" :loading="saving">
          Save profile
        </el-button>
      </div>
    </form>
  </AccountSection>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import {
  UpdateMyPersonalInformationErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import { loggedInUser } from '~/helpers/auth'

const { $ketal } = useNuxtApp()
const { data, getSession } = useAuth()

const username = ref(loggedInUser(data.value).username)
const email = ref(loggedInUser(data.value).email)
const saving = ref(false)

const onSubmit = async (): Promise<void> => {
  saving.value = true
  try {
    await $ketal.updateMyPersonalInformation({
      username: username.value,
      email: email.value,
    })
    await getSession()

    ElNotification({
      title: 'Profile saved',
      message: 'Your username and email are up to date',
      type: 'success',
    })
  } catch (error) {
    if (
      isKetalJsonRpcError(error) &&
      error.code === UpdateMyPersonalInformationErrorCode.UserAlreadyExists
    ) {
      ElNotification({
        title: 'Already taken',
        message: 'Another account already uses this username or this email.',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while saving your profile.',
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}
</script>
