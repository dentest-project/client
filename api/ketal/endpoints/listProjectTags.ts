import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { TagListOutput } from '../outputs'

export interface ListProjectTagsParams {
  projectId: string
}

export type ListProjectTagsOptions = CallKetalMethodOptions

export type ListProjectTagsResult = TagListOutput

export enum ListProjectTagsErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListProjectTags'

export const listProjectTags = async (
  params: ListProjectTagsParams,
  options: ListProjectTagsOptions,
): Promise<ListProjectTagsResult> =>
  callKetalMethod<ListProjectTagsParams, ListProjectTagsResult>(
    method,
    params,
    options,
  )
