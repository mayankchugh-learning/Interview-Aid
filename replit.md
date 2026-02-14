# PrepMaster - Interview Preparation App

## Overview

PrepMaster is a full-stack interview preparation web application that helps users practice for interviews. It features a question bank with categorized interview questions, a practice mode with AI-powered feedback, interview tips, and a dashboard showing progress. The app uses a React frontend with an Express backend, PostgreSQL database, and OpenAI integration for AI-assisted interview coaching.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router) with routes: `/` (Dashboard), `/questions` (Question Bank), `/practice` (Practice Mode), `/tips` (Interview Tips)
- **State Management**: TanStack React Query for server state (fetching, caching, mutations)
- **UI Components**: shadcn/ui component library (new-york style) built on Radix UI primitives, styled with Tailwind CSS
- **Animations**: Framer Motion for page transitions and micro-interactions; canvas-confetti for celebration effects
- **Styling**: Tailwind CSS with CSS variables for theming (Deep Royal Blue theme with light/dark modes). Fonts: Inter (body) and Outfit (headings) via Google Fonts
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework**: Express.js running on Node.js with TypeScript (compiled via tsx in dev, esbuild for production)
- **API Pattern**: RESTful JSON API under `/api/` prefix. Routes are defined declaratively in `shared/routes.ts` and implemented in `server/routes.ts`
- **Server Entry**: `server/index.ts` creates an HTTP server, registers routes, and serves either Vite dev server (development) or static files (production)
- **Build System**: Custom build script (`script/build.ts`) that runs Vite for the client and esbuild for the server, outputting to `dist/`

### Data Layer
- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema Location**: `shared/schema.ts` — shared between frontend and backend
- **Tables**:
  - `questions` — Interview questions with category, strategy tip, sample answer, and favorite flag
  - `tips` — Interview tips with title, content, and category
  - `user_answers` — User practice answers linked to questions with timestamps
  - `conversations` and `messages` — Chat/conversation storage for AI interactions (defined in `shared/models/chat.ts`)
- **Migrations**: Managed via `drizzle-kit push` (schema push approach, no migration files needed for dev)
- **Storage Pattern**: `server/storage.ts` defines an `IStorage` interface with a `DatabaseStorage` implementation, providing a clean abstraction over database operations

### API Endpoints
- `GET /api/questions` — List all questions
- `GET /api/questions/:id` — Get single question
- `PATCH /api/questions/:id/favorite` — Toggle favorite status
- `GET /api/tips` — List all tips
- `POST /api/practice` — Submit a practice answer
- AI-related endpoints for generating feedback on practice answers (uses OpenAI)
- Replit integration endpoints for conversations, voice chat, and image generation

### Replit AI Integrations
The project includes pre-built integration modules under `server/replit_integrations/` and `client/replit_integrations/`:
- **Chat**: Conversation management with OpenAI streaming (text chat)
- **Audio/Voice**: Voice recording, speech-to-text, text-to-speech, and voice streaming via AudioWorklet
- **Image**: Image generation using OpenAI's gpt-image-1 model
- **Batch**: Batch processing utility with rate limiting and retries for LLM calls

## External Dependencies

### Required Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (must be provisioned)
- `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI API key for AI features
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI base URL (Replit AI proxy)

### Key NPM Dependencies
- **Frontend**: React, Wouter, TanStack React Query, Framer Motion, shadcn/ui (Radix UI + Tailwind), canvas-confetti, Zod
- **Backend**: Express, Drizzle ORM, pg (node-postgres), OpenAI SDK, connect-pg-simple, express-session
- **Shared**: Zod for validation, drizzle-zod for schema-to-validation bridging
- **Dev**: Vite, TypeScript, tsx, esbuild, Tailwind CSS, PostCSS

### Database
- PostgreSQL is the sole database, accessed via node-postgres Pool and Drizzle ORM
- Session storage uses connect-pg-simple for Express sessions

### Third-Party APIs
- OpenAI API (via Replit AI Integrations proxy) for: chat completions, speech-to-text, text-to-speech, and image generation