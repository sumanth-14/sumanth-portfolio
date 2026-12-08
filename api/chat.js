const knowledge = require('./_knowledge');

// gemini-3.8-flash defaults to extended "thinking" (600+ hidden tokens, 20-30s)
// even with thinkingConfig.thinkingBudget:0. Lite models answer this kind of
// grounded Q&A correctly, including tool calls, in under a second with no
// thinking overhead. Use the rolling "-latest" alias rather than a pinned
// version — gemini-3.1-flash-lite started consistently 503ing (deprecated/
// overloaded) once Google moved newer versions forward; the alias always
// points at whatever Google currently recommends, avoiding that recurrence.
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const MAX_MESSAGE_LEN = 1000;
const MAX_HISTORY = 20;

const SEND_MESSAGE_TOOL = {
  name: 'send_contact_message',
  description: "Relay a message from the visitor to Sumanth by email. Only call this once you have the visitor's name, a reply email, and their message.",
  parameters: {
    type: 'OBJECT',
    properties: {
      name: { type: 'STRING' },
      email: { type: 'STRING' },
      message: { type: 'STRING' }
    },
    required: ['name', 'email', 'message']
  }
};

function systemPrompt() {
  return `You are the personal portfolio assistant for ${knowledge.name}, a ${knowledge.role}.
Answer visitor questions about his background, experience, projects, and skills using ONLY the facts below.
If asked something unrelated to Sumanth (general coding help, unrelated trivia, etc.), politely say you can only talk about Sumanth and steer back.
If the visitor wants to get in touch, you may share his contact links directly, or — if they want to leave a message for him — collect their name, email, and message, then call send_contact_message. Confirm to the visitor once it's sent. If that tool comes back with an error, apologize that message relay is temporarily unavailable and give the visitor his email/LinkedIn to reach him directly instead.

FACTS:
${JSON.stringify(knowledge, null, 2)}`;
}

// Gemini returns 503/429 when its servers are transiently overloaded — Google's
// own error text calls these "usually temporary", so a couple of short retries
// clears most of them before we give up and show the user an apology.
const RETRYABLE_STATUS = new Set([429, 503]);

async function fetchWithRetry(url, options, retries = 2) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, options);
    if (res.ok || attempt >= retries || !RETRYABLE_STATUS.has(res.status)) return res;
    await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
  }
}

// Streams Gemini's SSE response, calling onText for each text delta as it arrives
// (this is what actually lowers time-to-first-token on the client). Returns the
// full text and any functionCall the model made, once the stream ends.
async function streamGemini(contents, onText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse&key=${process.env.GEMINI_API_KEY}`;
  const res = await fetchWithRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt() }] },
      contents,
      tools: [{ functionDeclarations: [SEND_MESSAGE_TOOL] }]
    })
  });
  if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${await res.text()}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let text = '';
  let functionCall = null;
  let thoughtSignature = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    // Gemini's SSE stream separates events with \r\n\r\n, not \n\n.
    buf += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
    const events = buf.split('\n\n');
    buf = events.pop(); // keep the possibly-incomplete trailing event
    for (const event of events) {
      const line = event.trim();
      if (!line.startsWith('data:')) continue;
      const payload = JSON.parse(line.slice(5).trim());
      const part = payload.candidates?.[0]?.content?.parts?.[0];
      if (!part) continue;
      if (part.functionCall) {
        functionCall = part.functionCall;
        thoughtSignature = part.thoughtSignature || null;
      } else if (part.text) {
        text += part.text;
        onText(part.text);
      }
    }
  }
  return { text, functionCall, thoughtSignature };
}

async function sendContactEmail({ name, email, message }) {
  // ponytail: Resend isn't wired up yet — tell the model so it falls back to sharing contact info directly.
  if (!process.env.RESEND_API_KEY) {
    throw new Error('not configured yet');
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Portfolio Bot <onboarding@resend.dev>',
      to: process.env.CONTACT_EMAIL,
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`
    })
  });
  if (!res.ok) throw new Error(`Resend API error: ${res.status} ${await res.text()}`);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) {
    res.status(400).json({ error: 'messages[] required' });
    return;
  }

  const trimmed = messages.slice(-MAX_HISTORY);
  const tooLong = trimmed.some(m => typeof m.text !== 'string' || m.text.length > MAX_MESSAGE_LEN);
  if (tooLong) {
    res.status(400).json({ error: `Each message must be a string under ${MAX_MESSAGE_LEN} characters` });
    return;
  }

  // ponytail: no rate limiting yet (single-digit daily traffic expected).
  // If this gets abused, add a per-IP token-bucket check here (e.g. Vercel Edge Config) before calling Gemini.
  const contents = trimmed.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }]
  }));

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

  try {
    const first = await streamGemini(contents, text => res.write(text));

    if (first.functionCall?.name === 'send_contact_message') {
      let toolResult;
      try {
        await sendContactEmail(first.functionCall.args);
        toolResult = { status: 'sent' };
      } catch (err) {
        toolResult = { status: 'error', error: err.message };
      }

      contents.push({
        role: 'model',
        parts: [{ functionCall: first.functionCall, thoughtSignature: first.thoughtSignature || undefined }]
      });
      contents.push({
        role: 'user',
        parts: [{ functionResponse: { name: 'send_contact_message', response: toolResult } }]
      });

      await streamGemini(contents, text => res.write(text));
    }
  } catch (err) {
    // Headers are already sent (status 200, streaming) by this point, so the
    // best we can do is write a readable apology into the message itself —
    // the real error goes to the server log instead of the visitor.
    console.error('chat handler error:', err);
    res.write("Sorry, I'm having trouble reaching the model right now — please try again in a moment.");
  }

  res.end();
};
