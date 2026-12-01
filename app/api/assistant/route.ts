import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const languageNames: Record<string, string> = {
  as: 'Assamese', bn: 'Bengali', brx: 'Bodo', doi: 'Dogri', gu: 'Gujarati', hi: 'Hindi', kn: 'Kannada', ks: 'Kashmiri', kok: 'Konkani', mai: 'Maithili', ml: 'Malayalam', mni: 'Manipuri (Meitei)', mr: 'Marathi', ne: 'Nepali', or: 'Odia', pa: 'Punjabi', sa: 'Sanskrit', sat: 'Santali', sd: 'Sindhi', ta: 'Tamil', te: 'Telugu', ur: 'Urdu',
};

export async function POST(request: Request) {
  let body: { message?: unknown; language?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Please send a valid message.' }, { status: 400 });
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const language = typeof body.language === 'string' ? body.language : '';
  if (!message || message.length > 2000) {
    return NextResponse.json({ error: 'Message must be between 1 and 2,000 characters.' }, { status: 400 });
  }
  if (!(language in languageNames)) {
    return NextResponse.json({ error: 'Choose a supported language before sending.' }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'The AI assistant is not configured yet. Add OPENAI_API_KEY to the Vercel project environment variables, then redeploy.' }, { status: 503 });
  }

  const history = Array.isArray(body.history)
    ? body.history.slice(-8).filter((item): item is { role: 'user' | 'assistant'; content: string } => {
        if (!item || typeof item !== 'object') return false;
        const candidate = item as { role?: unknown; content?: unknown };
        return (candidate.role === 'user' || candidate.role === 'assistant') && typeof candidate.content === 'string' && candidate.content.length <= 2000;
      })
    : [];

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        messages: [
          { role: 'system', content: `You are AgriDirect's practical agricultural marketplace assistant. Reply entirely in ${languageNames[language]} (code ${language}) using clear, farmer-friendly language. Help with Indian crop prices, mandi and live bidding rules, quality grading, storage, crop quantity, market recommendations, buyer negotiations and AgriDirect loyalty rewards. Never invent live market prices, bids, datasets, or financial transactions. Clearly say when current local data is unavailable and ask for the farmer's crop, quantity and location when needed. You may advise but must never place bids, accept offers, or change wallets.` },
          ...history,
          { role: 'user', content: message },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) {
      console.error('Assistant provider returned status', response.status);
      return NextResponse.json({ error: response.status === 429 ? 'The assistant is busy. Please try again in a moment.' : 'The assistant could not complete that request. Please try again.' }, { status: response.status === 429 ? 429 : 502 });
    }
    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return NextResponse.json({ error: 'The assistant returned an empty response. Please try again.' }, { status: 502 });
    }
    return NextResponse.json({ reply: reply.trim() });
  } catch (error) {
    console.error('Assistant request failed', error);
    return NextResponse.json({ error: 'Could not reach the assistant. Check your connection and try again.' }, { status: 502 });
  }
}
