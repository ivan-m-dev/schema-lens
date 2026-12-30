import { ApiError } from '../utils/apiError'

const MAX_TABLES = 50
const MAX_BYTES = 100 * 1024
const MAX_NAME_LENGTH = 100

// brackets and keywords inside these do not count
const TEXT_AND_COMMENTS =
  /'''(?:\\.|[^\\])*?'''|\/\/.*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`[^`]*`/g
const TABLE = /^[ \t]*Table\b/gim
const TABLE_NAME = /^(?:"[^"\n]+"|[^\s".{[]+)(?:\.(?:"[^"\n]+"|[^\s".{[]+))*/

/**
 * Rough check that stands in for the DBML parser of the backend.
 * Returns the names of the tables or throws the error the user should see.
 */
export function checkSchema(dbml: string): string[] {
  if (new TextEncoder().encode(dbml).length > MAX_BYTES) {
    throw new ApiError(400, 'too_large', 'A schema can be up to 100 KB.')
  }

  const code = dbml.replace(TEXT_AND_COMMENTS, (text) => text.replace(/[^\n]/g, ' '))
  const names = findTables(code, dbml)

  if (names.length === 0) {
    throw new ApiError(400, 'no_tables', 'The schema has no tables.')
  }
  checkBrackets(code, dbml)
  if (names.length > MAX_TABLES) {
    throw new ApiError(400, 'too_many_tables', 'A schema can have up to 50 tables.')
  }
  return names
}

/** A column or an enum value can also be called "table", so only the top level counts. */
function findTables(code: string, dbml: string) {
  const names: string[] = []

  for (const match of code.matchAll(TABLE)) {
    const before = code.slice(0, match.index)
    const depth = before.split('{').length - before.split('}').length
    if (depth > 0) continue

    const start = match.index + match[0].length
    const name = dbml.slice(start).split('\n', 1)[0].trimStart().match(TABLE_NAME)
    if (!name) throw syntaxError("Expected a table name after 'Table'.", dbml, start)
    names.push(name[0].replaceAll('"', ''))
  }
  return names
}

function checkBrackets(code: string, dbml: string) {
  const open: number[] = []

  for (let i = 0; i < code.length; i++) {
    const char = code[i]
    const last = code[open.at(-1) ?? -1]
    if (char === '{' || char === '[') {
      open.push(i)
    } else if (char === '}' && last === '[') {
      break
    } else if ((char === '}' && last === '{') || (char === ']' && last === '[')) {
      open.pop()
    }
  }

  // the first "[" that is still open comes before the "{" around it
  const at = open.find((i) => code[i] === '[') ?? open.at(-1)
  if (at === undefined) return

  if (code[at] === '[') {
    const lineEnd = dbml.indexOf('\n', at)
    const line = dbml.slice(0, lineEnd === -1 ? undefined : lineEnd).trimEnd()
    throw syntaxError("Expected ']' to close the column settings.", dbml, line.length)
  }
  throw syntaxError("Expected '}' to close this block.", dbml, at)
}

function syntaxError(message: string, dbml: string, index: number) {
  const before = dbml.slice(0, index).split('\n')
  const column = before[before.length - 1].length + 1
  return new ApiError(400, 'syntax', message, { line: before.length, column })
}

/** Name of a review that the user left without one (INP-7). */
export function defaultReviewName(tables: string[]) {
  const rest = tables.length - 2
  const name = tables.slice(0, 2).join(', ') + (rest > 0 ? ` +${rest}` : '')
  return name.slice(0, MAX_NAME_LENGTH)
}
