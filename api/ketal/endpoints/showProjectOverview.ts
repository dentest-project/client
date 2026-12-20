import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectOverviewOutput } from '../outputs'

export interface ShowProjectOverviewParams {
  projectId: string
}

export type ShowProjectOverviewOptions = CallKetalMethodOptions

export type ShowProjectOverviewResult = ProjectOverviewOutput

export enum ShowProjectOverviewErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowProjectOverview'

export const showProjectOverview = async (
  params: ShowProjectOverviewParams,
  options: ShowProjectOverviewOptions,
): Promise<ShowProjectOverviewResult> =>
  callKetalMethod<ShowProjectOverviewParams, ShowProjectOverviewResult>(
    method,
    params,
    options,
  )
