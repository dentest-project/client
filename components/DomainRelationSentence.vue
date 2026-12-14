<template>
  <p class="DomainRelationSentence">
    Each
    <component :is="ownerLink ? NuxtLink : 'span'" :to="ownerLink ?? undefined" class="DomainRelationSentence-entity">{{ owner }}</component>
    has {{ describeDomainRelationQuantity(cardinality) }}
    <component :is="otherLink ? NuxtLink : 'span'" :to="otherLink ?? undefined" class="DomainRelationSentence-entity">{{ other }}</component>
    named <strong class="DomainRelationSentence-name">{{ name }}</strong>.
  </p>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { describeDomainRelationQuantity } from '~/helpers/domainModel'
import type { DomainAssociationCardinality } from '~/types'

defineProps<{
  cardinality: DomainAssociationCardinality,
  name: string,
  other: string,
  otherLink?: string | null,
  owner: string,
  ownerLink?: string | null
}>()
</script>

<style scoped>
.DomainRelationSentence {
  line-height: 1.6;
  margin: 0;
}

.DomainRelationSentence-entity {
  background: var(--el-fill-color);
  border-radius: var(--el-border-radius-small);
  color: inherit;
  font-weight: 600;
  padding: 0.125rem 0.375rem;
  text-decoration: none;
}

a.DomainRelationSentence-entity:hover {
  color: var(--el-color-primary);
}

.DomainRelationSentence-name {
  font-weight: 600;
}
</style>
