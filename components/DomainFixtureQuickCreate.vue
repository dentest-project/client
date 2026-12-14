<template>
  <el-drawer
    append-to-body
    class="DomainFixtureQuickCreate"
    v-model="visible"
    size="min(46rem, 100vw)"
    :title="`New ${entityName} fixture`"
    @closed="$emit('close')"
  >
    <p class="DomainFixtureQuickCreate-intro">
      It will be saved straight away and linked to the fixture you were editing, which stays as you left it.
    </p>
    <DomainFixtureEditor
      can-write
      embedded
      :entity-selectable="false"
      :initial-value="draft"
      :project-domain-model="projectDomainModel"
      :project-fixtures="projectFixtures"
      :save-label="`Create ${entityName} fixture`"
      :saving="saving"
      :violations="violations"
      @fixture-created="(fixture) => $emit('fixture-created', fixture)"
      @submit="onSubmitted"
    />
  </el-drawer>
</template>

<script setup lang="ts">
import { ElNotification } from 'element-plus'
import {
  createEmptyDomainFixtureDraft,
  getDomainEntityById,
  toCreateDomainFixtureRequest
} from '~/helpers/domainFixtures'
import {
  extractDomainViolations,
  formatApiErrorMessage,
  type DomainViolation
} from '~/helpers/domainModel'
import type {
  DomainEntity,
  DomainFixture,
  DomainFixtureDraft,
  DomainFixtureList
} from '~/types'

const props = defineProps<{
  entityId: string,
  projectDomainModel: DomainEntity[],
  projectFixtures: DomainFixtureList,
  projectId: string
}>()

const emit = defineEmits<{
  close: [],
  created: [fixture: DomainFixture],
  'fixture-created': [fixture: DomainFixture]
}>()

const { $ketal } = useNuxtApp()

const saving = ref(false)
const visible = ref(true)
const violations = ref<DomainViolation[]>([])
const draft = ref<DomainFixtureDraft>(createEmptyDomainFixtureDraft(props.projectId, props.projectDomainModel, props.entityId))

const entityName = computed(() => getDomainEntityById(props.projectDomainModel, props.entityId)?.name ?? '')

const onSubmitted = async (submittedFixture: DomainFixtureDraft) => {
  saving.value = true

  try {
    const createdFixture = (await $ketal.createFixture(
      toCreateDomainFixtureRequest(submittedFixture, props.projectDomainModel)
    )) as DomainFixture

    emit('created', createdFixture)
  } catch (error) {
    violations.value = extractDomainViolations(error)

    if (violations.value.length === 0) {
      ElNotification({
        title: 'The fixture was not created',
        message: formatApiErrorMessage(error, 'Something went wrong while creating the fixture. Try again.'),
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}
</script>

<style>
.DomainFixtureQuickCreate .el-drawer__header {
  margin-bottom: 0;
}

.DomainFixtureQuickCreate .el-drawer__title {
  color: var(--el-text-color-primary);
  font-size: 1.25rem;
  font-weight: 600;
}

.DomainFixtureQuickCreate .el-drawer__body {
  padding-bottom: 0;
}

.DomainFixtureQuickCreate-intro {
  color: var(--el-text-color-secondary);
  margin: 0;
}
</style>
