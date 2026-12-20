import type {
  DomainEntityOverviewOutput,
  ProjectOverviewOutput,
} from '~/api/ketal'

export type NextStep =
  | { kind: 'entities' }
  | { kind: 'properties'; entity: DomainEntityOverviewOutput }
  | { kind: 'fixture'; entity: DomainEntityOverviewOutput }
  | { kind: 'feature' }

export interface ProjectSummary {
  domain: string
  features: string
}

const plural = (
  count: number,
  singular: string,
  pluralForm = `${singular}s`,
): string => `${count} ${count === 1 ? singular : pluralForm}`

export const nextStepOf = (
  overview: ProjectOverviewOutput,
): NextStep | null => {
  const { entities, features } = overview

  if (entities.length === 0) {
    return features.length === 0 ? { kind: 'entities' } : null
  }

  const described = entities.find((entity) => entity.properties > 0)

  if (!described) {
    return { kind: 'properties', entity: entities[0] }
  }

  if (entities.every((entity) => entity.fixtures === 0)) {
    return { kind: 'fixture', entity: described }
  }

  return features.length === 0 ? { kind: 'feature' } : null
}

export const summaryOf = (overview: ProjectOverviewOutput): ProjectSummary => {
  const { entities, features } = overview
  const fixtures = entities.reduce(
    (total, entity) => total + entity.fixtures,
    0,
  )
  const statuses = [
    { label: 'draft', status: 'draft' },
    { label: 'ready to dev', status: 'ready_to_dev' },
    { label: 'live', status: 'live' },
  ]
    .map(({ label, status }) => ({
      label,
      count: features.filter((feature) => feature.status === status).length,
    }))
    .filter(({ count }) => count > 0)
    .map(({ label, count }) => `${count} ${label}`)

  return {
    domain:
      entities.length === 0
        ? 'No entity yet'
        : `${plural(entities.length, 'entity', 'entities')}, ${plural(fixtures, 'fixture')}`,
    features:
      features.length === 0
        ? 'No feature yet'
        : `${plural(features.length, 'feature')}: ${statuses.join(', ')}`,
  }
}

export const entityNamesFrom = (text: string): string[] => {
  const names = text
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0)

  return names.filter(
    (name, index) =>
      names.findIndex((other) => other.toLowerCase() === name.toLowerCase()) ===
      index,
  )
}
