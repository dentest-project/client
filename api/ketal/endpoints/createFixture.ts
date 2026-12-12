import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainFixtureOutput } from '../outputs'

export interface CreateFixtureParams {
  projectId: string
  entityId: string
  name: string
  propertyValues?: Array<PropertyValueInput>
  associationValues?: Array<AssociationValueInput>
}

export interface CreateFixtureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateFixtureResult = DomainFixtureOutput

export enum CreateFixtureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  InvalidDomainFixture = 20047,
  DomainFixtureAlreadyExists = 20046,
  DomainEntityNotFound = 20041,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateFixture'

export const createFixture = async (
  params: CreateFixtureParams,
  options: CreateFixtureOptions,
): Promise<CreateFixtureResult> =>
  callKetalMethod<CreateFixtureParams, CreateFixtureResult>(
    method,
    params,
    options,
  )
