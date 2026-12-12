<template>
  <client-only>
    <el-dialog :model-value="modelValue" @update:model-value="onDialogStatusChanged" :title="`Move feature '${feature.title}'`">
      <FolderTree
        v-if="tree.length > 0"
        :default="folder"
        :tree="tree"
        @update:model-value="onDestinationSelected"
      />
    </el-dialog>
  </client-only>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import buildTree from '../helpers/buildTree'
import type { FeatureSummaryOutput, FolderTreeOutput, KetalProject, PathListItemOutput } from '~/api/ketal'
import type { TreeElement } from '~/types/component-types'

const props = defineProps<{
  modelValue: boolean,
  feature: FeatureSummaryOutput,
  folder: PathListItemOutput,
  project: KetalProject
}>()
const { $api, $ketal } = useNuxtApp()

const emit = defineEmits(['moved', 'update:modelValue'])

const rootFolder = ref<FolderTreeOutput | null>(null)

const onDestinationSelected = async (newParent: TreeElement) => {
  try {
    await $api.updateFeaturePath({
      id: props.feature.id,
      newParentId: newParent.id
    })

    emit('moved')
    ElNotification({
      title: 'Feature moved',
      message: 'The feature has been successfully moved',
      type: 'success',
    })
  } catch {
    ElNotification({
      title: 'An error occurred',
      message: 'An error occurred while moving the feature',
      type: 'success',
    })
  }
}

const onDialogStatusChanged = (e: boolean) => {
  emit('update:modelValue', e)
}

const tree = computed(() => {
  const treeRootFolder = rootFolder.value

  if (!treeRootFolder) {
    return []
  }

  const root = buildTree(treeRootFolder, false)

  return [ root ]
})

watch(props, async (v) => {
  if (v && !rootFolder.value) {
    rootFolder.value = (await $ketal.showProjectFolders({ projectId: props.project.id })).rootFolder
  }
})
</script>
