<template>
  <section class="AccessTokens" aria-labelledby="access-tokens-title">
    <div class="AccessTokens-header">
      <div>
        <h2 id="access-tokens-title">Access tokens</h2>
        <p class="AccessTokens-description">
          An access token lets an agent or a script use Dentest on your behalf, without your
          password. It can never change your account, your assistants or your access tokens.
        </p>
      </div>
      <el-button
        v-if="!creating"
        class="AccessTokens-new"
        type="primary"
        @click="onStartCreating"
      >
        New access token
      </el-button>
    </div>

    <div
      v-if="createdToken"
      ref="revealElement"
      class="AccessTokens-reveal"
      role="status"
      tabindex="-1"
    >
      <p class="AccessTokens-revealTitle">
        <el-icon><WarningFilled /></el-icon>
        <span>Copy the token of “{{ createdToken.name }}” now. It will not be shown again.</span>
      </p>
      <div class="AccessTokens-secret">
        <code class="AccessTokens-secretValue">{{ createdToken.token }}</code>
        <CopyButton @click="onCopy" />
      </div>
      <el-button link type="primary" @click="createdToken = null">I have copied it</el-button>
    </div>

    <form v-if="creating" class="AccessTokens-form" @submit.prevent="onCreate">
      <DomainField
        v-slot="{ id }"
        class="AccessTokens-name"
        label="Name"
        hint="What will use this token, such as the name of an agent or a pipeline."
        :error="nameError"
      >
        <el-input
          :id="id"
          ref="nameInput"
          v-model="name"
          maxlength="100"
          @input="nameError = null"
        />
      </DomainField>
      <DomainField label="It can">
        <el-radio-group v-model="access" aria-label="It can">
          <el-radio-button value="read">Read</el-radio-button>
          <el-radio-button value="write">Read and write</el-radio-button>
        </el-radio-group>
      </DomainField>
      <DomainField v-slot="{ id }" class="AccessTokens-lifetime" label="Expires">
        <el-select :id="id" v-model="lifetime">
          <el-option
            v-for="choice in lifetimes"
            :key="choice.value"
            :label="choice.label"
            :value="choice.value"
          />
        </el-select>
      </DomainField>
      <div class="AccessTokens-formActions">
        <el-button type="primary" native-type="submit" :loading="saving">Create token</el-button>
        <el-button :disabled="saving" @click="creating = false">Cancel</el-button>
      </div>
    </form>

    <p v-if="accessTokens.length === 0 && !creating" class="AccessTokens-empty">
      You have no access token yet. Create one to let an agent call the Dentest API.
    </p>
    <el-table v-else-if="accessTokens.length > 0" :data="accessTokens">
      <el-table-column label="Name" min-width="160">
        <template #default="{ row }">
          <span class="AccessTokens-tokenName">{{ row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column label="Can" min-width="130">
        <template #default="{ row }">
          <el-tag v-for="scope in row.scopes" :key="scope" class="AccessTokens-scope">
            {{ scope }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Created" min-width="110">
        <template #default="{ row }">{{ dayOf(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="Expires" min-width="150">
        <template #default="{ row }">
          <el-tag v-if="isExpired(row)" type="danger" effect="dark">
            Expired {{ dayOf(row.expiresAt) }}
          </el-tag>
          <span v-else-if="row.expiresAt">{{ dayOf(row.expiresAt) }}</span>
          <span v-else class="AccessTokens-muted">Never</span>
        </template>
      </el-table-column>
      <el-table-column label="Last used" min-width="150">
        <template #default="{ row }">
          <span v-if="row.lastUsedAt">{{ new Date(row.lastUsedAt).toLocaleString() }}</span>
          <span v-else class="AccessTokens-muted">Never</span>
        </template>
      </el-table-column>
      <el-table-column align="right" min-width="110">
        <template #default="{ row }">
          <el-popconfirm
            :title="`Revoke ${row.name}? Whatever uses it will stop working at once.`"
            confirm-button-text="Revoke"
            confirm-button-type="danger"
            :width="280"
            @confirm="onRevoke(row)"
          >
            <template #reference>
              <el-button type="danger" plain>Revoke</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div class="AccessTokens-usage">
      <h3>Using a token</h3>
      <p>
        Send it in the <code>Authorization</code> header of each JSON-RPC request to
        <code>{{ rpcUrl }}</code>
      </p>
      <pre class="AccessTokens-example"><code>{{ example }}</code></pre>
    </div>
  </section>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'
import type {
  AccessTokenLifetime,
  AccessTokenOutput,
  CreatedAccessTokenOutput,
} from '~/api/ketal/outputs'

const { $ketal } = useNuxtApp()
const rpcUrl = useRuntimeConfig().public.ketalUrl as string

const lifetimes: Array<{ label: string, value: AccessTokenLifetime }> = [
  { label: 'In 30 days', value: '30_days' },
  { label: 'In 90 days', value: '90_days' },
  { label: 'In 1 year', value: '1_year' },
  { label: 'Never', value: 'no_expiry' },
]

const example = `curl ${rpcUrl} \\
  -H "Authorization: Bearer <token>" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc": "2.0", "id": 1, "method": "ListMyProjects"}'`

const accessTokens = ref<Array<AccessTokenOutput>>(await $ketal.listMyAccessTokens())
const loadedAt = Date.now()

const creating = ref(false)
const saving = ref(false)
const name = ref('')
const nameError = ref<string | null>(null)
const access = ref<'read' | 'write'>('read')
const lifetime = ref<AccessTokenLifetime>('90_days')
const createdToken = ref<CreatedAccessTokenOutput | null>(null)
const nameInput = ref<{ focus: () => void } | null>(null)
const revealElement = ref<HTMLElement | null>(null)

const dayOf = (date: string): string => new Date(date).toLocaleDateString()

const isExpired = (accessToken: AccessTokenOutput): boolean =>
  accessToken.expiresAt !== null && new Date(accessToken.expiresAt).getTime() < loadedAt

const onStartCreating = async (): Promise<void> => {
  name.value = ''
  nameError.value = null
  access.value = 'read'
  lifetime.value = '90_days'
  creating.value = true
  await nextTick()
  nameInput.value?.focus()
}

const onCreate = async (): Promise<void> => {
  if (name.value.trim().length === 0) {
    nameError.value = 'Give the token a name, to recognise it later.'
    nameInput.value?.focus()

    return
  }

  saving.value = true
  try {
    const created = await $ketal.createAccessToken({
      name: name.value.trim(),
      scopes: access.value === 'write' ? ['read', 'write'] : ['read'],
      lifetime: lifetime.value,
    })
    const { token: _token, ...accessToken } = created
    accessTokens.value = [...accessTokens.value, accessToken]
    createdToken.value = created
    creating.value = false
    await nextTick()
    revealElement.value?.focus()
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: 'The access token could not be created. Try again in a moment.',
      type: 'error',
    })
  } finally {
    saving.value = false
  }
}

const onCopy = async (): Promise<void> => {
  if (!createdToken.value) {
    return
  }

  try {
    await navigator.clipboard.writeText(createdToken.value.token)

    ElNotification({
      title: 'Token copied',
      message: 'Keep it somewhere safe, like a secrets manager',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'Failed to copy',
      message: 'Select the token and copy it by hand',
      type: 'error',
    })
  }
}

const onRevoke = async (accessToken: AccessTokenOutput): Promise<void> => {
  try {
    await $ketal.revokeAccessToken({ accessTokenId: accessToken.id })
    accessTokens.value = accessTokens.value.filter(
      (candidate) => candidate.id !== accessToken.id,
    )
    if (createdToken.value?.id === accessToken.id) {
      createdToken.value = null
    }

    ElNotification({
      title: 'Access token revoked',
      message: `${accessToken.name} can no longer be used`,
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: `An error occurred while revoking ${accessToken.name}`,
      type: 'error',
    })
  }
}
</script>

<style scoped>
.AccessTokens {
  margin-top: 3rem;
}

.AccessTokens-header {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  justify-content: space-between;
}

.AccessTokens-description {
  margin: 0;
  max-width: 70ch;
}

.AccessTokens-new {
  margin-top: 0.5rem;
}

.AccessTokens-reveal,
.AccessTokens-form {
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  margin-top: 1.25rem;
  padding: 1rem 1.25rem;
}

.AccessTokens-reveal {
  background: var(--el-color-warning-light-9);
  border-color: var(--el-color-warning-light-5);
}

.AccessTokens-reveal:focus-visible {
  outline: 2px solid var(--el-color-warning);
  outline-offset: 2px;
}

.AccessTokens-revealTitle {
  align-items: center;
  display: flex;
  font-weight: 600;
  gap: 0.5rem;
  margin: 0 0 0.75rem;
}

.AccessTokens-revealTitle .el-icon {
  color: var(--el-color-warning);
  flex: none;
  font-size: 1.125rem;
}

.AccessTokens-secret {
  align-items: stretch;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.AccessTokens-secretValue {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  flex: 1 1 20rem;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
  padding: 0.4375rem 0.75rem;
  user-select: all;
}

.AccessTokens-form {
  align-items: flex-start;
  display: grid;
  gap: 1rem 1.5rem;
  grid-template-columns: minmax(14rem, 2fr) auto minmax(10rem, 1fr);
}

.AccessTokens-formActions {
  display: flex;
  gap: 0.25rem;
  grid-column: 1 / -1;
}

.AccessTokens-empty {
  color: var(--el-text-color-secondary);
  margin: 1.25rem 0 0;
}

.AccessTokens .el-table {
  margin-top: 1.25rem;
}

.AccessTokens-tokenName {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.AccessTokens-scope + .AccessTokens-scope {
  margin-left: 0.5rem;
}

.AccessTokens-muted {
  color: var(--el-text-color-secondary);
}

.AccessTokens-usage {
  margin-top: 2rem;
  max-width: 70ch;
}

.AccessTokens-usage h3 {
  font-size: 1rem;
  margin: 0 0 0.25rem;
}

.AccessTokens-usage p {
  margin: 0;
}

.AccessTokens-usage code {
  font-size: 0.875em;
}

.AccessTokens-example {
  background: var(--el-fill-color-light);
  border-radius: var(--el-border-radius-base);
  font-size: 0.8125rem;
  line-height: 1.5;
  margin: 0.75rem 0 0;
  overflow-x: auto;
  padding: 0.75rem 1rem;
}

@media (max-width: 720px) {
  .AccessTokens-form {
    grid-template-columns: 1fr;
  }
}
</style>
