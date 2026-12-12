import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectUserDetailedOutput } from '../outputs'

export interface AddUserToProjectParams {
  projectId: string
  userId: string
}

export interface AddUserToProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type AddUserToProjectResult = ProjectUserDetailedOutput

export enum AddUserToProjectErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToAdministrateProject = 20019,
  UserAlreadyPartOfProject = 20025,
  ProjectNotFound = 20014,
  UserNotFound = 20007,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'AddUserToProject'

export const addUserToProject = async (
  params: AddUserToProjectParams,
  options: AddUserToProjectOptions,
): Promise<AddUserToProjectResult> =>
  callKetalMethod<AddUserToProjectParams, AddUserToProjectResult>(
    method,
    params,
    options,
  )
