import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MoveScenarioDownParams {
  featureId: string
  scenarioId: string
}

export interface MoveScenarioDownOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MoveScenarioDownResult = FeatureDetailedOutput

export enum MoveScenarioDownErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioCannotMoveDown = 20061,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MoveScenarioDown'

export const moveScenarioDown = async (
  params: MoveScenarioDownParams,
  options: MoveScenarioDownOptions,
): Promise<MoveScenarioDownResult> =>
  callKetalMethod<MoveScenarioDownParams, MoveScenarioDownResult>(method, params, options)
