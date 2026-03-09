# 🏗️ ChiefAI Architecture

> Technical architecture documentation for developers and contributors

## 📐 System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ChiefAI Platform                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         Frontend (React + Vite)                      │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────────────┐ │   │
│  │  │   Pages   │  │Components │  │   Hooks   │  │  State (TanStack) │ │   │
│  │  └───────────┘  └───────────┘  └───────────┘  └───────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Supabase (Backend-as-a-Service)                 │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │    Auth     │  │  Database   │  │   Storage   │  │  Realtime  │  │   │
│  │  │  (JWT/RLS)  │  │ (PostgreSQL)│  │   (Files)   │  │ (WebSocket)│  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  │                                                                      │   │
│  │  ┌───────────────────────────────────────────────────────────────┐  │   │
│  │  │                    Edge Functions (Deno)                       │  │   │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │   │
│  │  │  │ chief-ai │ │ tts-api  │ │ webhooks │ │ scheduled-tasks  │  │  │   │
│  │  │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │  │   │
│  │  └───────────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      External Services                               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────────┐  │   │
│  │  │  AI Models  │  │  ElevenLabs │  │       Email (SMTP)          │  │   │
│  │  │ (GPT/Gemini)│  │    (TTS)    │  │                             │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Component Architecture

### Frontend Layer

```
src/
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── AppLayout.tsx          # Main app shell
│   ├── AppSidebar.tsx         # Navigation sidebar
│   ├── AuthGuard.tsx          # Route protection
│   ├── DailyBriefing.tsx      # AI briefing widget
│   ├── FloatingChat.tsx       # AI chat interface
│   └── ThemeProvider.tsx      # Dark/light theme
│
├── hooks/
│   ├── useAuth.tsx            # Authentication state
│   ├── useTasks.ts            # Task CRUD operations
│   ├── useGoals.ts            # Goal management
│   ├── useHabits.ts           # Habit tracking
│   ├── useFocusSessions.ts    # Focus timer
│   └── useChiefAI.ts          # AI interactions
│
├── pages/
│   ├── Dashboard.tsx          # Main dashboard
│   ├── Goals.tsx              # Goal management
│   ├── HabitsPage.tsx         # Habit tracker
│   ├── FocusMode.tsx          # Focus sessions
│   ├── Analytics.tsx          # Data visualization
│   └── ...
│
└── integrations/
    └── supabase/
        ├── client.ts          # Supabase client
        └── types.ts           # Generated types
```

### Data Flow

```
┌────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   User Action  │────▶│  React Component │────▶│  Custom Hook    │
└────────────────┘     └──────────────────┘     └─────────────────┘
                                                         │
                                                         ▼
┌────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   UI Update    │◀────│  TanStack Query  │◀────│ Supabase Client │
└────────────────┘     └──────────────────┘     └─────────────────┘
                              │                          │
                              ▼                          ▼
                       ┌──────────────────┐     ┌─────────────────┐
                       │   Query Cache    │     │    Database     │
                       └──────────────────┘     └─────────────────┘
```

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    profiles     │       │      tasks      │       │      goals      │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │◀──┐   │ id (PK)         │   ┌──▶│ id (PK)         │
│ email           │   │   │ user_id (FK)    │───┘   │ user_id (FK)    │
│ display_name    │   │   │ goal_id (FK)    │───────│ team_id (FK)    │
│ onboarding_done │   │   │ title           │       │ title           │
│ focus_hours     │   │   │ status          │       │ category        │
│ created_at      │   │   │ priority        │       │ progress        │
│ updated_at      │   │   │ scheduled_date  │       │ target_date     │
└─────────────────┘   │   │ estimated_mins  │       │ created_at      │
         │            │   │ completed_at    │       └─────────────────┘
         │            │   └─────────────────┘                │
         │            │            │                         │
         │            │            ▼                         ▼
         │            │   ┌─────────────────┐       ┌─────────────────┐
         │            │   │ focus_sessions  │       │      teams      │
         │            │   ├─────────────────┤       ├─────────────────┤
         │            │   │ id (PK)         │       │ id (PK)         │
         │            └───│ user_id (FK)    │       │ owner_id (FK)   │
         │                │ task_id (FK)    │       │ name            │
         │                │ duration_mins   │       │ invite_code     │
         │                │ started_at      │       │ created_at      │
         │                │ ended_at        │       └─────────────────┘
         │                └─────────────────┘                │
         │                                                   │
         │            ┌─────────────────┐           ┌─────────────────┐
         │            │     habits      │           │  team_members   │
         │            ├─────────────────┤           ├─────────────────┤
         └───────────▶│ id (PK)         │           │ id (PK)         │
                      │ user_id (FK)    │           │ team_id (FK)    │
                      │ title           │           │ user_id (FK)    │
                      │ frequency       │           │ role            │
                      │ target_per_week │           │ joined_at       │
                      │ color           │           └─────────────────┘
                      │ icon            │
                      └─────────────────┘
                               │
                               ▼
                      ┌─────────────────┐
                      │habit_completions│
                      ├─────────────────┤
                      │ id (PK)         │
                      │ habit_id (FK)   │
                      │ user_id (FK)    │
                      │ completed_date  │
                      └─────────────────┘
```

### Additional Tables

| Table | Purpose |
|-------|---------|
| `life_scores` | Track health, career, relationships, finance, growth scores |
| `decision_logs` | AI decision analysis history with outcomes |
| `voice_notes` | Speech-to-text transcriptions |
| `chat_messages` | AI conversation history |
| `api_keys` | Hashed API keys for public API access |
| `referral_codes` | User referral system |
| `user_preferences` | Onboarding and customization settings |

---

## 🔐 Security Architecture

### Row Level Security (RLS)

```sql
-- Example: Users can only access their own tasks
CREATE POLICY "Users can CRUD their own tasks"
ON tasks
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Example: Team members can view team goals
CREATE POLICY "Team members can view team goals"
ON goals
FOR SELECT
USING (
  team_id IS NULL AND auth.uid() = user_id
  OR
  team_id IN (
    SELECT team_id FROM team_members 
    WHERE user_id = auth.uid()
  )
);
```

### Authentication Flow

```
┌──────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────┐
│  Client  │────▶│ Supabase Auth│────▶│ Email/OAuth │────▶│   JWT    │
└──────────┘     └──────────────┘     └─────────────┘     └──────────┘
      │                                                         │
      │              ┌──────────────────────────────────────────┘
      │              │
      ▼              ▼
┌──────────────────────────────┐
│     Protected API Calls      │
│  (JWT automatically added)   │
└──────────────────────────────┘
              │
              ▼
┌──────────────────────────────┐
│   RLS Policy Enforcement     │
│   (Database-level security)  │
└──────────────────────────────┘
```

---

## ⚡ Edge Functions

### Function Overview

| Function | Trigger | Purpose |
|----------|---------|---------|
| `chief-ai` | HTTP POST | AI chat and analysis |
| `elevenlabs-tts` | HTTP POST | Text-to-speech conversion |
| `email-reminders` | Scheduled | Send daily/weekly reminders |
| `weekly-report` | Scheduled | Generate weekly summary |
| `public-api` | HTTP GET | External API access |

### Edge Function Flow

```
┌────────────┐     ┌─────────────────┐     ┌──────────────────┐
│   Client   │────▶│  Edge Function  │────▶│  AI Gateway      │
└────────────┘     └─────────────────┘     └──────────────────┘
                          │                         │
                          │                         ▼
                          │                ┌──────────────────┐
                          │                │  GPT/Gemini API  │
                          │                └──────────────────┘
                          │                         │
                          ▼                         ▼
                   ┌─────────────────┐     ┌──────────────────┐
                   │    Database     │◀────│  AI Response     │
                   └─────────────────┘     └──────────────────┘
```

---

## 📱 PWA Architecture

### Service Worker Strategy

```
┌─────────────────────────────────────────────────────────┐
│                    Service Worker                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────┐  ┌────────────────────────────┐   │
│  │   Cache First    │  │    Network First           │   │
│  │   (Static Assets)│  │    (API Requests)          │   │
│  │   - JS/CSS       │  │    - /api/*                │   │
│  │   - Images       │  │    - Supabase queries      │   │
│  │   - Fonts        │  │                            │   │
│  └──────────────────┘  └────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Offline Fallback                     │   │
│  │              (Show cached data)                   │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Install Flow

```
┌──────────────┐     ┌──────────────────┐     ┌────────────────┐
│ First Visit  │────▶│ Service Worker   │────▶│ Cache Assets   │
└──────────────┘     │ Registration     │     └────────────────┘
                     └──────────────────┘
                              │
                              ▼
┌──────────────┐     ┌──────────────────┐     ┌────────────────┐
│ Install      │◀────│ beforeinstall    │◀────│ PWA Criteria   │
│ Prompt       │     │ prompt event     │     │ Met            │
└──────────────┘     └──────────────────┘     └────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│                    Installed PWA                          │
│  • Home screen icon                                       │
│  • Standalone window                                      │
│  • Offline capable                                        │
└──────────────────────────────────────────────────────────┘
```

---

## 🔄 State Management

### Query Caching Strategy

```typescript
// TanStack Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,      // 2 minutes
      gcTime: 10 * 60 * 1000,        // 10 minutes
      refetchOnWindowFocus: true,
      retry: 3,
    },
  },
});
```

### Real-time Subscriptions

```typescript
// Supabase Realtime for live updates
supabase
  .channel('tasks')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'tasks' },
    (payload) => queryClient.invalidateQueries(['tasks'])
  )
  .subscribe();
```

---

## 🚀 Deployment Pipeline

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Push to   │────▶│   GitHub     │────▶│   Build &    │────▶│   Deploy     │
│    GitHub    │     │   Actions    │     │   Test       │     │   (Lovable)  │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ├── Lint (ESLint)
                            ├── Type Check (TypeScript)
                            ├── Unit Tests (Vitest)
                            └── Build (Vite)
```

---

## 📊 Performance Optimization

### Bundle Strategy

| Technique | Implementation |
|-----------|----------------|
| Code Splitting | React.lazy() for route-level splitting |
| Tree Shaking | ES modules with Vite's Rollup |
| Asset Optimization | Image compression, lazy loading |
| Query Caching | TanStack Query with stale-while-revalidate |

### Loading Strategy

```
Initial Load: ~150KB (gzipped)
├── React Core: ~40KB
├── Router: ~10KB
├── UI Components: ~50KB
├── TanStack Query: ~15KB
└── Application Code: ~35KB

Lazy Loaded (per route): ~20-50KB each
├── Analytics (charts): ~80KB
├── Focus Mode (timer): ~15KB
└── Settings: ~10KB
```

---

## 🛠️ Development Workflow

### Local Development

```bash
# 1. Clone and install
git clone https://github.com/yourusername/chiefai.git
cd chiefai && npm install

# 2. Set environment variables
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Run tests
npm run test

# 5. Build for production
npm run build
```

### Branch Strategy

```
main (production)
  │
  ├── develop (staging)
  │     │
  │     ├── feature/task-recurring
  │     ├── feature/ai-improvements
  │     └── fix/mobile-nav
  │
  └── hotfix/critical-bug
```

---

## 📚 Additional Resources

- [README.md](README.md) — Project overview
- [CONTRIBUTING.md](CONTRIBUTING.md) — Contribution guidelines
- [SECURITY.md](SECURITY.md) — Security policies
- [API.md](docs/API.md) — API documentation
- [DEPLOYMENT.md](docs/DEPLOYMENT.md) — Deployment guide

---

<p align="center">
  <strong>Built with ❤️ using Lovable</strong>
</p>
