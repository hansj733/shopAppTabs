import { serve } from 'https://deno.land/std/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const categories = [
  {
    label: '음료',
    embeddingText: `
    음료는 사람이 마시기 위해 섭취하는 액체 형태의 식품이다.
    갈증 해소, 수분 보충, 기호 충족을 목적으로 하며
    주로 페트병이나 캔 형태로 판매된다.

    물, 생수,
    콜라, 사이다,
    커피,
    차,
    주스
    `,
  },
  {
    label: '채소',
    embeddingText: `
    채소는 식물의 잎, 줄기, 뿌리, 열매 등을 식용으로 사용하는 식재료이다.
    주로 반찬이나 요리의 재료로 사용되며
    신선식품 코너에서 생물 상태로 판매된다.

    양파,
    감자,
    상추,
    배추,
    브로콜리,
    오이
    `,
  },
  {
    label: '과일',
    embeddingText: `
    과일은 나무나 식물에서 열리는 열매로
    주로 생으로 섭취하거나 간식, 디저트로 먹는 식품이다.
    단맛과 수분이 많아 후식이나 간편식으로 소비된다.

    사과,
    바나나,
    귤,
    오렌지,
    포도,
    딸기
    `,
  },
  {
    label: '육류',
    embeddingText: `
    육류는 동물의 고기를 식용으로 사용하는 식재료이다.
    단백질이 풍부하며
    구이, 볶음, 찌개 등 다양한 요리에 사용된다.

    소고기,
    돼지고기,
    닭고기,
    삼겹살,
    목살,
    닭가슴살
    `,
  },
  {
    label: '해산물',
    embeddingText: `
    해산물은 바다나 강에서 얻는 수산 식재료이다.
    생물 상태 또는 냉장·냉동 형태로 판매되며
    국, 찜, 구이 요리에 활용된다.

    고등어,
    오징어,
    새우,
    조개,
    연어,
    참치
    `,
  },
  {
    label: '유제품',
    embeddingText: `
    유제품은 우유를 원료로 가공한 식품이다.
    냉장 보관이 필요하며
    음용 또는 조리 재료로 사용된다.

    우유,
    치즈,
    요거트,
    버터,
    생크림,
    요구르트
    `,
  },
  {
    label: '곡물·주식',
    embeddingText: `
    곡물과 주식은 식사의 중심이 되는 탄수화물 위주의 식품이다.
    밥이나 면 형태로 조리하여 섭취하며
    장기 보관이 가능한 경우가 많다.

    쌀,
    즉석밥,
    국수,
    파스타면,
    시리얼,
    오트밀
    `,
  },
  {
    label: '베이커리·빵',
    embeddingText: `
    베이커리 제품은 밀가루를 주원료로 구운 식품이다.
    간식이나 식사 대용으로 소비되며
    제과·제빵 코너에서 판매된다.

    식빵,
    모닝빵,
    바게트,
    크루아상,
    케이크,
    롤케이크
    `,
  },
  {
    label: '간편식',
    embeddingText: `
    간편식은 조리 시간이 거의 없거나
    바로 섭취할 수 있도록 가공된 식품이다.
    1인 가구나 바쁜 일상에서 주로 소비된다.

    라면,
    컵라면,
    컵밥,
    도시락,
    밀키트,
    즉석식품
    `,
  },
  {
    label: '냉동식품',
    embeddingText: `
    냉동식품은 장기 보관을 위해 냉동 처리된 식품이다.
    조리 후 섭취하며
    냉동 보관이 필수적이다.

    냉동만두,
    냉동피자,
    냉동치킨,
    냉동감자,
    냉동볶음밥,
    냉동야채
    `,
  },
  {
    label: '통조림·장기보관',
    embeddingText: `
    통조림과 장기보관 식품은 상온에서 오래 보관할 수 있도록 가공된 식품이다.
    비상식량이나 간편 조리에 자주 사용된다.

    참치캔,
    스팸,
    꽁치통조림,
    골뱅이캔,
    카레,
    짜장
    `,
  },
  {
    label: '과자·스낵',
    embeddingText: `
    과자와 스낵은 주로 간식으로 섭취하는 가공 식품이다.
    단맛이나 짠맛이 강하며
    휴식 시간에 소비된다.

    감자칩,
    초콜릿,
    초코바,
    사탕,
    젤리,
    쿠키
    `,
  },
  {
    label: '생활용품',
    embeddingText: `
    생활용품은 일상생활에서 반복적으로 사용하는 소모품이다.
    식품이 아니며
    주방이나 가정 관리에 사용된다.

    휴지,
    키친타월,
    세제,
    수세미,
    쓰레기봉투,
    랩
    `,
  },
  {
    label: '개인·위생용품',
    embeddingText: `
    개인·위생용품은 개인의 위생 관리와 청결을 위해 사용하는 제품이다.
    욕실이나 개인 공간에서 주로 사용된다.

    칫솔,
    치약,
    샴푸,
    바디워시,
    비누,
    세안제
    `,
  },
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
    const embedding = await getEmbedding(category.embeddingText);

    const { error } = await supabase.from('categories_v2').upsert(
      {
        label: category.label,
        embedding_text: category.embeddingText,
        embedding,
      },
      {
        onConflict: 'label',
      }
    );

    if (error) {
      console.error('UPSERT ERROR:', error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }
  }

  return new Response(JSON.stringify({ done: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
