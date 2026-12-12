import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainFixtureListOutput } from '../outputs'

export interface ListProjectFixturesParams {
  projectId: string
}

export type ListProjectFixturesOptions = CallKetalMethodOptions

export type ListProjectFixturesResult = DomainFixtureListOutput

export enum ListProjectFixturesErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListProjectFixtures'

export const listProjectFixtures = async (
  params: ListProjectFixturesParams,
  options: ListProjectFixturesOptions,
): Promise<ListProjectFixturesResult> =>
  callKetalMethod<ListProjectFixturesParams, ListProjectFixturesResult>(
    method,
    params,
    options,
  )
