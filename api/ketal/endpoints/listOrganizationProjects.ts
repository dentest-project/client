import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectListOutput } from '../outputs'

export interface ListOrganizationProjectsParams {
  organizationId: string
}

export type ListOrganizationProjectsOptions = CallKetalMethodOptions

export type ListOrganizationProjectsResult = ProjectListOutput

export enum ListOrganizationProjectsErrorCode {
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListOrganizationProjects'

export const listOrganizationProjects = async (
  params: ListOrganizationProjectsParams,
  options: ListOrganizationProjectsOptions,
): Promise<ListOrganizationProjectsResult> =>
  callKetalMethod<
    ListOrganizationProjectsParams,
    ListOrganizationProjectsResult
  >(method, params, options)
