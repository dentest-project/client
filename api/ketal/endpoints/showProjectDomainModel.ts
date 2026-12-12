import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainEntityListOutput } from '../outputs'

export interface ShowProjectDomainModelParams {
  projectId: string
}

export type ShowProjectDomainModelOptions = CallKetalMethodOptions

export type ShowProjectDomainModelResult = DomainEntityListOutput

export enum ShowProjectDomainModelErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowProjectDomainModel'

export const showProjectDomainModel = async (
  params: ShowProjectDomainModelParams,
  options: ShowProjectDomainModelOptions,
): Promise<ShowProjectDomainModelResult> =>
  callKetalMethod<ShowProjectDomainModelParams, ShowProjectDomainModelResult>(
    method,
    params,
    options,
  )
