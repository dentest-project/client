<template>
  <section class="GettingStarted">
    <template v-if="entities === 0">
      <h2>Start with your domain</h2>
      <form @submit.prevent="onSubmitted">
        <label for="getting-started-entities">
          Name the things your product talks about. Details come later.
        </label>
        <div class="GettingStarted-row">
          <el-input
            id="getting-started-entities"
            v-model="text"
            placeholder="Patient, Dentist, Appointment"
            :disabled="creating"
            clearable
          />
          <el-button
            type="primary"
            native-type="submit"
            :loading="creating"
            :disabled="names.length === 0"
          >
            {{
              names.length > 1
                ? `Create ${names.length} entities`
                : 'Create entity'
            }}
          </el-button>
        </div>
      </form>
      <p class="GettingStarted-alternative">
        You can also create a feature straight away and describe the domain
        later.
      </p>
    </template>
    <template v-else>
      <h2>Write your first feature</h2>
      <p>
        Your domain has
        <NuxtLink :to="$routes.projectDomainModel(project)">{{
          entities === 1 ? '1 entity' : `${entities} entities`
        }}</NuxtLink
        >. Describe a first behaviour with them.
      </p>
      <el-button type="primary" :icon="DocumentAdd" @click="$emit('write')">
        Create a feature
      </el-button>
    </template>
  </section>
</template>

<script setup lang="ts">
import { DocumentAdd } from '@element-plus/icons-vue'
import { ElNotification } from 'element-plus'
import { CreateDomainEntityErrorCode, isKetalJsonRpcError } from '~/api/ketal'

const props = defineProps<{
  project: {
    id: string
    slug: string
    organization?: { slug?: string } | null
  }
  entities: number
}>()

const emit = defineEmits<{
  write: []
  created: []
}>()

const { $ketal } = useNuxtApp()

const text = ref('')
const creating = ref(false)

const names = computed(() => {
  const all = text.value
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0)

  return all.filter(
    (name, index) =>
      all.findIndex((other) => other.toLowerCase() === name.toLowerCase()) ===
      index,
  )
})

const onSubmitted = async () => {
  if (names.value.length === 0) {
    return
  }

  creating.value = true

  const refused: string[] = []

  for (const name of names.value) {
    try {
      await $ketal.createDomainEntity({ projectId: props.project.id, name })
    } catch (error) {
      refused.push(
        isKetalJsonRpcError(error) &&
          error.code === CreateDomainEntityErrorCode.DomainEntityAlreadyExists
          ? `${name} already exists`
          : `${name} could not be created`,
      )
    }
  }

  creating.value = false
  text.value = ''

  if (refused.length > 0) {
    ElNotification({
      title: 'Some entities were not created',
      message: refused.join(', '),
      type: 'error',
    })
  }

  emit('created')
}
</script>

<style scoped>
.GettingStarted {
  margin-top: 1.5rem;
  max-width: 40rem;
}

.GettingStarted h2 {
  font-size: 1.125rem;
  padding: 0;
}

.GettingStarted p,
.GettingStarted label {
  color: var(--el-text-color-regular);
  display: block;
  line-height: 1.55;
  margin: 0.25rem 0 0.75rem;
}

.GettingStarted-row {
  display: flex;
  gap: 0.5rem;
}

.GettingStarted-row .el-input {
  flex: 1;
}

.GettingStarted p.GettingStarted-alternative {
  color: var(--el-text-color-secondary);
  margin-top: 0.75rem;
}

@media (max-width: 640px) {
  .GettingStarted-row {
    flex-direction: column;
  }
}
</style>
