# 📡 ChiefAI API Documentation

> Complete API reference for integrating with ChiefAI

## Overview

ChiefAI provides a REST API for accessing your productivity data programmatically. Use it to build integrations, automate workflows, or sync with other tools.

**Base URL:**
```
https://your-project.supabase.co/functions/v1/public-api
```

---

## 🔐 Authentication

All API requests require a Bearer token using your API key.

### Getting Your API Key

1. Log into ChiefAI
2. Go to **Settings → Developer**
3. Click **Generate API Key**
4. Copy and store securely (shown only once)

### Using Your API Key

```bash
curl -X GET \
  "https://your-project.supabase.co/functions/v1/public-api/tasks" \
  -H "Authorization: Bearer chief_YOUR_API_KEY"
```

### Key Format

API keys are prefixed with `chief_` followed by 32 random characters:
```
chief_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

---

## 📋 Endpoints

### Tasks

#### List All Tasks

```http
GET /tasks
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status: `pending`, `completed` |
| `priority` | string | Filter by priority: `low`, `medium`, `high` |
| `scheduled_date` | string | Filter by date (YYYY-MM-DD) |
| `limit` | number | Max results (default: 100, max: 1000) |
| `offset` | number | Pagination offset |

**Response:**
```json
{
  "tasks": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Complete project proposal",
      "description": "Write the Q2 proposal for the marketing team",
      "status": "pending",
      "priority": "high",
      "scheduled_date": "2024-03-15",
      "scheduled_time": "09:00",
      "estimated_minutes": 60,
      "goal_id": null,
      "completed_at": null,
      "created_at": "2024-03-10T08:00:00Z",
      "updated_at": "2024-03-10T08:00:00Z"
    }
  ],
  "total": 42,
  "limit": 100,
  "offset": 0
}
```

---

### Goals

#### List All Goals

```http
GET /goals
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `priority` | string | Filter by priority |
| `limit` | number | Max results |
| `offset` | number | Pagination offset |

**Response:**
```json
{
  "goals": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Launch product by Q2",
      "description": "Complete MVP and launch to beta users",
      "category": "career",
      "priority": "high",
      "progress": 65,
      "target_date": "2024-06-30",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-03-10T15:30:00Z"
    }
  ],
  "total": 8,
  "limit": 100,
  "offset": 0
}
```

---

### Habits

#### List All Habits

```http
GET /habits
```

**Response:**
```json
{
  "habits": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "title": "Morning meditation",
      "description": "10 minutes of mindfulness",
      "frequency": "daily",
      "target_per_week": 7,
      "color": "#4CAF50",
      "icon": "🧘",
      "streak": 14,
      "completions_this_week": 5,
      "created_at": "2024-02-01T08:00:00Z"
    }
  ],
  "total": 5
}
```

#### Get Habit Completions

```http
GET /habits/:id/completions
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | Start of range (YYYY-MM-DD) |
| `end_date` | string | End of range (YYYY-MM-DD) |

---

### Focus Sessions

#### List Focus Sessions

```http
GET /focus-sessions
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | Filter from date |
| `end_date` | string | Filter to date |
| `task_id` | string | Filter by task |

**Response:**
```json
{
  "focus_sessions": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "duration_minutes": 25,
      "started_at": "2024-03-10T09:00:00Z",
      "ended_at": "2024-03-10T09:25:00Z",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "task_title": "Complete project proposal"
    }
  ],
  "total_minutes": 150,
  "total_sessions": 6
}
```

---

### Profile

#### Get User Profile

```http
GET /profile
```

**Response:**
```json
{
  "profile": {
    "id": "550e8400-e29b-41d4-a716-446655440004",
    "email": "user@example.com",
    "display_name": "John Doe",
    "focus_hours_per_day": 4,
    "onboarding_completed": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

---

### Life Scores

#### Get Life Scores History

```http
GET /life-scores
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | Number of records |

**Response:**
```json
{
  "life_scores": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440005",
      "health": 7,
      "career": 8,
      "relationships": 6,
      "finance": 7,
      "growth": 8,
      "overall": 7.2,
      "recorded_at": "2024-03-10T00:00:00Z"
    }
  ]
}
```

---

## 🔄 Webhooks (Coming Soon)

Subscribe to events and receive real-time notifications:

| Event | Description |
|-------|-------------|
| `task.created` | New task created |
| `task.completed` | Task marked complete |
| `goal.progress` | Goal progress updated |
| `habit.completed` | Daily habit completed |
| `focus.ended` | Focus session ended |

---

## ⚠️ Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired API key",
    "status": 401
  }
}
```

### Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or missing API key |
| `FORBIDDEN` | 403 | API key revoked |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## 📊 Rate Limits

| Plan | Requests/Hour | Requests/Day |
|------|---------------|--------------|
| Free | 100 | 1,000 |
| Pro | 1,000 | 10,000 |
| Team | 5,000 | 50,000 |

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1710072000
```

---

## 💡 Examples

### Python

```python
import requests

API_KEY = "chief_your_api_key"
BASE_URL = "https://your-project.supabase.co/functions/v1/public-api"

headers = {"Authorization": f"Bearer {API_KEY}"}

# Get all tasks
response = requests.get(f"{BASE_URL}/tasks", headers=headers)
tasks = response.json()["tasks"]

for task in tasks:
    print(f"- {task['title']} ({task['status']})")
```

### JavaScript

```javascript
const API_KEY = 'chief_your_api_key';
const BASE_URL = 'https://your-project.supabase.co/functions/v1/public-api';

const response = await fetch(`${BASE_URL}/tasks`, {
  headers: {
    'Authorization': `Bearer ${API_KEY}`
  }
});

const { tasks } = await response.json();
tasks.forEach(task => {
  console.log(`- ${task.title} (${task.status})`);
});
```

### cURL

```bash
# List all pending tasks
curl -X GET \
  "https://your-project.supabase.co/functions/v1/public-api/tasks?status=pending" \
  -H "Authorization: Bearer chief_your_api_key"
```

---

## 🔗 SDKs & Libraries

| Language | Status | Link |
|----------|--------|------|
| JavaScript/TypeScript | 🚧 Coming Soon | - |
| Python | 🚧 Coming Soon | - |
| Go | 📋 Planned | - |

---

## 📞 Support

- **Documentation**: [docs.chiefai.app](https://docs.chiefai.app)
- **GitHub Issues**: [github.com/yourusername/chiefai/issues](https://github.com/yourusername/chiefai/issues)
- **Email**: [api-support@chiefai.app](mailto:api-support@chiefai.app)
