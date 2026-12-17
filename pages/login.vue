<template>
  <AuthCard title="Log in">
    <LoginForm @submit="onSubmit" />
    <template #footer>
      <NuxtLink class="login-switch-to-register" :to="$routes.register()">Don't have an account yet? Register instead ;)</NuxtLink>
      <NuxtLink class="login-switch-to-reset-password" :to="$routes.resetPassword()">Forgot your password?</NuxtLink>
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import {
  LoginErrorCode,
  isKetalJsonRpcError
} from '~/api/ketal'
import type { LoginParams } from '~/api/ketal'
import { logIn } from '~/helpers/auth'

const { $router } = useNuxtApp()
const route = useRoute()

const destinationAfterLogin = (): string => {
  const redirect = route.query.redirect

  const isLocal =
    typeof redirect === 'string' &&
    redirect.startsWith('/') &&
    !redirect.startsWith('//') &&
    !redirect.startsWith('/\\')

  return isLocal ? redirect : '/'
}

definePageMeta({
  title: 'Login | Dentest',
  auth: {
    unauthenticatedOnly: true,
    navigateAuthenticatedTo: '/'
  }
})

useHead({
  title: `Login | Dentest`
})

const onSubmit = async (data: LoginParams): Promise<void> => {
  try {
    await logIn(data)
    ElNotification({
      title: 'Hey!',
      message: 'Welcome back!',
      type: 'success',
    })
    setTimeout(() => { $router.push(destinationAfterLogin()) }, 2000)
  } catch (error) {
    if (isKetalJsonRpcError(error) && error.code === LoginErrorCode.InvalidCredentials) {
      ElNotification({
        title: 'Invalid credentials',
        message: 'This combination username/password does not exist',
        type: 'error',
      })
    } else {
      ElNotification({
        title: 'An error occurred',
        message: 'An error occurred while attempting to log in',
        type: 'error',
      })
    }
  }
}
</script>
