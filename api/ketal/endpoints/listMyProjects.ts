import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export type ListMyProjectsParams = undefined

export interface ListMyProjectsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListMyProjectsResult = Array<{
  id: string
  title: string
  slug: string
  visibility: 'public' | 'internal' | 'private'
  rootPath: {
    id: string
    name: string
    slug: string
  }
}>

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
