import { ApiError as GeminiApiError } from '@google/genai';
import { getGeminiClient, GEMINI_MODEL } from '../../config/gemini.js';
import { ProcessingError } from '../../utils/ProcessingError.js';
import { SYSTEM_INSTRUCTION, buildUserPrompt } from './prompts.js';
import { buildResponseJsonSchema, validateMaterial, InvalidOutputError } from './schemas.js';

const OUTPUT_ATTEMPTS = 2; // 1 retry if Gemini's reply is unusable (HTTP errors are retried by the SDK)

// Turns SDK / network errors into messages that are safe to show the user.
// Details go to the server log only.
function toUserError(err) {
  if (err instanceof GeminiApiError) {
    console.error(`[gemini] API error ${err.status}: ${err.message}`);
    if (err.status === 429) {
      return new ProcessingError('The AI service is busy or its usage limit was reached. Please try again later.');
    }
    if (err.status >= 500) {
      return new ProcessingError('The AI service is temporarily unavailable. Please try again in a few minutes.');
    }
    // 400 / 401 / 403 / 404 = our configuration (bad key, wrong model name, ...)
    return new ProcessingError('Study material generation is unavailable right now. Please contact the team.');
  }
  console.error('[gemini] request failed:', err.message);
  return new ProcessingError('Could not reach the AI service. Please try again.');
}

async function callGemini(ai, contents, responseJsonSchema) {
  let response;
  try {
    response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3, // low: we want faithful, not creative
        responseMimeType: 'application/json',
        responseJsonSchema,
      },
    });
  } catch (err) {
    throw toUserError(err);
  }

  if (response.promptFeedback?.blockReason) {
    console.error(`[gemini] prompt blocked: ${response.promptFeedback.blockReason}`);
    throw new ProcessingError('The AI could not process this document.');
  }

  if (!response.text) throw new InvalidOutputError('empty reply');
  return response.text;
}

function parseJson(text) {
  // Normally pure JSON; strip markdown fences in case the model adds them
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new InvalidOutputError('reply is not valid JSON (possibly cut off)');
  }
}

// text:    extracted document text
// options: { summary, quiz, flashcards }
// returns: { summary: { content, keyPoints } | null, questions: [...], flashcards: [...] }
// `deps.client` lets tests inject a fake client.
export async function generateStudyMaterial(text, options, deps = {}) {
  const ai = deps.client ?? getGeminiClient();
  if (!ai) {
    console.error('[gemini] GEMINI_API_KEY is not set');
    throw new ProcessingError('Study material generation is not available right now. Please contact the team.');
  }

  const contents = buildUserPrompt(text, options);
  const responseJsonSchema = buildResponseJsonSchema(options);

  for (let attempt = 1; attempt <= OUTPUT_ATTEMPTS; attempt++) {
    try {
      const raw = await callGemini(ai, contents, responseJsonSchema);
      return validateMaterial(parseJson(raw), options); // FR12
    } catch (err) {
      if (!(err instanceof InvalidOutputError)) throw err;
      console.warn(`[gemini] attempt ${attempt}/${OUTPUT_ATTEMPTS} unusable: ${err.message}`);
    }
  }

  throw new ProcessingError(
    'Could not generate reliable study material from this document. It may be too short or unclear.'
  );
}