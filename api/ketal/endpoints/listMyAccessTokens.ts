import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { AccessTokenListOutput } from '../outputs'

export type ListMyAccessTokensParams = undefined

export interface ListMyAccessTokensOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListMyAccessTokensResult = AccessTokenListOutput

export enum ListMyAccessTokensErrorCode {
  AccessDenied = -32001,
  AccessTokenCannotManageAccount = 20096,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListMyAccessTokens'

export const listMyAccessTokens = async (
  options: ListMyAccessTokensOptions,
): Promise<ListMyAccessTokensResult> =>
  callKetalMethod<ListMyAccessTokensParams, ListMyAccessTokensResult>(
    method,
    undefined,
    options,
  )
