import type { FeatureDetailedOutput, ScenarioOutput } from '~/api/ketal'
import type { InlineStepParam, Scenario, ScenarioStep } from '~/types'

const examplesOf = (scenario: ScenarioOutput): Record<string, string[]> | null =>
  scenario.examples.length > 0
    ? Object.fromEntries(scenario.examples.map(({ name, values }) => [name, values]))
    : null

const stepsOf = (scenario: ScenarioOutput): ScenarioStep[] => scenario.steps.map((scenarioStep, priority) => ({
  id: scenarioStep.id,
  adverb: scenarioStep.adverb,
  step: scenarioStep.step,
  priority,
  params: scenarioStep.params.map((param) => param.type === 'inline'
    ? {
        ...param,
        stepPart: scenarioStep.step.parts.find((part) => part.id === param.stepPart.id) ?? param.stepPart,
      } as InlineStepParam
    : param),
} as ScenarioStep))

export const scenariosOf = (feature: FeatureDetailedOutput): Scenario[] => feature.scenarios.map((scenario) => ({
  id: scenario.id,
  type: scenario.type,
  title: scenario.title,
  tags: scenario.tags,
  steps: stepsOf(scenario),
  examples: examplesOf(scenario),
} as Scenario))

export const examplesInputOf = (examples: Record<string, string[]>) =>
  Object.entries(examples).map(([name, values]) => ({ name, values }))
