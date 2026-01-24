import { serve } from 'https://deno.land/std/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const categories = [
  'Drink',
  'Vegetables',
  'Fruits',
  'Meat',
  'Fish',
  'Dairy',
  'Bread & Bakery',
  'Pasta, Rice & Cereal',
  'Baking',
  'Canned',
  'Frozen',
  'Sweets',
  'Deli',
  'Household',
  'Personal Care',
  'Pet Care',
];

async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input: text,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  const json = await res.json();
  return json.data[0].embedding;
}

serve(async () => {
  for (const category of categories) {
    const embedding = await getEmbedding(category);

    await supabase.from('categories').insert({
      category,
      embedding,
    });
  }

  return new Response(
    JSON.stringify({ done: true }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
