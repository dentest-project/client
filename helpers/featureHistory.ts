import type {
  FeatureHistoryEntryOutput,
  FeatureHistoryOutput,
  DomainFixtureOutput,
  StepOutput,
  TagOutput,
} from '~/api/ketal'

export interface FeatureHistoryLine {
  id: string
  author: string | null
  happenedAt: string
  description: string
}

type Details = Record<string, unknown>

interface ParameterInDetails {
  type: 'inline' | 'multiline' | 'table'
  stepPartId?: string
  content: string | string[][]
}

interface StepInDetails {
  scenarioStepId: string
  stepId: string
  adverb: string
  parameters: ParameterInDetails[]
}

interface ScenarioInDetails {
  scenarioId: string
  title?: string
  background?: boolean
  steps?: StepInDetails[]
}

interface StepInScenario {
  scenarioId: string
  stepId: string
  adverb: string
  inline: Map<string, string>
  multiline: string | null
  table: string[][] | null
}

const SHOWN_TABLE_CHANGES = 3
const SHOWN_TEXT_LENGTH = 80

const textOf = (details: Details, field: string): string => {
  const value = details[field]

  return typeof value === 'string' ? value : ''
}

const numberOf = (details: Details, field: string): number => {
  const value = details[field]

  return typeof value === 'number' ? value : 0
}

const listOf = <T>(details: Details, field: string): T[] => {
  const value = details[field]

  return Array.isArray(value) ? (value as T[]) : []
}

const quoted = (text: string) => `“${text}”`

const shortened = (text: string) => {
  const line = text.replace(/\s+/g, ' ').trim()

  return line.length > SHOWN_TEXT_LENGTH
    ? `${line.slice(0, SHOWN_TEXT_LENGTH)}…`
    : line
}

const capitalized = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1)

const inWords = (event: string) =>
  event.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()

const tableOf = (content: unknown): string[][] =>
  Array.isArray(content) ? (content as string[][]) : []

const tableChanges = (before: string[][], after: string[][]): string => {
  const sameShape =
    before.length === after.length &&
    before.every((row, y) => row.length === after[y]?.length)

  if (!sameShape) {
    const columns = after[0]?.length ?? 0
    return `now ${after.length} rows of ${columns} columns`
  }

  const headers = after[0] ?? []
  const changes = after.flatMap((row, y) =>
    row.flatMap((cell, x) =>
      cell === before[y]?.[x]
        ? []
        : [
            `${y === 0 ? 'header' : `row ${y}`}${headers[x] && y > 0 ? `, ${headers[x]}` : ''}: ${quoted(before[y]?.[x] ?? '')} → ${quoted(cell)}`,
          ],
    ),
  )
  const shown = changes.slice(0, SHOWN_TABLE_CHANGES).join('; ')
  const hidden = changes.length - SHOWN_TABLE_CHANGES

  return hidden > 0 ? `${shown} and ${hidden} more` : shown
}

export const featureHistoryLinesOf = (
  history: FeatureHistoryOutput,
  tags: TagOutput[],
  librarySteps: StepOutput[],
  fixtures: DomainFixtureOutput[] = [],
): FeatureHistoryLine[] => {
  const scenarioTitles = new Map<string, string>()
  const scenarioStepIds = new Map<string, string[]>()
  const stepsInScenarios = new Map<string, StepInScenario>()

  const tagNamed = (details: Details) => {
    const tag = tags.find(({ id }) => id === textOf(details, 'tagId'))

    return tag ? `the tag ${quoted(tag.name)}` : 'a tag'
  }
  const fixtureNamed = (fixtureId: string) => {
    const fixture = fixtures.find(({ id }) => id === fixtureId)

    return fixture ? `the fixture ${quoted(fixture.name)}` : 'a fixture'
  }
  const fixturesShownIn = (details: Details) => {
    const names = [
      ...new Set(
        listOf<{ fixtureId: string }>(details, 'fixtureCells').map(
          ({ fixtureId }) => fixtureNamed(fixtureId),
        ),
      ),
    ]

    return names.length > 0 ? `, showing ${names.join(' and ')}` : ''
  }
  const scenarioNamed = (scenarioId: string) => {
    const title = scenarioTitles.get(scenarioId)

    return title ? `the scenario ${quoted(title)}` : 'a scenario'
  }
  const scenarioOf = (details: Details) =>
    scenarioNamed(textOf(details, 'scenarioId'))

  const stepIdsOf = (scenarioId: string) => {
    const ids = scenarioStepIds.get(scenarioId) ?? []
    scenarioStepIds.set(scenarioId, ids)

    return ids
  }
  const placeStep = (
    scenarioId: string,
    scenarioStepId: string,
    position: number,
  ) => {
    const ids = stepIdsOf(scenarioId).filter((id) => id !== scenarioStepId)
    ids.splice(Math.min(position, ids.length), 0, scenarioStepId)
    scenarioStepIds.set(scenarioId, ids)
  }
  const rememberStep = (scenarioId: string, step: StepInDetails) => {
    const parameters = step.parameters ?? []
    const multiline = parameters.find(({ type }) => type === 'multiline')
    const table = parameters.find(({ type }) => type === 'table')
    stepsInScenarios.set(step.scenarioStepId, {
      scenarioId,
      stepId: step.stepId,
      adverb: step.adverb,
      inline: new Map(
        parameters
          .filter(({ type }) => type === 'inline')
          .map(({ stepPartId, content }) => [
            stepPartId ?? '',
            typeof content === 'string' ? content : '',
          ]),
      ),
      multiline:
        typeof multiline?.content === 'string' ? multiline.content : null,
      table: table ? tableOf(table.content) : null,
    })
  }
  const rememberSteps = (scenarioId: string, steps: StepInDetails[]) => {
    scenarioStepIds.set(
      scenarioId,
      steps.map(({ scenarioStepId }) => scenarioStepId),
    )
    steps.forEach((step) => rememberStep(scenarioId, step))
  }

  const sentenceOf = (step: StepInScenario) => {
    const libraryStep = librarySteps.find(({ id }) => id === step.stepId)
    if (!libraryStep) {
      return `${capitalized(step.adverb)} a step that no longer exists`
    }
    const words = libraryStep.parts.map((part) => {
      if (part.type === 'sentence') {
        return part.content
      }
      const value = step.inline.get(part.id)

      return value || `{${part.content}}`
    })

    return [capitalized(step.adverb), ...words].join(' ')
  }
  const stepNamed = (scenarioStepId: string) => {
    const step = stepsInScenarios.get(scenarioStepId)

    return step ? `the step ${quoted(sentenceOf(step))}` : 'a step'
  }
  const stepWithScenario = (scenarioStepId: string) => {
    const step = stepsInScenarios.get(scenarioStepId)

    return step
      ? `${stepNamed(scenarioStepId)} of ${scenarioNamed(step.scenarioId)}`
      : 'a step'
  }
  const parameterNamed = (step: StepInScenario, stepPartId: string) => {
    const part = librarySteps
      .find(({ id }) => id === step.stepId)
      ?.parts.find(({ id }) => id === stepPartId)

    return part ? `the parameter ${quoted(part.content)}` : 'a parameter'
  }

  const describe = ({ event, details }: FeatureHistoryEntryOutput): string => {
    switch (event) {
      case 'CreateFeature':
        return `created the feature ${quoted(textOf(details, 'title'))}`
      case 'ImportLegacyFeature':
        listOf<ScenarioInDetails>(details, 'scenarios').forEach((scenario) => {
          scenarioTitles.set(
            scenario.scenarioId,
            scenario.background ? 'Background' : (scenario.title ?? ''),
          )
          rememberSteps(scenario.scenarioId, scenario.steps ?? [])
        })
        return `brought the feature ${quoted(textOf(details, 'title'))} from the former Dentest`
      case 'RenameFeature':
        return `renamed the feature to ${quoted(textOf(details, 'title'))}`
      case 'DescribeFeature':
        return 'changed the description'
      case 'TagFeature':
        return `added ${tagNamed(details)} to the feature`
      case 'UntagFeature':
        return `removed ${tagNamed(details)} from the feature`
      case 'LinkIssue':
        return `linked the issue ${textOf(details, 'link')}`
      case 'UnlinkIssue':
        return 'unlinked an issue'
      case 'MarkFeatureReadyToDev':
        return 'marked the feature ready to dev'
      case 'MarkFeatureLive':
        return 'marked the feature live'
      case 'ReturnFeatureToDraft':
        return 'returned the feature to draft'
      case 'MoveFeature':
        return 'moved the feature to another folder'
      case 'AddScenario':
        scenarioTitles.set(
          textOf(details, 'scenarioId'),
          textOf(details, 'title'),
        )
        return `added the scenario ${quoted(textOf(details, 'title'))}`
      case 'RenameScenario': {
        const description = `renamed ${scenarioOf(details)} to ${quoted(textOf(details, 'title'))}`
        scenarioTitles.set(
          textOf(details, 'scenarioId'),
          textOf(details, 'title'),
        )
        return description
      }
      case 'MoveScenarioUp':
        return `moved ${scenarioOf(details)} up`
      case 'MoveScenarioDown':
        return `moved ${scenarioOf(details)} down`
      case 'DuplicateScenario': {
        const original = textOf(details, 'scenarioId')
        const copy = textOf(details, 'copyId')
        const originalTitle = scenarioTitles.get(original)
        if (originalTitle !== undefined) {
          scenarioTitles.set(copy, `${originalTitle} (copy)`)
        }
        const copiedIds = listOf<string>(details, 'scenarioStepIds')
        scenarioStepIds.set(copy, copiedIds)
        stepIdsOf(original).forEach((originalId, index) => {
          const step = stepsInScenarios.get(originalId)
          const copiedId = copiedIds[index]
          if (step && copiedId) {
            stepsInScenarios.set(copiedId, {
              ...step,
              scenarioId: copy,
              inline: new Map(step.inline),
              table: step.table?.map((row) => [...row]) ?? null,
            })
          }
        })
        return `duplicated ${scenarioOf(details)}`
      }
      case 'RemoveScenario':
        return `removed ${scenarioOf(details)}`
      case 'TurnScenarioIntoBackground':
        return `turned ${scenarioOf(details)} into the background`
      case 'TurnBackgroundIntoScenario':
        return 'turned the background into a scenario'
      case 'CopyBackgroundFromFeature':
        scenarioTitles.set(textOf(details, 'backgroundId'), 'Background')
        rememberSteps(
          textOf(details, 'backgroundId'),
          listOf<StepInDetails>(details, 'steps'),
        )
        return 'copied the background of another feature'
      case 'TagScenario':
        return `added ${tagNamed(details)} to ${scenarioOf(details)}`
      case 'UntagScenario':
        return `removed ${tagNamed(details)} from ${scenarioOf(details)}`
      case 'FillExamples':
        return `filled the examples of ${scenarioOf(details)}`
      case 'AddStepToScenario': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const scenarioId = textOf(details, 'scenarioId')
        rememberStep(scenarioId, {
          scenarioStepId,
          stepId: textOf(details, 'stepId'),
          adverb: textOf(details, 'adverb'),
          parameters: listOf<ParameterInDetails>(details, 'parameters'),
        })
        placeStep(scenarioId, scenarioStepId, numberOf(details, 'position'))
        return `added ${stepNamed(scenarioStepId)} to ${scenarioOf(details)}`
      }
      case 'MoveStepInScenario': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        const position = numberOf(details, 'position')
        if (step) {
          placeStep(step.scenarioId, scenarioStepId, position)
        }
        return `moved ${stepWithScenario(scenarioStepId)} to position ${position + 1}`
      }
      case 'RemoveStepFromScenario': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        const description = `removed ${stepNamed(scenarioStepId)} from ${step ? scenarioNamed(step.scenarioId) : 'a scenario'}`
        if (step) {
          scenarioStepIds.set(
            step.scenarioId,
            stepIdsOf(step.scenarioId).filter((id) => id !== scenarioStepId),
          )
        }
        stepsInScenarios.delete(scenarioStepId)
        return description
      }
      case 'ChangeStepAdverb': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        if (!step) {
          return `made a step start with ${quoted(capitalized(textOf(details, 'adverb')))}`
        }
        const before = stepWithScenario(scenarioStepId)
        step.adverb = textOf(details, 'adverb')
        return `changed ${before} to ${quoted(sentenceOf(step))}`
      }
      case 'UseFixtureInFeature':
        return `made the feature use ${fixtureNamed(textOf(details, 'fixtureId'))}`
      case 'StopUsingFixtureInFeature':
        return `stopped using ${fixtureNamed(textOf(details, 'fixtureId'))} in the feature`
      case 'FillInlineParameter': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        const content = textOf(details, 'content')
        const fixtureId = textOf(details, 'fixtureId')
        const filling = fixtureId
          ? `${fixtureNamed(fixtureId)} (${quoted(content)})`
          : quoted(content)
        if (!step) {
          return `filled a parameter with ${filling}`
        }
        const stepPartId = textOf(details, 'stepPartId')
        const previous = step.inline.get(stepPartId) ?? ''
        const parameter = parameterNamed(step, stepPartId)
        step.inline.set(stepPartId, content)
        return `changed ${parameter} from ${quoted(previous)} to ${filling}, in ${stepWithScenario(scenarioStepId)}`
      }
      case 'WriteMultilineParameter': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        const content = textOf(details, 'content')
        if (step) {
          step.multiline = content
        }
        return `wrote the text of ${stepWithScenario(scenarioStepId)}: ${quoted(shortened(content))}`
      }
      case 'FillTableParameter': {
        const scenarioStepId = textOf(details, 'scenarioStepId')
        const step = stepsInScenarios.get(scenarioStepId)
        const content = tableOf(details.content)
        const changes = tableChanges(step?.table ?? [], content)
        if (step) {
          step.table = content
        }
        return changes
          ? `filled the table of ${stepWithScenario(scenarioStepId)}${fixturesShownIn(details)}: ${changes}`
          : `filled the table of ${stepWithScenario(scenarioStepId)}${fixturesShownIn(details)}`
      }
      default:
        return inWords(event)
    }
  }

  return history
    .map((entry) => ({
      id: entry.id,
      author: entry.author?.username ?? null,
      happenedAt: entry.happenedAt,
      description: describe(entry),
    }))
    .reverse()
}
