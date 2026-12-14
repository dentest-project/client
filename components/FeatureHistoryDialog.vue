<template>
  <client-only>
    <el-dialog
      :model-value="modelValue"
      title="History of the feature"
      @update:model-value="onDialogStatusChanged"
      @open="loadHistory"
    >
      <div v-loading="loading" class="FeatureHistoryDialog-content">
        <el-timeline v-if="lines.length">
          <el-timeline-item
            v-for="line in lines"
            :key="line.id"
            :timestamp="formatted(line.happenedAt)"
          >
            <span class="FeatureHistoryDialog-author">{{
              line.author ?? 'Someone'
            }}</span>
            {{ line.description }}
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else-if="!loading" description="No history yet" />
      </div>
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import { featureHistoryLinesOf } from '~/helpers/featureHistory'
import type { FeatureHistoryLine } from '~/helpers/featureHistory'

const props = defineProps<{
  modelValue: boolean
  featureId: string
  projectId: string
}>()
const emit = defineEmits(['update:modelValue'])
const { $ketal } = useNuxtApp()

const lines = ref<FeatureHistoryLine[]>([])
const loading = ref(false)

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})
const formatted = (happenedAt: string) =>
  dateFormat.format(new Date(happenedAt))

const loadHistory = async () => {
  loading.value = true
  try {
    const [history, tags, steps, fixtures] = await Promise.all([
      $ketal.showFeatureHistory({ featureId: props.featureId }),
      $ketal.listProjectTags({ projectId: props.projectId }),
      $ketal.listProjectSteps({ projectId: props.projectId }).catch(() => []),
      $ketal.listProjectFixtures({ projectId: props.projectId }).catch(() => []),
    ])
    lines.value = featureHistoryLinesOf(history, tags, steps, fixtures)
  } catch {
    ElNotification({
      title: 'Failed to load the history',
      message: 'An error occurred while loading the history of the feature',
      type: 'error',
    })
  } finally {
    loading.value = false
  }
}

const onDialogStatusChanged = (opened: boolean) => {
  emit('update:modelValue', opened)
}
</script>

<style scoped>
.FeatureHistoryDialog-content {
  max-height: 60vh;
  min-height: 4rem;
  overflow-y: auto;
  padding-top: 0.5rem;
}

.FeatureHistoryDialog-author {
  font-weight: bold;
}
</style>
