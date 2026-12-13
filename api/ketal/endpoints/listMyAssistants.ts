import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { AssistantConnectionListOutput } from '../outputs'

export type ListMyAssistantsParams = undefined

export interface ListMyAssistantsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListMyAssistantsResult = AssistantConnectionListOutput

export enum ListMyAssistantsErrorCode {
  AccessDenied = -32001,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListMyAssistants'

export const listMyAssistants = async (
  options: ListMyAssistantsOptions,
): Promise<ListMyAssistantsResult> =>
  callKetalMethod<ListMyAssistantsParams, ListMyAssistantsResult>(
    method,
    undefined,
    options,
  )
