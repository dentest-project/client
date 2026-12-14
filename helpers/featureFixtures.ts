import type { ComputedRef, InjectionKey, Ref } from 'vue'
import {
  UseFixtureInFeatureErrorCode,
  isKetalJsonRpcError,
} from '~/api/ketal'
import type {
  DomainEntityOutput,
  DomainFixtureOutput,
  FeatureDetailedOutput,
  FeatureFixtureTableOutput,
  FixtureElement,
  PropertyValueOutput,
} from '~/api/ketal'

export interface FixtureChoice {
  id: string
  name: string
  value: string
  used: boolean
}

export interface FeatureFixtures {
  entities: Ref<DomainEntityOutput[]>
  fixtures: Ref<DomainFixtureOutput[]>
  usedIds: ComputedRef<Set<string>>
  tables: ComputedRef<FeatureFixtureTableOutput[]>
  choicesFor: (element: FixtureElement) => FixtureChoice[]
  nameOf: (fixtureId: string) => string | null
  memberLabel: (element: FixtureElement) => string | null
  use: (featureId: string, fixtureIds: string[]) => Promise<void>
}

export const featureFixturesKey: InjectionKey<FeatureFixtures> = Symbol('featureFixtures')

export const useFeatureFixtures = (): FeatureFixtures | null => inject(featureFixturesKey, null)

const shownValue = (value?: PropertyValueOutput): string => {
  if (!value) {
    return ''
  }

  const filled = [value.stringValue, value.integerValue, value.decimalValue, value.booleanValue]
    .find((slot) => slot !== null && slot !== undefined)

  return filled === undefined ? '' : String(filled)
}

export const fixtureValueAt = (
  fixture: DomainFixtureOutput,
  element: FixtureElement,
  fixtures: DomainFixtureOutput[] = [],
): string => {
  const targets = fixture.associationValues
    .filter((linked) => linked.association.id === element.memberId)
    .map((linked) => linked.targetFixture)
    .sort((a, b) => a.name.localeCompare(b.name))

  if (element.targetPropertyId) {
    return targets
      .map((target) => fixtures.find((candidate) => candidate.id === target.id))
      .map((target) => shownValue(target?.propertyValues.find((value) => value.property.id === element.targetPropertyId)))
      .filter((value) => value !== '')
      .join(', ')
  }

  if (targets.length > 0) {
    return targets.map((target) => target.name).join(', ')
  }

  return shownValue(fixture.propertyValues.find((value) => value.property.id === element.memberId))
}

export const memberLabelAmong = (
  entities: DomainEntityOutput[],
  element?: FixtureElement | null,
): string | null => {
  const entity = entities.find((candidate) => candidate.id === element?.entityId)

  if (!entity || !element) {
    return null
  }

  const association = entity.associations.find((candidate) => candidate.id === element.memberId)
  const member = entity.properties.find((property) => property.id === element.memberId)?.name ?? association?.sourceName

  if (!member) {
    return null
  }

  const targetProperty = element.targetPropertyId
    ? entities
      .find((candidate) => candidate.id === association?.targetEntity.id)
      ?.properties.find((property) => property.id === element.targetPropertyId)?.name
    : null

  return targetProperty ? `${entity.name} ${member}'s ${targetProperty}` : `${entity.name} ${member}`
}

interface FeatureFixturesOptions {
  feature: Ref<FeatureDetailedOutput>
  entities: Ref<DomainEntityOutput[]>
  fixtures: Ref<DomainFixtureOutput[]>
  useFixture: (featureId: string, fixtureId: string) => Promise<FeatureDetailedOutput>
}

export const createFeatureFixtures = (options: FeatureFixturesOptions): FeatureFixtures => {
  const usedIds = computed(() => new Set(
    options.feature.value.fixtureTables.flatMap((table) => table.fixtures.map((fixture) => fixture.id)),
  ))
  const requested = new Set<string>()

  const choicesFor = (element: FixtureElement): FixtureChoice[] => options.fixtures.value
    .filter((fixture) => fixture.entity.id === element.entityId)
    .map((fixture) => ({
      id: fixture.id,
      name: fixture.name,
      value: fixtureValueAt(fixture, element, options.fixtures.value),
      used: usedIds.value.has(fixture.id),
    }))
    .sort((a, b) => Number(b.used) - Number(a.used) || a.name.localeCompare(b.name))

  const nameOf = (fixtureId: string): string | null =>
    options.fixtures.value.find((fixture) => fixture.id === fixtureId)?.name ??
    options.feature.value.fixtureTables
      .flatMap((table) => table.fixtures)
      .find((fixture) => fixture.id === fixtureId)?.name ??
    null

  const use = async (featureId: string, fixtureIds: string[]) => {
    for (const fixtureId of new Set(fixtureIds)) {
      if (usedIds.value.has(fixtureId) || requested.has(fixtureId)) {
        continue
      }

      requested.add(fixtureId)
      try {
        await options.useFixture(featureId, fixtureId)
      } catch (error) {
        requested.delete(fixtureId)
        if (
          !isKetalJsonRpcError(error) ||
          error.code !== UseFixtureInFeatureErrorCode.FixtureAlreadyUsedInFeature
        ) {
          throw error
        }
      }
    }
  }

  watch(usedIds, (used) => {
    requested.forEach((fixtureId) => {
      if (used.has(fixtureId)) {
        requested.delete(fixtureId)
      }
    })
  })

  return {
    entities: options.entities,
    fixtures: options.fixtures,
    usedIds,
    tables: computed(() => options.feature.value.fixtureTables),
    choicesFor,
    nameOf,
    memberLabel: (element) => memberLabelAmong(options.entities.value, element),
    use,
  }
}
