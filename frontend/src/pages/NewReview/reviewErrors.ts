import type { ApiError } from '../../utils/apiError'

interface ErrorText {
  title: string
  text: string
}

export function describeReviewError(error: ApiError): ErrorText {
  switch (error.code) {
    case 'syntax':
      return {
        title: `Syntax error on line ${error.line}, character ${error.column}`,
        text: `${error.message} Fix the line and start the review again.`,
      }
    case 'no_tables':
      return {
        title: 'No tables found',
        text: 'Add at least one table and start the review again.',
      }
    case 'too_many_tables':
      return {
        title: 'Too many tables',
        text: 'A schema can have up to 50 tables. Remove some tables and start the review again.',
      }
    case 'too_large':
      return { title: 'Schema is too large', text: 'A schema can be up to 100 KB.' }
    case 'daily_limit':
      return {
        title: 'Daily limit reached',
        text: 'You can run 10 reviews per day. The limit resets at 00:00 UTC.',
      }
    default:
      return { title: 'The review did not start', text: error.message }
  }
}
