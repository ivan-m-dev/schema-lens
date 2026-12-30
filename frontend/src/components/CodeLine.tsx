import { memo } from 'react'
import { tokenizeLine } from '../utils/dbml'
import styles from './CodeLine.module.css'

export const CodeLine = memo(function CodeLine({ text }: { text: string }) {
  const { keyword, name, rest } = tokenizeLine(text)

  return (
    <>
      {keyword && <span className={styles.keyword}>{keyword}</span>}
      {name}
      {rest && <span className={styles.rest}>{rest}</span>}
    </>
  )
})
