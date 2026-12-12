import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PullTokenOutput } from '../outputs'

export interface RevealMyPullTokenParams {
  projectId: string
}

export interface RevealMyPullTokenOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RevealMyPullTokenResult = PullTokenOutput

export enum RevealMyPullTokenErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToPullProject = 20021,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RevealMyPullToken'

export const revealMyPullToken = async (
  params: RevealMyPullTokenParams,
  options: RevealMyPullTokenOptions,
): Promise<RevealMyPullTokenResult> =>
  callKetalMethod<RevealMyPullTokenParams, RevealMyPullTokenResult>(
    method,
    params,
    options,
  )
