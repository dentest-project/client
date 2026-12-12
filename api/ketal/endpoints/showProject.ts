import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectDetailedOutput } from '../outputs'

export interface ShowProjectParams {
  projectSlug: string
  organizationSlug?: string | null
}

export type ShowProjectOptions = CallKetalMethodOptions

export type ShowProjectResult = ProjectDetailedOutput

export enum ShowProjectErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowProject'

export const showProject = async (
  params: ShowProjectParams,
  options: ShowProjectOptions,
): Promise<ShowProjectResult> =>
  callKetalMethod<ShowProjectParams, ShowProjectResult>(method, params, options)
