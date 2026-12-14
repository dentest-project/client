<template>
  <AccountSection
    class="ConnectedAssistants"
    title="Connected assistants"
    description="These assistants can use Dentest on your behalf. Disconnect one to stop it at once."
  >
    <p v-if="assistants.length === 0" class="ConnectedAssistants-empty">
      No assistant is connected.
    </p>
    <el-table v-else :data="assistants">
      <el-table-column prop="assistantName" label="Assistant" />
      <el-table-column label="Can">
        <template #default="{ row }">
          <el-tag v-for="scope in row.scopes" :key="scope" class="ConnectedAssistants-scope">
            {{ scope }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Connected">
        <template #default="{ row }">
          {{ new Date(row.connectedAt).toLocaleString() }}
        </template>
      </el-table-column>
      <el-table-column align="right">
        <template #default="{ row }">
          <el-popconfirm
            :title="`Disconnect ${row.assistantName}?`"
            @confirm="onDisconnect(row)"
          >
            <template #reference>
              <el-button type="danger" plain>Disconnect</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </AccountSection>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import type { AssistantConnectionOutput } from '~/api/ketal/outputs'

const { $ketal } = useNuxtApp()

const assistants = ref<Array<AssistantConnectionOutput>>(
  await $ketal.listMyAssistants(),
)

const onDisconnect = async (
  connection: AssistantConnectionOutput,
): Promise<void> => {
  try {
    await $ketal.disconnectAssistant({ connectionId: connection.id })
    assistants.value = assistants.value.filter(
      (assistant) => assistant.id !== connection.id,
    )

    ElNotification({
      title: 'Assistant disconnected',
      message: `${connection.assistantName} can no longer use Dentest on your behalf`,
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: `An error occurred while disconnecting ${connection.assistantName}`,
      type: 'error',
    })
  }
}
</script>

<style scoped>
.ConnectedAssistants-empty {
  color: var(--el-text-color-secondary);
  margin: 1.25rem 0 0;
}

.ConnectedAssistants .el-table {
  margin-top: 1.25rem;
}

.ConnectedAssistants-scope + .ConnectedAssistants-scope {
  margin-left: 0.5rem;
}
</style>
