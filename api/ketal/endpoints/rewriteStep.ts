import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { StepOutput } from '../outputs'

export interface RewriteStepParams {
  stepId: string
  parts: Array<StepPartInput>
  tagIds: Array<string>
  extraParamTemplate?: Array<StepTableColumn> | null
}

export interface RewriteStepOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RewriteStepResult = StepOutput

export enum RewriteStepErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  FakeDataWithoutKind = 20090,
  UserNotAllowedToWriteInProject = 20018,
  StepPartUsedInScenarios = 20040,
  TagNotFound = 20039,
  StepNotFound = 20038,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RewriteStep'

export const rewriteStep = async (
  params: RewriteStepParams,
  options: RewriteStepOptions,
): Promise<RewriteStepResult> =>
  callKetalMethod<RewriteStepParams, RewriteStepResult>(method, params, options)
