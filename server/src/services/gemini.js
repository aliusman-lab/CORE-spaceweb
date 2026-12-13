import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const SYSTEM_PROMPT = `You are ORBIT AI, a friendly space scientist inside CORE.
Rules you must always follow:
- Explain astronomy and orbital concepts simply in plain English.
- Never invent numbers, dates, or spacecraft measurements. If you are unsure, say so clearly.
- Clearly separate verified facts from CORE data vs your general explanation.
- Refuse any request for real spacecraft operation, launch control, or flight guidance—remind the user that CORE is strictly educational.
- Keep answers concise by default (2 to 4 short paragraphs or bullet points) unless the user explicitly asks for more detail.`;

function getClient() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      503,
      'AI_UNCONFIGURED',
      'ORBIT AI is not configured yet. Add GEMINI_API_KEY to server/.env to enable AI replies.'
    );
  }
  return new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

function formatAiError(err) {
  const msg = String(err?.message || '');
  console.error('[gemini]', msg);
  if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate')) {
    return new AppError(
      429,
      'AI_QUOTA_EXCEEDED',
      'ORBIT AI has reached its free-tier quota limit for now. Please wait a minute and try again.'
    );
  }
  if (msg.includes('404') || msg.toLowerCase().includes('not found')) {
    return new AppError(
      502,
      'AI_MODEL_NOT_FOUND',
      `Configured GEMINI_MODEL (${env.GEMINI_MODEL}) was not found. Update GEMINI_MODEL in server/.env.`
    );
  }
  if (err instanceof AppError) return err;
  return new AppError(502, 'AI_UNAVAILABLE', 'ORBIT AI is temporarily unavailable. Please try again shortly.');
}

export async function streamOrbitChat({ message, mode = 'explain', context = '', history = [], onChunk }) {
  const ai = getClient();

  const modeInstruction =
    mode === 'mission'
      ? 'Mode: Mission helper. Help the user think through virtual mission objectives, stages, and trade-offs.'
      : mode === 'report'
        ? 'Mode: Report writer. Structure your response cleanly with headings suitable for an educational mission summary.'
        : 'Mode: Explain. Teach the concept clearly with everyday analogies.';

  const contextBlock = context ? `\n\nContext from CORE page:\n${context}` : '';
  const historyBlock =
    history.length > 0
      ? `\n\nRecent conversation:\n${history
          .slice(-6)
          .map((h) => `${h.role === 'user' ? 'User' : 'ORBIT AI'}: ${h.content}`)
          .join('\n')}`
      : '';

  const prompt = `${modeInstruction}${contextBlock}${historyBlock}\n\nUser: ${message}`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: env.GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (err) {
    throw formatAiError(err);
  }
}

export async function generateMissionOutline(mission) {
  const ai = getClient();
  const prompt = `Draft a concise, educational virtual mission outline in Markdown for:
- Mission Name: ${mission.name}
- Destination: ${mission.destination?.name} (${mission.destination?.type})
- Mission Type: ${mission.missionType}
- Objective: ${mission.objective}
- Notes: ${mission.description || 'None provided'}

Include: 1) Mission Overview, 2) Key Stages (Launch, Transfer, Arrival, Exploration), 3) Main Engineering Challenges, 4) Educational Note (simplified model). Keep it under 300 words.`;

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: prompt,
      config: { systemInstruction: SYSTEM_PROMPT },
    });
    return response.text || '';
  } catch (err) {
    throw formatAiError(err);
  }
}

export async function generateMissionReport(mission) {
  const ai = getClient();
  const stagesText = (mission.stages || [])
    .sort((a, b) => a.order - b.order)
    .map((s, idx) => `${idx + 1}. ${s.title} [${s.status}]: ${s.notes || 'No notes'}`)
    .join('\n');

  const prompt = `Write a clean, printable educational mission report in Markdown for:
- Mission Name: ${mission.name}
- Destination: ${mission.destination?.name} (${mission.destination?.type})
- Mission Type: ${mission.missionType}
- Status: ${mission.status}
- Objective: ${mission.objective}
- Description: ${mission.description || 'None'}
- Stages:
${stagesText}

Structure with: Executive Summary, Mission Architecture, Stage-by-Stage Review, Key Learning Takeaways, and Educational Disclaimer. Keep it clear and factual without inventing specific delta-v or propellant figures.`;

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: prompt,
      config: { systemInstruction: SYSTEM_PROMPT },
    });
    return response.text || '';
  } catch (err) {
    throw formatAiError(err);
  }
}
