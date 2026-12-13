import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DisconnectAssistantParams {
  connectionId: string
}

export interface DisconnectAssistantOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DisconnectAssistantResult = null

export enum DisconnectAssistantErrorCode {
  AccessDenied = -32001,
  AssistantConnectionNotFound = 20088,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DisconnectAssistant'

export const disconnectAssistant = async (
  params: DisconnectAssistantParams,
  options: DisconnectAssistantOptions,
): Promise<DisconnectAssistantResult> =>
  callKetalMethod<DisconnectAssistantParams, DisconnectAssistantResult>(method, params, options)
