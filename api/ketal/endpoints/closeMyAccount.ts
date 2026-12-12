import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export type CloseMyAccountParams = undefined

export interface CloseMyAccountOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CloseMyAccountResult = null

export enum CloseMyAccountErrorCode {
  AccessDenied = -32001,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CloseMyAccount'

export const closeMyAccount = async (
  options: CloseMyAccountOptions,
): Promise<CloseMyAccountResult> =>
  callKetalMethod<CloseMyAccountParams, CloseMyAccountResult>(
    method,
    undefined,
    options,
  )
