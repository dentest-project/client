import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectListOutput } from '../outputs'

export type ListMyProjectsParams = undefined

export interface ListMyProjectsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListMyProjectsResult = ProjectListOutput

export enum ListMyProjectsErrorCode {
  AccessDenied = -32001,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListMyProjects'

export const listMyProjects = async (
  options: ListMyProjectsOptions,
): Promise<ListMyProjectsResult> =>
  callKetalMethod<ListMyProjectsParams, ListMyProjectsResult>(
    method,
    undefined,
    options,
  )
