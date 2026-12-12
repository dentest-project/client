import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteStepParams {
  stepId: string
}

export interface DeleteStepOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteStepResult = null

export enum DeleteStepErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  StepNotFound = 20038,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteStep'

export const deleteStep = async (
  params: DeleteStepParams,
  options: DeleteStepOptions,
): Promise<DeleteStepResult> =>
  callKetalMethod<DeleteStepParams, DeleteStepResult>(method, params, options)
