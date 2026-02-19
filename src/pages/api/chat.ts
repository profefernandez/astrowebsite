import type { APIRoute } from 'astro';

const LL_API_URL = import.meta.env.LAUNCH_LEMONADE_API_URL || 'https://sip.launchlemonade.app/api/1.1/wf';
const LL_API_KEY = import.meta.env.LAUNCH_LEMONADE_API_KEY || '';

/**
 * POST /api/chat
 *
 * Proxies chat messages to Launch Lemonade, keeping the API key server-side.
 *
 * Request body:
 *   { assistant_id: string, conversation_id?: string, input: string }
 *
 * Response:
 *   { conversation_id: string, response: string, error?: string }
 */
export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { assistant_id, conversation_id = '', input } = body;

    if (!assistant_id || !input) {
      return new Response(
        JSON.stringify({ error: 'assistant_id and input are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!LL_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Launch Lemonade API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Step 1: Send message to Launch Lemonade
    const runRes = await fetch(`${LL_API_URL}/run_assistant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LL_API_KEY}`,
      },
      body: JSON.stringify({ assistant_id, conversation_id, input }),
    });

    if (!runRes.ok) {
      const errText = await runRes.text();
      return new Response(
        JSON.stringify({ error: `Launch Lemonade error: ${runRes.status}`, details: errText }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const runData = await runRes.json();

    if (runData.Error === 'Yes') {
      return new Response(
        JSON.stringify({ error: runData.Error_Reason || 'Unknown error from assistant' }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Step 2: Fetch the actual response (poll with retries)
    const responseId = runData.Response_ID;
    const convId = runData.Conversation_ID;
    let assistantResponse = '';

    for (let attempt = 0; attempt < 30; attempt++) {
      await new Promise((r) => setTimeout(r, 1000)); // wait 1s between polls

      const getRes = await fetch(`${LL_API_URL}/get_run_assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LL_API_KEY}`,
        },
        body: JSON.stringify({ response_id: responseId }),
      });

      if (!getRes.ok) continue;

      const getData = await getRes.json();

      // Check if response is ready (adjust based on actual API response shape)
      if (getData.response || getData.Response || getData.output || getData.Output) {
        assistantResponse = getData.response || getData.Response || getData.output || getData.Output;
        break;
      }

      // If there's a status field indicating completion
      if (getData.status === 'completed' || getData.Status === 'completed') {
        assistantResponse = getData.response || getData.Response || getData.output || getData.Output || '';
        break;
      }
    }

    return new Response(
      JSON.stringify({
        conversation_id: convId,
        response: assistantResponse || 'No response received. Please try again.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[chat api]', err);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
