CREATE TABLE invoices (
  id TEXT PRIMARY KEY,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  total_amount_in_cents INTEGER NOT NULL
);

CREATE TABLE line_items (
  id SERIAL PRIMARY KEY,
  bill_id TEXT REFERENCES invoices(id),
  description TEXT NOT NULL,
  amount_in_cents INTEGER NOT NULL
);
