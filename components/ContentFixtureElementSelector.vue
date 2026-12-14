<template>
  <client-only>
    <el-select
      :model-value="selected"
      size="small"
      placeholder="Property or association"
      no-data-text="Model an entity first"
      style="width: 100%"
      filterable
      @update:model-value="onUpdate"
    >
      <el-option-group v-for="entity in entities" :key="entity.id" :label="entity.name">
        <el-option
          v-for="member in membersOf(entity)"
          :key="member.value"
          :label="`${entity.name} ${member.name}`"
          :value="member.value"
        >
          <span :class="{ 'ContentFixtureElementSelector-nested': member.nested }">{{ member.name }}</span>
          <span v-if="member.hint" class="ContentFixtureElementSelector-target">{{ member.hint }}</span>
        </el-option>
      </el-option-group>
    </el-select>
  </client-only>
</template>

<script setup lang="ts">
import type { DomainEntityOutput } from '~/api/ketal'
import type { FixtureElement } from '~/types'

const props = defineProps<{
  modelValue?: FixtureElement | null
  entities: DomainEntityOutput[]
}>()

const emit = defineEmits<{
  'update:modelValue': [element: FixtureElement]
}>()

const valueOf = (element: FixtureElement) =>
  [element.entityId, element.memberId, element.targetPropertyId].filter((id) => !!id).join('/')

const selected = computed(() => props.modelValue ? valueOf(props.modelValue) : undefined)

const membersOf = (entity: DomainEntityOutput) => [
  ...entity.properties.map((property) => ({
    value: `${entity.id}/${property.id}`,
    name: property.name,
    hint: null as string | null,
    nested: false,
  })),
  ...entity.associations.flatMap((association) => [
    {
      value: `${entity.id}/${association.id}`,
      name: association.sourceName,
      hint: `${association.targetEntity.name} name`,
      nested: false,
    },
    ...(props.entities.find((target) => target.id === association.targetEntity.id)?.properties ?? []).map((property) => ({
      value: `${entity.id}/${association.id}/${property.id}`,
      name: `${association.sourceName}'s ${property.name}`,
      hint: `${association.targetEntity.name} ${property.name}`,
      nested: true,
    })),
  ]),
]

const onUpdate = (chosen: string) => {
  const [entityId, memberId, targetPropertyId] = chosen.split('/')

  emit('update:modelValue', { entityId, memberId, targetPropertyId: targetPropertyId ?? null })
}
</script>

<style>
.ContentFixtureElementSelector-nested {
  padding-left: 0.75rem;
}

.ContentFixtureElementSelector-target {
  color: var(--el-text-color-secondary);
  float: right;
  font-size: 0.75rem;
  margin-left: 1rem;
}
</style>
