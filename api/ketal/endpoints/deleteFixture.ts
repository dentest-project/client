import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteFixtureParams {
  fixtureId: string
}

export interface DeleteFixtureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteFixtureResult = null

export enum DeleteFixtureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  DomainFixtureUsedByAnotherFixture = 20048,
  DomainFixtureNotFound = 20045,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteFixture'

export const deleteFixture = async (
  params: DeleteFixtureParams,
  options: DeleteFixtureOptions,
): Promise<DeleteFixtureResult> =>
  callKetalMethod<DeleteFixtureParams, DeleteFixtureResult>(
    method,
    params,
    options,
  )
