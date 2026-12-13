import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MoveStepInScenarioParams {
  featureId: string
  scenarioStepId: string
  position: number
}

export interface MoveStepInScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MoveStepInScenarioResult = FeatureDetailedOutput

export enum MoveStepInScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioStepNotFound = 20058,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MoveStepInScenario'

export const moveStepInScenario = async (
  params: MoveStepInScenarioParams,
  options: MoveStepInScenarioOptions,
): Promise<MoveStepInScenarioResult> =>
  callKetalMethod<MoveStepInScenarioParams, MoveStepInScenarioResult>(method, params, options)
