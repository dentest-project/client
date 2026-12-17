<template>
  <client-only>
    <el-dialog :model-value="modelValue" :title="`Move feature '${feature.title}'`" width="min(30rem, calc(100vw - 2rem))" align-center append-to-body @update:model-value="onDialogStatusChanged">
      <el-text class="MoveDialog-help" type="info">Choose the folder to move it to.</el-text>
      <FolderTree
        v-if="tree.length > 0"
        :default="folder"
        :tree="tree"
        @update:model-value="onDestinationSelected"
      />
      <el-skeleton v-else :rows="3" animated />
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
const { $ketal } = useNuxtApp()

const emit = defineEmits(['moved', 'update:modelValue'])

const rootFolder = ref<FolderTreeOutput | null>(null)

const onDestinationSelected = async (newParent: TreeElement) => {
  try {
    await $ketal.moveFeature({
      featureId: props.feature.id,
      folderId: newParent.id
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
