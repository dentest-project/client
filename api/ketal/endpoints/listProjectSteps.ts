import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { StepListOutput } from '../outputs'

export interface ListProjectStepsParams {
  projectId: string
}

export interface ListProjectStepsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListProjectStepsResult = StepListOutput

export enum ListProjectStepsErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToWriteInProject = 20018,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListProjectSteps'

export const listProjectSteps = async (
  params: ListProjectStepsParams,
  options: ListProjectStepsOptions,
): Promise<ListProjectStepsResult> =>
  callKetalMethod<ListProjectStepsParams, ListProjectStepsResult>(
    method,
    params,
    options,
  )
