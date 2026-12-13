import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface DuplicateScenarioParams {
  featureId: string
  scenarioId: string
}

export interface DuplicateScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DuplicateScenarioResult = FeatureDetailedOutput

export enum DuplicateScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  BackgroundCannotBeDuplicated = 20062,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DuplicateScenario'

export const duplicateScenario = async (
  params: DuplicateScenarioParams,
  options: DuplicateScenarioOptions,
): Promise<DuplicateScenarioResult> =>
  callKetalMethod<DuplicateScenarioParams, DuplicateScenarioResult>(method, params, options)
