import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ConceptExplanation,
  DepthLevel,
  FollowUpRequest,
  FollowUpResponse,
} from '../src/shared/types.ts';
import { DEPTH_OPTIONS } from '../src/utils/explanation.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      503,
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function generateWithModelFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
  },
): Promise<string> {
  const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  let lastError: unknown;

  for (const candidate of candidates) {
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: candidate.model,
          contents: params.contents,
          config: {
            systemInstruction: params.systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: params.responseSchema,
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          },
        });
        const text = response.text?.trim();
        if (!text) {
          throw new ApiError('Gemini returned an empty response.', 502);
        }
        return text;
      } catch (error) {
        lastError = error;
        const msg = error instanceof Error ? error.message : String(error);
        const isTransient =
          msg.includes('503') ||
          msg.includes('502') ||
          msg.includes('ECONNRESET') ||
          msg.includes('ETIMEDOUT') ||
          msg.includes('UNAVAILABLE');
        if (!isTransient) {
          throw mapGeminiError(error);
        }
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 350));
        }
      }
    }
  }

  throw mapGeminiError(lastError);
}

function mapGeminiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  const msg = error instanceof Error ? error.message : String(error);

  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || msg.includes('401') || msg.includes('403')) {
    return new ApiError(
      'Unable to authenticate with Gemini. Please check GEMINI_API_KEY in Settings > Secrets.',
      403,
    );
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return new ApiError(
      'Rate limit reached while generating the explanation. Please wait a moment and try again.',
      429,
    );
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
    return new ApiError(
      'Gemini is experiencing temporary high demand. Please wait a moment and try again.',
      503,
    );
  }
  if (msg.includes('NOT_FOUND') || msg.includes('404')) {
    return new ApiError(
      'The requested Gemini model is unavailable right now.',
      502,
    );
  }
  return new ApiError(
    'Failed to generate explanation from Gemini. Please try again.',
    502,
  );
}

const explanationSchema = {
  type: Type.OBJECT,
  required: [
    'canonicalTitle',
    'tldr',
    'analogy',
    'steps',
    'glossary',
    'misconceptions',
    'quiz',
    'relatedConcepts',
  ],
  properties: {
    canonicalTitle: {
      type: Type.STRING,
      description: 'Clean, concise editorial title for the concept.',
    },
    tldr: {
      type: Type.STRING,
      description: '1 to 2 crisp, high-signal sentences summarizing the core idea.',
    },
    analogy: {
      type: Type.OBJECT,
      required: ['title', 'narrative', 'mapping'],
      properties: {
        title: {
          type: Type.STRING,
          description: 'Short catchy title for the real-world analogy.',
        },
        narrative: {
          type: Type.STRING,
          description: 'Concrete, relatable 2-4 sentence real-world analogy.',
        },
        mapping: {
          type: Type.STRING,
          description: '1-2 sentences explaining exactly how each piece of the analogy maps to the concept.',
        },
      },
    },
    steps: {
      type: Type.ARRAY,
      description: 'Ordered 4 to 6 step-by-step breakdown of how the mechanism works.',
      items: {
        type: Type.OBJECT,
        required: ['stepNumber', 'title', 'detail'],
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
          notation: {
            type: Type.STRING,
            description: 'Optional concise equation, pseudocode, or complexity note relevant at this depth.',
          },
        },
      },
    },
    glossary: {
      type: Type.ARRAY,
      description: '4 to 6 key terms with short plain-English definitions.',
      items: {
        type: Type.OBJECT,
        required: ['term', 'definition'],
        properties: {
          term: { type: Type.STRING },
          definition: { type: Type.STRING },
        },
      },
    },
    misconceptions: {
      type: Type.ARRAY,
      description: '3 common misconceptions or pitfalls paired with the accurate reality.',
      items: {
        type: Type.OBJECT,
        required: ['myth', 'reality'],
        properties: {
          myth: { type: Type.STRING },
          reality: { type: Type.STRING },
        },
      },
    },
    quiz: {
      type: Type.ARRAY,
      description: 'Exactly 2 multiple-choice check-your-understanding questions.',
      items: {
        type: Type.OBJECT,
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            description: 'Exactly 4 distinct plausible answer choices.',
            items: { type: Type.STRING },
          },
          correctIndex: {
            type: Type.INTEGER,
            description: 'Zero-based index (0 to 3) of the correct option.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Clear 1-2 sentence explanation of why the correct option is right.',
          },
        },
      },
    },
    relatedConcepts: {
      type: Type.ARRAY,
      description: '3 to 4 closely related concepts the learner can explore next.',
      items: { type: Type.STRING },
    },
  },
};

const followUpSchema = {
  type: Type.OBJECT,
  required: ['answer', 'keyTakeaway'],
  properties: {
    answer: {
      type: Type.STRING,
      description: 'Direct, well-structured answer in plain prose (2-4 concise paragraphs max).',
    },
    keyTakeaway: {
      type: Type.STRING,
      description: 'One crisp takeaway sentence summarizing the core insight.',
    },
    concreteExample: {
      type: Type.STRING,
      description: 'Optional short concrete example, calculation, or code/architecture snippet.',
    },
  },
};

export async function generateConceptExplanation(params: {
  topic: string;
  depth: DepthLevel;
  audience: string;
}): Promise<ConceptExplanation> {
  const depthConfig = DEPTH_OPTIONS.find((d) => d.id === params.depth) ?? DEPTH_OPTIONS[1];
  const ai = getAiClient();

  const systemInstruction = [
    'You are an extraordinary technical educator and clarity editor.',
    `Explain the requested concept at the "${depthConfig.label} (${depthConfig.subtitle})" depth level for a "${params.audience}" audience.`,
    `Depth guidance: ${depthConfig.guidance}`,
    'Write crisp, scannable, accurate prose with zero filler or fluff.',
    'For quiz questions: generate exactly 2 questions, each with exactly 4 distinct options and a valid correctIndex (0-3). Vary correctIndex across questions.',
    'For steps: include 4 to 6 ordered steps starting at stepNumber 1. Include "notation" only when a brief formula, pseudocode, or invariant adds genuine clarity for the selected depth.',
    'Keep glossary to 4 to 6 essential terms and misconceptions to 3 sharp myth-vs-reality pairs.',
  ].join('\n');

  const prompt = `Explain the concept: "${params.topic}"\nDepth Level: ${depthConfig.label} (${depthConfig.subtitle})\nTarget Audience / Context: ${params.audience}`;

  const rawText = await generateWithModelFallback(ai, {
    contents: prompt,
    systemInstruction,
    responseSchema: explanationSchema,
  });

  let parsed: Omit<ConceptExplanation, 'topic' | 'depth' | 'audience' | 'generatedAt'>;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new ApiError('Received malformed structured data from Gemini.', 502);
  }

  const normalizedQuiz = (parsed.quiz ?? []).slice(0, 2).map((q, index) => {
    const options = Array.isArray(q.options) && q.options.length >= 2 ? q.options.slice(0, 4) : ['Option A', 'Option B', 'Option C', 'Option D'];
    const boundedIndex =
      typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < options.length
        ? q.correctIndex
        : 0;
    return {
      id: q.id || `q${index + 1}`,
      question: q.question,
      options,
      correctIndex: boundedIndex,
      explanation: q.explanation,
    };
  });

  const normalizedSteps = (parsed.steps ?? []).map((s, index) => ({
    stepNumber: typeof s.stepNumber === 'number' ? s.stepNumber : index + 1,
    title: s.title,
    detail: s.detail,
    notation: s.notation?.trim() ? s.notation.trim() : undefined,
  }));

  return {
    topic: params.topic,
    canonicalTitle: parsed.canonicalTitle || params.topic,
    depth: params.depth,
    audience: params.audience,
    tldr: parsed.tldr,
    analogy: parsed.analogy,
    steps: normalizedSteps,
    glossary: parsed.glossary ?? [],
    misconceptions: parsed.misconceptions ?? [],
    quiz: normalizedQuiz,
    relatedConcepts: parsed.relatedConcepts ?? [],
    generatedAt: new Date().toISOString(),
  };
}

export async function generateFollowUpAnswer(
  req: FollowUpRequest,
): Promise<FollowUpResponse> {
  const depthConfig = DEPTH_OPTIONS.find((d) => d.id === req.explanation.depth) ?? DEPTH_OPTIONS[1];
  const ai = getAiClient();

  const systemInstruction = [
    'You are an extraordinary technical educator answering a learner follow-up question in context.',
    `Keep the explanation aligned with the active depth "${depthConfig.label} (${depthConfig.subtitle})" and audience "${req.explanation.audience}".`,
    `Depth guidance: ${depthConfig.guidance}`,
    'Be direct, concrete, and avoid repeating the entire previous explanation verbatim.',
  ].join('\n');

  const priorTurns = (req.history ?? [])
    .slice(-4)
    .map((h, i) => `Follow-up ${i + 1} Q: ${h.question}\nFollow-up ${i + 1} A: ${h.answer}`)
    .join('\n\n');

  const contextBlock = [
    `Concept: ${req.explanation.canonicalTitle}`,
    `TL;DR: ${req.explanation.tldr}`,
    `Steps summary: ${req.explanation.steps.map((s) => `${s.stepNumber}. ${s.title}: ${s.detail}`).join(' | ')}`,
    req.focusedSection ? `Learner clicked/focused on section: ${req.focusedSection}` : '',
    priorTurns ? `Recent follow-up conversation:\n${priorTurns}` : '',
    `New learner question: ${req.question}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const rawText = await generateWithModelFallback(ai, {
    contents: contextBlock,
    systemInstruction,
    responseSchema: followUpSchema,
  });

  try {
    const parsed = JSON.parse(rawText) as FollowUpResponse;
    return {
      answer: parsed.answer,
      keyTakeaway: parsed.keyTakeaway,
      concreteExample: parsed.concreteExample?.trim() ? parsed.concreteExample.trim() : undefined,
    };
  } catch {
    throw new ApiError('Received malformed follow-up data from Gemini.', 502);
  }
}
