# Contributing to ChiefAI

First off, thank you for considering contributing to ChiefAI! 🎉

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)
- [Community](#community)

## 📜 Code of Conduct

This project adheres to our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or bun
- Git
- A code editor (VS Code recommended)

### Development Setup

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/chiefai.git
   cd chiefai
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Fill in your Supabase credentials
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:5173
   ```

## 🤝 How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title** - Descriptive summary of the issue
- **Steps to reproduce** - Detailed steps to reproduce the behavior
- **Expected behavior** - What you expected to happen
- **Actual behavior** - What actually happened
- **Screenshots** - If applicable
- **Environment** - Browser, OS, device type

### Suggesting Features

Feature requests are welcome! Please provide:

- **Use case** - Why is this feature needed?
- **Proposed solution** - How should it work?
- **Alternatives considered** - Other approaches you've thought of
- **Additional context** - Mockups, examples, etc.

### Code Contributions

1. **Find an issue** - Look for `good first issue` or `help wanted` labels
2. **Comment** - Let us know you're working on it
3. **Branch** - Create a feature branch from `main`
4. **Code** - Make your changes
5. **Test** - Ensure all tests pass
6. **PR** - Submit a pull request

## 📝 Pull Request Process

### Before Submitting

- [ ] Code follows the style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated if needed
- [ ] No console errors or warnings
- [ ] Tests pass locally

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Screenshots
If applicable

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests pass
```

### Review Process

1. Automated checks run (linting, tests)
2. Maintainer reviews code
3. Feedback addressed (if any)
4. Approval and merge

## 🎨 Style Guidelines

### TypeScript/React

```typescript
// ✅ Good - Named exports, descriptive names
export const TaskCard = ({ task, onComplete }: TaskCardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleComplete = async () => {
    setIsLoading(true);
    await onComplete(task.id);
    setIsLoading(false);
  };
  
  return (
    <Card className="p-4">
      <h3 className="text-lg font-semibold">{task.title}</h3>
      <Button onClick={handleComplete} disabled={isLoading}>
        {isLoading ? "Completing..." : "Complete"}
      </Button>
    </Card>
  );
};

// ❌ Bad - Unclear names, inline styles
export default function x({ t, fn }) {
  return <div style={{padding: 16}}>{t.t}</div>;
}
```

### CSS/Tailwind

```tsx
// ✅ Good - Semantic tokens
<div className="bg-background text-foreground border-border">

// ❌ Bad - Hardcoded colors
<div className="bg-white text-black border-gray-200">
```

### File Organization

```
src/
├── components/
│   ├── ui/           # Reusable UI components
│   └── features/     # Feature-specific components
├── hooks/            # Custom React hooks
├── pages/            # Route pages
├── lib/              # Utilities
└── integrations/     # External service integrations
```

### Commit Messages

```bash
# Format: type(scope): description

feat(dashboard): add skeleton loading states
fix(auth): resolve token refresh issue
docs(readme): update installation steps
style(ui): improve mobile responsiveness
refactor(hooks): simplify useAuth logic
test(tasks): add unit tests for task creation
```

## 🌟 Community

- **Discussions** - Use GitHub Discussions for questions
- **Issues** - Bug reports and feature requests
- **Pull Requests** - Code contributions

### Getting Help

- Check existing documentation
- Search closed issues
- Ask in Discussions
- Tag maintainers if urgent

---

Thank you for contributing! 🚀
