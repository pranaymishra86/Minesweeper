// Azure Functions HTTP Trigger for leaderboard
// Minimal implementation: returns 501 if no database configured.
// You can upgrade to Cosmos DB by setting env variables and wiring the SDK.

export async function GET(request, context) {
  // In a real setup, read top 5 scores from a DB filtered by difficulty
  // Here we return a stub when not configured
  return new Response(JSON.stringify({ top: [] }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  })
}

export async function POST(request, context) {
  try {
    const body = await request.json()
    const { name, score, seconds, bombsLeft, outcome, difficulty, when } = body || {}
    if (!name || typeof score !== 'number' || !difficulty) {
      return new Response(JSON.stringify({ error: 'invalid payload' }), { status: 400 })
    }
    // In a real setup, persist to DB here. For now, accept and no-op.
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'bad request' }), { status: 400 })
  }
}
