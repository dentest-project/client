import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { AssistantRedirectionOutput } from '../outputs'

export interface ApproveAssistantAuthorizationRequestParams {
  requestId: string
}

export interface ApproveAssistantAuthorizationRequestOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ApproveAssistantAuthorizationRequestResult = AssistantRedirectionOutput

export enum ApproveAssistantAuthorizationRequestErrorCode {
  AccessDenied = -32001,
  AssistantAuthorizationRequestNotFound = 20079,
  AssistantAuthorizationRequestExpired = 20080,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ApproveAssistantAuthorizationRequest'

export const approveAssistantAuthorizationRequest = async (
  params: ApproveAssistantAuthorizationRequestParams,
  options: ApproveAssistantAuthorizationRequestOptions,
): Promise<ApproveAssistantAuthorizationRequestResult> =>
  callKetalMethod<ApproveAssistantAuthorizationRequestParams, ApproveAssistantAuthorizationRequestResult>(method, params, options)
