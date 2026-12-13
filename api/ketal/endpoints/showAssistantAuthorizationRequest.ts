import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { AssistantAuthorizationRequestOutput } from '../outputs'

export interface ShowAssistantAuthorizationRequestParams {
  requestId: string
}

export interface ShowAssistantAuthorizationRequestOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ShowAssistantAuthorizationRequestResult = AssistantAuthorizationRequestOutput

export enum ShowAssistantAuthorizationRequestErrorCode {
  AccessDenied = -32001,
  AssistantAuthorizationRequestNotFound = 20079,
  AssistantAuthorizationRequestExpired = 20080,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowAssistantAuthorizationRequest'

export const showAssistantAuthorizationRequest = async (
  params: ShowAssistantAuthorizationRequestParams,
  options: ShowAssistantAuthorizationRequestOptions,
): Promise<ShowAssistantAuthorizationRequestResult> =>
  callKetalMethod<ShowAssistantAuthorizationRequestParams, ShowAssistantAuthorizationRequestResult>(method, params, options)
