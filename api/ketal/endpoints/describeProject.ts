import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectDetailedOutput } from '../outputs'

export interface DescribeProjectParams {
  projectId: string
  description: string
}

export interface DescribeProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DescribeProjectResult = ProjectDetailedOutput

export enum DescribeProjectErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DescribeProject'

export const describeProject = async (
  params: DescribeProjectParams,
  options: DescribeProjectOptions,
): Promise<DescribeProjectResult> =>
  callKetalMethod<DescribeProjectParams, DescribeProjectResult>(
    method,
    params,
    options,
  )
