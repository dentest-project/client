import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface UntagScenarioParams {
  featureId: string
  scenarioId: string
  tagId: string
}

export interface UntagScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UntagScenarioResult = FeatureDetailedOutput

export enum UntagScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioNotTagged = 20068,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UntagScenario'

export const untagScenario = async (
  params: UntagScenarioParams,
  options: UntagScenarioOptions,
): Promise<UntagScenarioResult> =>
  callKetalMethod<UntagScenarioParams, UntagScenarioResult>(method, params, options)
