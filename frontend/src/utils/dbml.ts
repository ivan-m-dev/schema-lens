interface LineTokens {
  keyword: string
  name: string
  rest: string
}

const KEYWORD = /^(\s*(?:TablePartial|TableGroup|Table|Enum|Ref|Project|indexes)\b:?\s*)(.*)$/

export function tokenizeLine(line: string): LineTokens {
  const keyword = line.match(KEYWORD)
  if (keyword) {
    const block = keyword[2].match(/^(.*?)(\s*\{)$/)
    return { keyword: keyword[1], name: block?.[1] ?? keyword[2], rest: block?.[2] ?? '' }
  }

  const column = line.match(/^(\s+\S+)(\s.+)$/)
  return { keyword: '', name: column?.[1] ?? line, rest: column?.[2] ?? '' }
}
