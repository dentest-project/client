import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type {
  AccessTokenLifetime,
  AssistantScope,
  CreatedAccessTokenOutput,
} from '../outputs'

export interface CreateAccessTokenParams {
  name: string
  scopes: Array<AssistantScope>
  lifetime?: AccessTokenLifetime
}

export interface CreateAccessTokenOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateAccessTokenResult = CreatedAccessTokenOutput

export enum CreateAccessTokenErrorCode {
  AccessDenied = -32001,
  AccessTokenCannotManageAccount = 20096,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateAccessToken'

export const createAccessToken = async (
  params: CreateAccessTokenParams,
  options: CreateAccessTokenOptions,
): Promise<CreateAccessTokenResult> =>
  callKetalMethod<CreateAccessTokenParams, CreateAccessTokenResult>(method, params, options)
