export class KetalJsonRpcError extends Error {
  code: number
  data?: unknown

  constructor(message: string, code: number, data?: unknown) {
    super(message)

    this.name = 'KetalJsonRpcError'
    this.code = code
    this.data = data
  }

  get statusCode(): number {
    if (this.code === -32001) {
      return 401
    }

    if (this.message.endsWith('NotFound')) {
      return 404
    }

    if (this.message.startsWith('UserNotAllowed')) {
      return 403
    }

    if (
      this.message.endsWith('AlreadyExists') ||
      this.message.startsWith('UserAlreadyPartOf')
    ) {
      return 409
    }

    return 500
  }
}

export class KetalTransportError extends Error {
  statusCode: number
  originalError?: unknown

  constructor(message: string, statusCode = 502, originalError?: unknown) {
    super(message)

    this.name = 'KetalTransportError'
    this.statusCode = statusCode
    this.originalError = originalError
  }
}

export const isKetalJsonRpcError = (error: unknown): error is KetalJsonRpcError =>
  error instanceof KetalJsonRpcError
