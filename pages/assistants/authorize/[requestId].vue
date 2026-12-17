<template>
  <el-main class="Page">
    <h1>Connect an assistant</h1>
    <el-card v-if="request" class="AssistantAuthorization" shadow="never">
      <p>
        <strong>{{ request.assistantName }}</strong> asks to use Dentest on your behalf.
      </p>
      <p>It will be able to:</p>
      <ul>
        <li v-for="scope in request.scopes" :key="scope">{{ scopeDescriptions[scope] }}</li>
      </ul>
      <p class="AssistantAuthorization-destination">
        You will then be sent back to <el-text tag="b">{{ request.redirectHost }}</el-text>.
        Only continue if you trust this site.
      </p>
      <div class="AssistantAuthorization-actions">
        <el-button :disabled="isAnswering" @click="onDeny">Deny</el-button>
        <el-button type="primary" :disabled="isAnswering" @click="onApprove">Allow</el-button>
      </div>
    </el-card>
    <el-alert v-else-if="failure" :title="failure" type="error" :closable="false" show-icon />
  </el-main>
</template>

<script setup lang="ts">
import {
  ShowAssistantAuthorizationRequestErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type {
  AssistantAuthorizationRequestOutput,
  AssistantRedirectionOutput,
  AssistantScope,
} from '~/api/ketal/outputs'

definePageMeta({
  auth: false,
})

useHead({
  title: 'Connect an assistant | Dentest',
})

const scopeDescriptions: Record<AssistantScope, string> = {
  read: 'read the organizations, projects and features you can see',
  write: 'change them with your rights',
}

const { $ketal, $routes } = useNuxtApp()
const { status } = useAuth()
const route = useRoute()
const requestId = String(route.params.requestId)

const request = ref<AssistantAuthorizationRequestOutput | null>(null)
const failure = ref<string | null>(null)
const isAnswering = ref(false)

const describe = (error: unknown): string => {
  if (
    isKetalJsonRpcError(error) &&
    error.code === ShowAssistantAuthorizationRequestErrorCode.AssistantAuthorizationRequestExpired
  ) {
    return 'This request has expired. Please connect the assistant again.'
  }
  if (
    isKetalJsonRpcError(error) &&
    error.code === ShowAssistantAuthorizationRequestErrorCode.AssistantAuthorizationRequestNotFound
  ) {
    return 'This request no longer exists. Please connect the assistant again.'
  }

  return 'An error occurred while reading this request.'
}

const answer = async (
  answering: () => Promise<AssistantRedirectionOutput>,
): Promise<void> => {
  isAnswering.value = true
  try {
    const { redirectUri } = await answering()
    await navigateTo(redirectUri, { external: true })
  } catch (error) {
    request.value = null
    failure.value = describe(error)
    isAnswering.value = false
  }
}

const onApprove = () =>
  answer(() => $ketal.approveAssistantAuthorizationRequest({ requestId }))

const onDeny = () =>
  answer(() => $ketal.denyAssistantAuthorizationRequest({ requestId }))

if (status.value === 'authenticated') {
  try {
    request.value = await $ketal.showAssistantAuthorizationRequest({ requestId })
  } catch (error) {
    failure.value = describe(error)
  }
} else {
  await navigateTo({ path: $routes.login(), query: { redirect: route.fullPath } })
}
</script>

<style scoped>
.AssistantAuthorization {
  max-width: 40rem;
}

.AssistantAuthorization-destination {
  margin-top: 1.5rem;
}

.AssistantAuthorization-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}
</style>
