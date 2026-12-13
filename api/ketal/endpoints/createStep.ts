import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { StepOutput } from '../outputs'

export interface CreateStepParams {
  projectId: string
  type: 'given' | 'when' | 'then'
  extraParamType: 'none' | 'multiline' | 'table'
  parts: Array<StepPartInput>
  tagIds: Array<string>
  extraParamTemplate?: Array<StepTableColumn> | null
}

export interface CreateStepOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateStepResult = StepOutput

export enum CreateStepErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  FakeDataWithoutKind = 20090,
  UserNotAllowedToWriteInProject = 20018,
  TagNotFound = 20039,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateStep'

export const createStep = async (
  params: CreateStepParams,
  options: CreateStepOptions,
): Promise<CreateStepResult> =>
  callKetalMethod<CreateStepParams, CreateStepResult>(method, params, options)
