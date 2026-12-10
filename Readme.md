# AI Concept Explainer

> **Learn any concept in simple language, with examples, step-by-step explanations, summaries, and practice questions.**

AI Concept Explainer is a student-friendly web application that transforms complex academic and technical topics into clear, structured explanations tailored to the learner's chosen difficulty level. Built with modern web technologies, it acts as a focused study companion rather than a generic chat interface.

---

## 📋 Table of Contents
- [Problem & Solution](#-problem--solution)
- [Core Principles](#-core-principles)
- [Features (MVP vs. Roadmap)](#-features-mvp-vs-roadmap)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Database Schema (Phase 2)](#-database-schema-phase-2)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Deployment Guide](#-deployment-guide)
- [Security & AI Limitations](#-security--ai-limitations)

---

## 🎯 Problem & Solution

### The Problem
Students frequently encounter textbook explanations that are overly technical, lengthy, or disconnected from real-world context. Searching across multiple websites often yields fragmented information at inconsistent difficulty levels.

### The Solution
AI Concept Explainer provides a single, distraction-free interface where learners enter a topic (e.g., *"Recursion"*, *"Photosynthesis"*, or *"DBMS Normalization"*) and choose their proficiency level. A secure server endpoint validates the request, queries an LLM using strict educational prompt engineering, validates the structured JSON output, and presents:
- **Simple Meaning & Why It Matters**
- **Relatable Real-Life Analogy**
- **Step-by-Step Breakdown & Worked Example**
- **Key Points & Quick Recap**
- **Interactive Multiple-Choice Quiz**

---

## 💡 Core Principles
1. **Clarity First:** Short sentences, defined jargon, and one idea introduced at a time.
2. **Learning, Not Answer Dumping:** Emphasizes analogies, worked examples, and active recall via quizzes.
3. **User Control:** Learners choose between *Beginner*, *Intermediate*, and *Advanced* depth.
4. **Honesty:** Clearly labels AI-generated content and encourages verifying critical facts against course materials.
5. **Privacy & Security:** No unnecessary personal data collected; API keys remain strictly server-side.

---

## ✨ Features (MVP vs. Roadmap)

### Phase 1: MVP (Core Learning Flow)
- [x] **Topic Input & Subject Tagging:** Clean input with quick-start example topic chips.
- [x] **Difficulty Selector:** Tailors explanations to *Beginner*, *Intermediate*, or *Advanced* levels.
- [x] **Structured Explanation Cards:** Consistent layout for definitions, analogies, steps, examples, and recaps.
- [x] **Interactive Quick Quiz:** 3–5 multiple-choice questions with instant feedback and answer explanations.
- [x] **Action Controls:** One-click copy, *"Explain more simply"*, and *"Give another example"* triggers.
- [x] **Responsive & Accessible UI:** Mobile-first layout with clear loading states and retryable error messages.

### Phase 2 & Future Enhancements
- [ ] **User Accounts & Saved History:** Optional authentication via Supabase to save, revisit, and delete explanations.
- [ ] **Export & Study Tools:** PDF export, flashcards, and spaced repetition.
- [ ] **Multimedia & Accessibility:** Voice read-aloud, multi-language support, and diagram generation.
- [ ] **Document Explanations:** Upload study notes to generate structured guides.

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) + TypeScript | Unified frontend UI and secure backend API routes with static type safety. |
| **Styling** | Tailwind CSS + shadcn/ui *(optional)* | Calm, responsive, study-focused interface with accessible components. |
| **AI Provider** | Google Gemini API or OpenAI API | Generates structured educational content and quizzes. |
| **Validation** | Zod | Enforces strict input validation and guarantees AI JSON schema compliance. |
| **Database & Auth** | Supabase (PostgreSQL + Auth) *(Phase 2)* | Managed user authentication and Row-Level Security (RLS) for saved history. |
| **Hosting** | Vercel | Seamless Next.js deployment and secure environment variable management. |

---

## 🏗 System Architecture

To protect API keys and prevent prompt injection, the browser never communicates directly with the AI provider.

```text
[ Learner's Browser ]
        │
        ▼  HTTPS POST /api/explain { topic, level, subject? }
[ Next.js Server Route ]
        ├── 1. Validate payload (Zod: non-empty, max 200 chars, valid enum)
        ├── 2. Construct trusted system prompt on server
        ├── 3. Call AI Provider (using server-only API key)
        ├── 4. Parse & validate AI JSON response (Zod)
        └── 5. (Optional) Save/Retrieve via Supabase (with RLS)
        │
        ▼  Structured JSON Response
[ React UI Components ] ──► Renders escaped text cards & interactive quiz
```

---

## 📁 Project Structure

```text
ai-concept-explainer/
├── app/
│   ├── api/
│   │   └── explain/
│   │       └── route.ts        # Secure server endpoint for AI generation
│   ├── globals.css             # Tailwind CSS directives & theme styles
│   ├── layout.tsx              # Root layout, fonts, and metadata
│   └── page.tsx                # Main explainer interface
├── components/
│   ├── DifficultySelect.tsx    # Beginner / Intermediate / Advanced selector
│   ├── ExplanationView.tsx     # Structured cards for explanation sections
│   ├── LoadingState.tsx        # Accessible loading spinner & status text
│   ├── QuizCard.tsx            # Interactive MCQ component with feedback
│   └── TopicForm.tsx           # Topic input, subject selector, and example chips
├── lib/
│   ├── ai-provider.ts          # Isolated LLM SDK initialization & API call
│   ├── prompts.ts              # System & user prompt templates by difficulty
│   ├── schemas.ts              # Zod validation schemas for requests & AI output
│   └── supabase.ts             # Supabase client setup (Phase 2)
├── types/
│   └── explanation.ts          # TypeScript interfaces for explanations & quizzes
├── .env.local.example          # Template for environment variables
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### `POST /api/explain`
Generates a structured explanation and quiz for a given topic.

**Request Body:**
```json
{
  "topic": "Binary Search",
  "level": "beginner",
  "subject": "Computer Science"
}
```

**Success Response (`200 OK`):**
```json
{
  "explanation": {
    "title": "Binary Search",
    "simpleDefinition": "A fast way to find an item in a sorted list by repeatedly cutting the search area in half.",
    "whyItMatters": "It drastically reduces the number of comparisons needed compared to checking every item one by one.",
    "analogy": "Like opening a physical dictionary near the middle to find a word, deciding whether to look in the left or right half, and repeating.",
    "steps": [
      "Check the middle item of the sorted list.",
      "If it matches your target, you are done.",
      "If the target is smaller, ignore the right half; if larger, ignore the left half.",
      "Repeat until the item is found or no items remain."
    ],
    "example": "Find 18 in [2, 5, 9, 18, 21]. Middle is 9. Since 18 > 9, search [18, 21]. Middle is 18. Match found!",
    "keyPoints": [
      "The list must be sorted beforehand.",
      "Each step eliminates half of the remaining possibilities."
    ],
    "recap": "Binary search finds items quickly in sorted data by halving the search range at every step.",
    "quiz": [
      {
        "question": "What must be true about a list before using Binary Search?",
        "options": ["It must be sorted", "It must contain only numbers", "It must have an even length"],
        "answer": "It must be sorted",
        "why": "Without a sorted order, comparing the middle item cannot tell you which half contains the target."
      }
    ]
  }
}
```

### Phase 2 Endpoints (Optional Saved History)
* `GET /api/saved` — Fetch authenticated user's saved explanations.
* `POST /api/saved` — Save a generated explanation to the user's account.
* `DELETE /api/saved/:id` — Delete a specific saved record owned by the user.

---

## 🗄 Database Schema (Phase 2)

If implementing user accounts and saved history with **Supabase**, configure the following PostgreSQL tables and enable **Row-Level Security (RLS)** so users can only access rows matching `auth.uid() = user_id`:

* **`explanations`**
  * `id` (`UUID`, Primary Key)
  * `user_id` (`UUID`, Foreign Key referencing `auth.users`)
  * `topic` (`TEXT`, Not Null)
  * `level` (`TEXT`, Not Null)
  * `content` (`JSONB`, Not Null)
  * `created_at` (`TIMESTAMPTZ`, Default `now()`)
* **`feedback` *(Optional)***
  * `id` (`UUID`, Primary Key)
  * `user_id` (`UUID`, Nullable)
  * `explanation_id` (`UUID`, Nullable)
  * `rating` (`TEXT` — `'helpful'` or `'not_helpful'`)
  * `comment` (`TEXT`)
  * `created_at` (`TIMESTAMPTZ`, Default `now()`)

---

## 🚀 Getting Started

### Prerequisites
* Node.js 18.17 or later
* npm, yarn, or pnpm
* An API key from **Google AI Studio (Gemini)** or **OpenAI**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/ai-concept-explainer.git
   cd ai-concept-explainer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # Ensure Zod and your chosen AI SDK are installed, e.g.:
   npm install zod @google/genai
   ```

3. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and add your API keys:
   ```bash
   cp .env.local.example .env.local
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Environment Variables

Create a `.env.local` file in the root directory. **Never commit this file to version control.**

```env
# Required: Server-side AI Provider Configuration
AI_PROVIDER_API_KEY=your_server_only_api_key_here
AI_MODEL=gemini-2.5-flash

# Optional (Phase 2): Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## ☁️ Deployment Guide (Vercel)

1. Push your code to a GitHub repository.
2. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your `ai-concept-explainer` repository (Vercel will automatically detect Next.js).
4. Expand **Environment Variables** and add `AI_PROVIDER_API_KEY` and `AI_MODEL` (plus Supabase keys if Phase 2 is enabled).
5. Click **Deploy** and test the live production URL on both desktop and mobile viewports.

---

## 🛡 Security & AI Limitations

### Security Practices
* **Server-Only Secrets:** API keys are never prefixed with `NEXT_PUBLIC_` and never sent to the client.
* **Input Sanitization & Limits:** Topics are capped (e.g., 200 characters) and treated strictly as data inside the prompt to mitigate prompt injection.
* **XSS Protection:** All AI-generated text is rendered as escaped React strings—never via `dangerouslySetInnerHTML`.

### Known AI Limitations
* AI models can occasionally oversimplify complex topics, generate ambiguous quiz distractors, or produce factual inaccuracies.
* This tool is designed as a **learning aid**, not a replacement for verified textbooks, instructors, or academic references. Always verify critical academic, medical, or technical details against authoritative course materials.