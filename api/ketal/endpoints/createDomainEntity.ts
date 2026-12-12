import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainEntityOutput } from '../outputs'

export interface CreateDomainEntityParams {
  projectId: string
  name: string
  description?: string | null
  properties?: Array<DomainPropertyInput>
  associations?: Array<DomainAssociationInput>
}

export interface CreateDomainEntityOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateDomainEntityResult = DomainEntityOutput

export enum CreateDomainEntityErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  InvalidDomainEntity = 20043,
  DomainEntityAlreadyExists = 20042,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateDomainEntity'

export const createDomainEntity = async (
  params: CreateDomainEntityParams,
  options: CreateDomainEntityOptions,
): Promise<CreateDomainEntityResult> =>
  callKetalMethod<CreateDomainEntityParams, CreateDomainEntityResult>(
    method,
    params,
    options,
  )
