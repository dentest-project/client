import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { TagOutput } from '../outputs'

export interface CreateTagParams {
  projectId: string
  name: string
  color: string
}

export interface CreateTagOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateTagResult = TagOutput

export enum CreateTagErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateTag'

export const createTag = async (
  params: CreateTagParams,
  options: CreateTagOptions,
): Promise<CreateTagResult> =>
  callKetalMethod<CreateTagParams, CreateTagResult>(method, params, options)
