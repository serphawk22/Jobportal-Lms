# Job LMS — Production Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Next.js 16 App                     │
│   ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│   │  Public   │  │ Dashboard│  │  Learning UI      │  │
│   │  Pages    │  │  Pages   │  │  (Video, Quiz)   │  │
│   └────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
│        │              │                 │            │
│   ┌────▼──────────────▼─────────────────▼─────────┐  │
│   │            React Server Components             │  │
│   │              + Client Components               │  │
│   └─────────────────────┬─────────────────────────┘  │
│                         │                             │
│   ┌─────────────────────▼─────────────────────────┐  │
│   │           NextAuth v5 (Session)                │  │
│   │    /api/auth/* (Next.js Route Handlers)        │  │
│   └─────────────────────┬─────────────────────────┘  │
└─────────────────────────┼───────────────────────────┘
                          │ HTTP / WebSocket
┌─────────────────────────┼───────────────────────────┐
│  Nginx / Load Balancer  │                           │
└─────────────────────────┼───────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────┐
│              NestJS 10 Backend                       │
│  ┌──────────┐ ┌──────────┐ ┌─────────────────────┐  │
│  │ Auth     │ │ Courses  │ │ LearningAssistant   │  │
│  │ Module   │ │ Module   │ │ Module (AI)         │  │
│  ├──────────┤ ├──────────┤ ├─────────────────────┤  │
│  │ Video    │ │ Quiz     │ │ Gamification        │  │
│  │ Module   │ │ Module   │ │ Module              │  │
│  ├──────────┤ ├──────────┤ ├─────────────────────┤  │
│  │ Cert     │ │ Forum    │ │ Notifications       │  │
│  │ Module   │ │ Module   │ │ Module (Socket.IO)  │  │
│  ├──────────┤ ├──────────┤ ├─────────────────────┤  │
│  │ Commerce │ │ Org      │ │ Analytics           │  │
│  │ Module   │ │ Module   │ │ Module              │  │
│  └──────────┘ └──────────┘ └─────────────────────┘  │
│                         │                             │
│  ┌──────────────────────▼──────────────────────────┐  │
│  │           Prisma ORM (Data Access Layer)         │  │
│  └──────────────────────┬──────────────────────────┘  │
└─────────────────────────┼───────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────┐
│                  Data Layer                          │
│  ┌──────────────┐ ┌──────────────┐ ┌─────────────┐  │
│  │  Supabase     │ │   Redis       │ │   AWS S3    │  │
│  │  PostgreSQL   │ │   (Cache /    │ │   / Supa    │  │
│  │  (Primary)    │ │    Queue /    │ │   Storage   │  │
│  │               │ │    WebSocket) │ │             │  │
│  └──────────────┘ └──────────────┘ └─────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Folder Structure

```
backend/src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   ├── roles.decorator.ts
│   │   └── public.decorator.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   └── throttle.guard.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── interceptors/
│   │   ├── transform.interceptor.ts
│   │   ├── logging.interceptor.ts
│   │   └── cache.interceptor.ts
│   ├── pipes/
│   │   └── validation.pipe.ts
│   ├── dto/
│   │   └── pagination.dto.ts
│   └── utils/
│       ├── slug.util.ts
│       └── id-generator.util.ts
├── prisma/
│   ├── prisma.module.ts
│   ├── prisma.service.ts
│   └── prisma
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   └── dto/
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── dto/
├── courses/
├── sections/
├── lessons/
├── enrollments/
├── progress/
├── reviews/
├── categories/
├── orders/
├── upload/
├── certificates/
├── admin/
├── ai-assistant/               # NEW
│   ├── ai-assistant.module.ts
│   ├── ai-assistant.controller.ts
│   ├── ai-assistant.service.ts
│   ├── dto/
│   ├── guards/
│   └── prompts/
├── video/                       # NEW
│   ├── video.module.ts
│   ├── video.controller.ts
│   ├── video.service.ts
│   ├── dto/
│   └── strategies/
├── gamification/                # NEW
│   ├── gamification.module.ts
│   ├── gamification.controller.ts
│   ├── gamification.service.ts
│   ├── xp.service.ts
│   ├── badge.service.ts
│   ├── streak.service.ts
│   ├── leaderboard.service.ts
│   └── dto/
├── quiz/                        # NEW
│   ├── quiz.module.ts
│   ├── quiz.controller.ts
│   ├── quiz.service.ts
│   ├── grading.service.ts
│   ├── coding-challenge/
│   └── dto/
├── forum/                       # NEW
│   ├── forum.module.ts
│   ├── forum.controller.ts
│   ├── forum.service.ts
│   └── dto/
├── notifications/               # NEW
│   ├── notifications.module.ts
│   ├── notifications.controller.ts
│   ├── notifications.service.ts
│   ├── websocket.gateway.ts
│   └── dto/
├── analytics/                   # NEW
│   ├── analytics.module.ts
│   ├── analytics.controller.ts
│   ├── analytics.service.ts
│   └── dto/
├── commerce/                    # NEW
│   ├── commerce.module.ts
│   ├── commerce.controller.ts
│   ├── commerce.service.ts
│   ├── coupon.service.ts
│   ├── affiliate.service.ts
│   ├── cart.service.ts
│   └── dto/
└── organization/               # NEW
    ├── organization.module.ts
    ├── organization.controller.ts
    ├── organization.service.ts
    ├── team.service.ts
    ├── analytics.service.ts
    └── dto/

frontend/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── (public)/
│   │   ├── courses/
│   │   └── ...
│   ├── (auth)/
│   │   └── auth/
│   ├── (dashboard)/
│   │   ├── student/
│   │   ├── instructor/
│   │   └── admin/
│   ├── learn/
│   │   └── [courseId]/
│   │       └── [lessonId]/
│   ├── ai-assistant/            # NEW
│   ├── certificates/            # NEW
│   │   └── verify/
│   ├── forum/                   # NEW
│   └── organization/            # NEW
├── components/
│   ├── ui/ (shadcn primitives)
│   ├── shared/ (Navbar, Footer, etc.)
│   ├── course/
│   ├── student/
│   ├── instructor/
│   ├── admin/
│   ├── ai-assistant/            # NEW
│   ├── video/                   # NEW
│   ├── gamification/            # NEW
│   ├── quiz/                    # NEW
│   ├── forum/                   # NEW
│   ├── notifications/           # NEW
│   ├── commerce/                # NEW
│   └── organization/            # NEW
└── lib/
    ├── api/
    ├── hooks/
    ├── utils/
    └── websocket/               # NEW
```

## RBAC Matrix

| Feature               | Guest | Student | Instructor | Admin |
|-----------------------|-------|---------|------------|-------|
| Browse courses        | ✅   | ✅      | ✅         | ✅   |
| View course           | ✅   | ✅      | ✅         | ✅   |
| Enroll (free)         | ❌   | ✅      | ✅         | ✅   |
| Purchase course       | ✅   | ✅      | ❌         | ❌   |
| Learn course          | ❌   | ✅      | ✅         | ✅   |
| Create course         | ❌   | ❌      | ✅         | ✅   |
| Edit course           | ❌   | ❌      | Own only   | ✅   |
| Delete course         | ❌   | ❌      | Own only   | ✅   |
| Review course         | ❌   | ✅      | ❌         | ✅   |
| AI Assistant          | ❌   | ✅      | ✅         | ✅   |
| Video progress        | ❌   | ✅      | ✅         | ✅   |
| Quiz attempts         | ❌   | ✅      | ✅         | ✅   |
| Create quiz           | ❌   | ❌      | ✅         | ✅   |
| Grade assignments     | ❌   | ❌      | ✅         | ✅   |
| Certificates          | ❌   | ✅      | ✅         | ✅   |
| Forum post            | ❌   | ✅      | ✅         | ✅   |
| Forum moderation      | ❌   | ❌      | ✅         | ✅   |
| Badges/XP             | ❌   | ✅      | ✅         | ✅   |
| Notifications         | ❌   | ✅      | ✅         | ✅   |
| Instructor analytics  | ❌   | ❌      | ✅         | ✅   |
| Admin panel           | ❌   | ❌      | ❌         | ✅   |
| Platform reports      | ❌   | ❌      | ❌         | ✅   |
| Coupons/Discounts     | ❌   | ❌      | ✅         | ✅   |
| Organization mgmt     | ❌   | ❌      | ❌         | ✅   |
| User management       | ❌   | ❌      | ❌         | ✅   |

## Performance Strategy

| Technique | Where | What |
|-----------|-------|------|
| RSC (React Server Components) | Next.js | Data fetching on server, minimal JS client-side |
| Partial Prerendering | Next.js | Static shell + dynamic holes |
| ISR (Incremental Static Regeneration) | Next.js | Course pages, category pages |
| Redis Cache | Backend | Session store, rate limiter, hot data |
| Database Indexing | PostgreSQL | Composite indexes on frequent queries |
| Connection Pooling | Prisma + PgBouncer | Handle 10k+ concurrent connections |
| Pagination (cursor-based) | All list endpoints | Avoid offset pagination at scale |
| CDN | CloudFront | Static assets, video thumbnails, course images |
| WebSocket Cluster | Socket.IO + Redis adapter | Horizontal scale real-time features |
| Job Queue | Bull + Redis | Certificate generation, email, video processing |
| Read Replicas | Supabase | Analytics queries off primary |
| CQRS | Backend | Separate read/write models for analytics |

## Security Architecture

| Layer | Measure |
|-------|---------|
| Transport | HTTPS, HSTS, CSP headers |
| Auth | NextAuth JWT (short-lived tokens), refresh rotation |
| API | Rate limiting (100 req/min per user), request validation |
| Database | Prisma prepared statements (SQL injection protection) |
| XSS | React's built-in sanitization, Content Security Policy |
| CSRF | NextAuth built-in CSRF tokens, SameSite cookies |
| File Upload | File type validation, size limits, virus scanning |
| RBAC | Server-side guard checks on every protected route |
| Audit Log | All admin actions logged with timestamp + IP |
| Secrets | .env, never committed, rotated regularly |
| Dependency | Regular `npm audit`, Dependabot |

## Implementation Order

| Phase | Features | Duration |
|-------|----------|----------|
| **1. Foundation** | Extended DB schema, NestJS modules, common lib | Week 1 |
| **2. AI Assistant** | Chat, streaming, study notes, flashcards, quizzes | Week 2 |
| **3. Video System** | Player, bookmarks, notes, progress, chapters | Week 3 |
| **4. Gamification** | XP, badges, streaks, leaderboards, achievements | Week 4 |
| **5. Certificates** | Generation, QR, verification, PDF | Week 5 |
| **6. Quiz Engine** | MCQ, coding, assignments, auto-grading | Week 6 |
| **7. Forum** | Discussions, Q&A, moderation | Week 7 |
| **8. Notifications** | Socket.IO, push, email | Week 8 |
| **9. Analytics** | Dashboards, reports, widgets | Week 9 |
| **10. Commerce** | Coupons, affiliate, cart, checkout | Week 10 |
| **11. Organization** | Teams, enterprise, analytics | Week 11 |
| **12. Polish** | Performance tuning, load testing, documentation | Week 12 |
