import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import type { DepthLevel, FollowUpRequest } from './src/shared/types.ts';
import { validateExplainInput } from './src/utils/explanation.ts';
import {
  ApiError,
  generateConceptExplanation,
  generateFollowUpAnswer,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const VALID_DEPTHS: DepthLevel[] = ['eli5', 'undergrad', 'practitioner'];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/explain', async (req, res) => {
    try {
      const { topic, depth, audience } = req.body ?? {};
      if (typeof topic !== 'string') {
        res.status(400).json({ error: 'Topic must be a string.' });
        return;
      }

      const validation = validateExplainInput(topic, typeof audience === 'string' ? audience : undefined);
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const normalizedDepth: DepthLevel = VALID_DEPTHS.includes(depth) ? depth : 'undergrad';

      const explanation = await generateConceptExplanation({
        topic: validation.normalizedTopic,
        depth: normalizedDepth,
        audience: validation.normalizedAudience,
      });

      res.json(explanation);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred while generating the explanation.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/followup', async (req, res) => {
    try {
      const body = req.body as Partial<FollowUpRequest> | undefined;
      if (!body?.explanation || typeof body.question !== 'string') {
        res.status(400).json({ error: 'Both an active explanation and a question string are required.' });
        return;
      }

      const trimmedQuestion = body.question.trim().replace(/\s+/g, ' ');
      if (trimmedQuestion.length < 2 || trimmedQuestion.length > 400) {
        res.status(400).json({ error: 'Follow-up question must be between 2 and 400 characters.' });
        return;
      }

      const result = await generateFollowUpAnswer({
        explanation: body.explanation,
        question: trimmedQuestion,
        focusedSection: typeof body.focusedSection === 'string' ? body.focusedSection.trim() : undefined,
        history: Array.isArray(body.history) ? body.history : undefined,
      });

      res.json(result);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred while answering the follow-up.';
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
