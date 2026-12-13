import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { AssistantRedirectionOutput } from '../outputs'

export interface DenyAssistantAuthorizationRequestParams {
  requestId: string
}

export interface DenyAssistantAuthorizationRequestOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DenyAssistantAuthorizationRequestResult = AssistantRedirectionOutput

export enum DenyAssistantAuthorizationRequestErrorCode {
  AccessDenied = -32001,
  AssistantAuthorizationRequestNotFound = 20079,
  AssistantAuthorizationRequestExpired = 20080,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DenyAssistantAuthorizationRequest'

export const denyAssistantAuthorizationRequest = async (
  params: DenyAssistantAuthorizationRequestParams,
  options: DenyAssistantAuthorizationRequestOptions,
): Promise<DenyAssistantAuthorizationRequestResult> =>
  callKetalMethod<DenyAssistantAuthorizationRequestParams, DenyAssistantAuthorizationRequestResult>(method, params, options)
