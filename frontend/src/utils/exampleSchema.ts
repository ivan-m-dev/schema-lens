export const EXAMPLE_SCHEMA = `Table users {
  id int [pk]
  email varchar
  fullName varchar
  created_at timestamp
}

Table orders {
  id int
  user_id int
  total float
  status varchar
  shipping_address varchar
  created_at timestamp
}

Ref: orders.user_id > users.id`
