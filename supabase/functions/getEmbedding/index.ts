import { serve } from 'https://deno.land/std/http/server.ts';

// OpenAI embedding 생성 함수
async function generateEmbedding(input: string): Promise<number[]> {
  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error: ${err}`);
  }

  const json = await res.json();
  return json.data[0].embedding; // 1536차원
}

// 강의 코드와 동일한 역할의 Edge Function
serve(async (req) => {
  // 1️⃣ 요청에서 텍스트 추출
  const { input } = await req.json();

  if (!input) {
    return new Response(
      JSON.stringify({ error: 'input is required' }),
      { status: 400 }
    );
  }

  // 2️⃣ embedding 생성
  const embedding = await generateEmbedding(input);

  // 3️⃣ embedding 반환
  return new Response(
    JSON.stringify({ embedding }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
