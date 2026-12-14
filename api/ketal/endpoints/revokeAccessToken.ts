import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface RevokeAccessTokenParams {
  accessTokenId: string
}

export interface RevokeAccessTokenOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RevokeAccessTokenResult = null

export enum RevokeAccessTokenErrorCode {
  AccessDenied = -32001,
  AccessTokenCannotManageAccount = 20096,
  AccessTokenNotFound = 20095,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RevokeAccessToken'

export const revokeAccessToken = async (
  params: RevokeAccessTokenParams,
  options: RevokeAccessTokenOptions,
): Promise<RevokeAccessTokenResult> =>
  callKetalMethod<RevokeAccessTokenParams, RevokeAccessTokenResult>(method, params, options)
