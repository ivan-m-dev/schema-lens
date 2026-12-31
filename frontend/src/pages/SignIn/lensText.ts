interface LensLine {
  keyword: string
  text: string
  problem: boolean
}

/** A column with "!" is shown as a problem under the lens. */
const TABLES = [
  ['users', 'id int [pk]', '!email varchar', 'full_name varchar', 'created_at timestamp'],
  [
    'orders',
    'id int [pk]',
    '!user_id int',
    '!total float',
    '!status varchar',
    'created_at timestamp',
  ],
  ['products', 'id int [pk]', '!sku varchar', 'name varchar', '!price float'],
  ['payments', 'id int [pk]', '!order_id int', 'amount decimal(12,2)', 'paid_at timestamp'],
  ['order_items', '!order_id int', '!product_id int', 'quantity int'],
  ['addresses', 'id int [pk]', '!user_id int', 'city varchar', 'country char(2)'],
  ['coupons', '!code varchar', '!discount float', 'expires_at date'],
  ['reviews', 'id int [pk]', '!productId int', 'rating int', 'body text'],
  ['shipments', 'id int [pk]', '!order_id int', 'carrier varchar', 'sent_at timestamp'],
  ['categories', 'id int [pk]', '!name varchar', 'parent_id int'],
]

// enough for a window of 3840 x 2160
const COLUMNS = 15
const LINES = 84

function tableLines([name, ...columns]: string[]): LensLine[] {
  return [
    { keyword: 'Table ', text: `${name} {`, problem: false },
    ...columns.map((column) => ({
      keyword: '',
      text: `  ${column.replace('!', '')}`,
      problem: column.startsWith('!'),
    })),
    { keyword: '', text: '}', problem: false },
    { keyword: '', text: ' ', problem: false },
  ]
}

export const LENS_COLUMNS = Array.from({ length: COLUMNS }, (_, column) => {
  const lines: LensLine[] = []
  for (let table = column * 3 + (column % 2); lines.length < LINES; table++) {
    lines.push(...tableLines(TABLES[table % TABLES.length]))
  }
  return lines.slice(0, LINES)
})
