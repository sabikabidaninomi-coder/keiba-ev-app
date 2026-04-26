export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: JSON.stringify({ error: 'API key not configured' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const { type, query, raceInfo, results } = body;

  let prompt = '';

  if (type === 'race') {
    prompt = `あなたは競馬の専門家AIです。以下のレースについて出走馬データを生成してください。

レース: ${query}
競馬場: ${raceInfo.track} 距離: ${raceInfo.dist} ${raceInfo.surface} 馬場: ${raceInfo.baba}

以下のJSON形式のみで返答してください（前後の文章・コードブロック記号は不要）:
{
  "raceName": "レース正式名",
  "raceDate": "開催日（推定）",
  "grade": "G1/G2/G3/オープン等",
  "horses": [
    {
      "num": 1,
      "name": "馬名",
      "jockey": "騎手名",
      "trainer": "調教師名",
      "age": "馬齢（例:5歳牡）",
      "recentResults": "直近3走（例:1-3-2）",
      "courseAptitude": 0.85,
      "jockeyWinRate": 0.14,
      "comment": "一言コメント（15字以内）"
    }
  ]
}

出走馬は8〜16頭。実際のレースに近いリアルな馬名・騎手名を使ってください。
courseAptitude は0〜1のコース適性スコア、jockeyWinRate は騎手の直近勝率（0〜0.25程度）。`;

  } else if (type === 'advice') {
    const topHorses = results.slice(0, 5).map(r =>
      `${r.name}（EV:${r.ev ?? '未'}、勝率:${(r._prob * 100).toFixed(1)}%、オッズ:${r.odds ?? '未入力'}倍）`
    ).join('\n');
    prompt = `競馬予想AIとして、以下の期待値分析をもとに買い目を提案してください。

レース: ${raceInfo?.name ?? '不明'}
上位馬:
${topHorses}

日本語200字以内で、単勝・馬連・ワイド等の具体的な買い方を簡潔に提案してください。`;
  } else {
    return { statusCode: 400, body: JSON.stringify({ error: 'Unknown type' }) };
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!res.ok) {
      const err = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: err }) };
    }

    const data = await res.json();
    const text = data.content.map(c => c.text || '').join('');
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
}
