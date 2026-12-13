import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface TagScenarioParams {
  featureId: string
  scenarioId: string
  tagId: string
}

export interface TagScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type TagScenarioResult = FeatureDetailedOutput

export enum TagScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  TagNotFound = 20039,
  ScenarioAlreadyTagged = 20067,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'TagScenario'

export const tagScenario = async (
  params: TagScenarioParams,
  options: TagScenarioOptions,
): Promise<TagScenarioResult> =>
  callKetalMethod<TagScenarioParams, TagScenarioResult>(method, params, options)
