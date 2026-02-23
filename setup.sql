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
-------------------------------------------------------------------------
-- my Table
create table categories_v2 (
  id serial primary key,
  label text not null unique,
  embedding_text text not null,
  embedding vector(1536)
);

create table products (
  id serial primary key,
  name text not null,
  category integer references categories(id),
  user_id uuid references auth.users(id),
  historic boolean default false
);

-- my RLS
alter table products enable row level security;
alter table categories_v2 enable row level security;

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

-- categories_v2: SELECT
CREATE POLICY "categories_v2 are viewable by everyone"
ON categories_v2
FOR SELECT
TO authenticated
USING (true);

-- my Function to compare embeddings
create or replace function match_category_v2(
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id int,
  label text,
  similarity float
)
language sql
stable
as $$
  select
    c.id,
    c.label,
    1 - (c.embedding <=> query_embedding) as similarity
  from categories_v2 c
  where 1 - (c.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;
