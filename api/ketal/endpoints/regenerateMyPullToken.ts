import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PullTokenOutput } from '../outputs'

export interface RegenerateMyPullTokenParams {
  projectId: string
}

export interface RegenerateMyPullTokenOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RegenerateMyPullTokenResult = PullTokenOutput

export enum RegenerateMyPullTokenErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToPullProject = 20021,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RegenerateMyPullToken'

export const regenerateMyPullToken = async (
  params: RegenerateMyPullTokenParams,
  options: RegenerateMyPullTokenOptions,
): Promise<RegenerateMyPullTokenResult> =>
  callKetalMethod<RegenerateMyPullTokenParams, RegenerateMyPullTokenResult>(
    method,
    params,
    options,
  )
