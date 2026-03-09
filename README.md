# ChiefAI 🎯

> Your AI-Powered Chief of Staff — Strategic productivity for ambitious professionals

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code%20of-conduct-ff69b4.svg)](CODE_OF_CONDUCT.md)

<p align="center">
  <img src="src/assets/dashboard-preview.jpg" alt="ChiefAI Dashboard" width="800"/>
</p>

## ✨ Features

### 🤖 AI Chief of Staff
- **Strategic Advisor** — Executive-level productivity coaching powered by AI
- **Daily Briefings** — AI-generated summaries of your priorities and progress
- **Decision Simulator** — Analyze decisions with pros/cons and long-term impact
- **Smart Scheduling** — Optimize your day based on energy patterns

### 📊 Productivity Suite
- **Goal Management** — Set quarterly/yearly goals with progress tracking
- **Task System** — Priority-based task management with scheduling
- **Habit Tracker** — Build streaks and track daily/weekly habits
- **Focus Sessions** — Pomodoro-style timer linked to your tasks

### 📈 Analytics & Insights
- **Life Score** — Track health, career, relationships, finance, growth
- **Energy Patterns** — Understand your peak productivity hours
- **Weekly Reports** — Automated insights delivered to your inbox
- **Progress Visualization** — Charts and graphs for all your data

### 🚀 Platform Features
- **Progressive Web App** — Install on any device, works offline
- **Dark/Light Theme** — Full theme support
- **Teams** — Collaborate with shared goals
- **Public API** — Integrate with your tools
- **Voice Notes** — Capture ideas hands-free

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 18, TypeScript, Vite |
| **Styling** | Tailwind CSS, shadcn/ui, Framer Motion |
| **Backend** | Supabase (PostgreSQL, Auth, Edge Functions) |
| **AI** | Lovable AI Gateway (Gemini, GPT models) |
| **State** | TanStack Query, React Context |
| **PWA** | vite-plugin-pwa, Workbox |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm, yarn, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/chiefai.git
cd chiefai

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

---

## 📁 Project Structure

```
chiefai/
├── src/
│   ├── components/          # React components
│   │   ├── ui/              # shadcn/ui components
│   │   └── ...              # Feature components
│   ├── hooks/               # Custom React hooks
│   ├── pages/               # Route pages
│   ├── integrations/        # External services
│   ├── lib/                 # Utilities
│   └── assets/              # Static assets
├── supabase/
│   └── functions/           # Edge functions
├── public/                  # Public assets
└── docs/                    # Documentation
```

---

## 🔌 API Reference

### Authentication

All API requests require a Bearer token:

```bash
curl -H "Authorization: Bearer chief_YOUR_API_KEY" \
  https://your-project.supabase.co/functions/v1/public-api/tasks
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List all tasks |
| GET | `/goals` | List all goals |
| GET | `/habits` | List all habits |
| GET | `/focus-sessions` | List focus sessions |
| GET | `/profile` | Get user profile |

### Example Response

```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Complete project proposal",
      "status": "pending",
      "priority": "high",
      "scheduled_date": "2024-03-15"
    }
  ]
}
```

---

## 🗄️ Database Schema

### Core Tables

| Table | Description |
|-------|-------------|
| `profiles` | User profiles and settings |
| `tasks` | User tasks with scheduling |
| `goals` | Goals with progress tracking |
| `habits` | Habit definitions |
| `habit_completions` | Daily habit completions |
| `focus_sessions` | Focus timer sessions |
| `life_scores` | Life area scores over time |
| `decision_logs` | Decision history with AI analysis |

### Security

All tables implement Row Level Security (RLS):
- Users can only access their own data
- API keys are SHA-256 hashed
- Service role bypasses RLS for system operations

---

## 📱 Progressive Web App

ChiefAI is a full PWA with:

- ✅ Offline support
- ✅ Install prompts (iOS, Android, Desktop)
- ✅ Push notifications (coming soon)
- ✅ Background sync (coming soon)

### Install on Mobile

1. Open ChiefAI in your mobile browser
2. Tap "Add to Home Screen" or use the install prompt
3. Launch from your home screen like a native app

---

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run linting
npm run lint
```

---

## 🚢 Deployment

### Lovable (Recommended)

1. Push to GitHub
2. Open your Lovable project
3. Click **Share → Publish**

### Self-Hosting

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

Deploy the `dist/` folder to any static hosting:
- Vercel
- Netlify
- Cloudflare Pages
- AWS S3 + CloudFront

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🔒 Security

For security concerns, please review our [Security Policy](SECURITY.md) and report vulnerabilities responsibly.

---

## 📞 Support

- 📖 [Documentation](https://docs.chiefai.app)
- 💬 [GitHub Discussions](https://github.com/yourusername/chiefai/discussions)
- 🐛 [Issue Tracker](https://github.com/yourusername/chiefai/issues)
- 📧 [Email Support](mailto:support@chiefai.app)

---

## 🙏 Acknowledgments

- [Lovable](https://lovable.dev) — AI-powered development platform
- [shadcn/ui](https://ui.shadcn.com) — Beautiful component library
- [Supabase](https://supabase.com) — Open source Firebase alternative
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS framework

---

<p align="center">
  Made with ❤️ by the ChiefAI Team
</p>
