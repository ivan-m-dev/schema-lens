import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { classNames } from '../utils/classNames'
import styles from './DataTable.module.css'

export interface Column<T> {
  header: string
  width: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
  muted?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  rowLink: (row: T) => string
}

export function DataTable<T>({ columns, rows, rowKey, rowLink }: DataTableProps<T>) {
  const [nameColumn, ...otherColumns] = columns

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map(({ header, width, align }) => (
              <th
                key={header}
                scope="col"
                style={{ width }}
                className={align === 'right' ? styles.right : undefined}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              <th scope="row">
                <Link to={rowLink(row)} className={styles.link}>
                  <div className={styles.name}>{nameColumn.render(row)}</div>
                </Link>
              </th>
              {otherColumns.map(({ header, render, align, muted }) => (
                <td
                  key={header}
                  className={classNames(align === 'right' && styles.right, muted && styles.muted)}
                >
                  {render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
