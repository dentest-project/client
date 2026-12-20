import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectDetailedOutput } from '../outputs'

export interface CreateProjectParams {
  title: string
  visibility: 'public' | 'internal' | 'private'
  description?: string
  organizationId?: string | null
}

export interface CreateProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateProjectResult = ProjectDetailedOutput

export enum CreateProjectErrorCode {
  AccessDenied = -32001,
  OrganizationArchived = 20035,
  UserNotAllowedToCreateProjectInOrganization = 20020,
  ProjectAlreadyExists = 20022,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateProject'

export const createProject = async (
  params: CreateProjectParams,
  options: CreateProjectOptions,
): Promise<CreateProjectResult> =>
  callKetalMethod<CreateProjectParams, CreateProjectResult>(
    method,
    params,
    options,
  )
