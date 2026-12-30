export type ApiErrorCode =
  | 'wrong_credentials'
  | 'no_session'
  | 'not_found'
  | 'already_completed'
  | 'retry_not_allowed'
  | 'syntax'
  | 'no_tables'
  | 'too_many_tables'
  | 'too_large'
  | 'daily_limit'

interface Position {
  line: number
  column: number
}

/** Error of a failed action, in the shape the backend will return. */
export class ApiError extends Error {
  readonly status: 400 | 401 | 404 | 409 | 429
  readonly code: ApiErrorCode
  /** Only for syntax errors, both from 1. */
  readonly line?: number
  readonly column?: number

  constructor(
    status: ApiError['status'],
    code: ApiErrorCode,
    message: string,
    position?: Position,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.line = position?.line
    this.column = position?.column
  }
}
