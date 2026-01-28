/*
* Enable PGVector and create tables
*/

create extension vector
with
  schema extensions;

create table categories (
  id serial primary key,
  category text not null,
  embedding vector(1536)
);

create table products (
  id serial primary key,
  name text not null,
  category integer references categories(id),
  user_id uuid references auth.users(id),
  historic boolean default false
);


/** 
* Row Level Security
 */
alter table products enable row level security;
alter table categories enable row level security;

-- products: SELECT
CREATE POLICY "users can see only their own items"
ON products
FOR SELECT
USING (auth.uid() = user_id);

-- products: INSERT
CREATE POLICY "users can insert their own items"
ON products
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- products: UPDATE
CREATE POLICY "users can update their own products"
ON products
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- products: DELETE
CREATE POLICY "users can delete their own items"
ON products
FOR DELETE
USING (auth.uid() = user_id);

-- categories: SELECT
CREATE POLICY "categories are viewable by everyone"
ON categories
FOR SELECT
TO authenticated
USING (true);

/**
* Function to compare embeddings
*/

create or replace function match_category(
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id bigint,
  category text,
  similarity float
)
language sql stable
as $$
  select
    categories.id,
    categories.category,
    1 - (categories.embedding <=> query_embedding) as similarity
  from categories
  where 1 - (categories.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;