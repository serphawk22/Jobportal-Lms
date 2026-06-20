# Implementation Roadmap

## Phase 1: Foundation (Week 1)

### 1.1 Database Migration
```bash
# Apply new schema
cd backend && npx prisma db push

# Seed data for new models (badges, achievements)
npx ts-node prisma/seed.ts
```

**Files to deploy:**
- `backend/prisma/schema.prisma` — Complete schema with all 13 domains
- `backend/prisma/seed.ts` — Updated seed with badges, categories, sample data

### 1.2 Common Libraries
**Files to deploy:**
- `backend/src/common/decorators/current-user.decorator.ts`
- `backend/src/common/dto/pagination.dto.ts`

### 1.3 Module Registration
**Files to deploy:**
- `backend/src/app.module.ts` — Register all 9 new feature modules

---

## Phase 2: AI Assistant (Week 2)

### 2.1 Backend
**Files to deploy:**
- `backend/src/ai-assistant/ai-assistant.module.ts`
- `backend/src/ai-assistant/ai-assistant.service.ts` — AI streaming, summarization, recommendations
- `backend/src/ai-assistant/ai-assistant.controller.ts` — 15+ endpoints
- `backend/src/ai-assistant/conversation.service.ts`
- `backend/src/ai-assistant/study-note.service.ts`
- `backend/src/ai-assistant/flash-card.service.ts`
- `backend/src/ai-assistant/dto/*.ts`

**Env vars:**
```
AI_ENDPOINT=https://api.openai.com/v1
AI_API_KEY=sk-...
```

### 2.2 Frontend
**Files to deploy:**
- `components/ai-assistant/AIAssistantChat.tsx` — Full chat interface with streaming
- `lib/api/client.ts` — API client
- `app/ai-assistant/page.tsx`

### 2.3 Test
- Start streaming chat: `POST /api/ai-assistant/conversations/:id/messages`
- Verify lesson summarization: `POST /api/ai-assistant/summarize/:lessonId`
- Verify study notes and flashcards CRUD

---

## Phase 3: Video System (Week 3)

### 3.1 Backend
**Files to deploy:**
- `backend/src/video/video.module.ts`
- `backend/src/video/video.service.ts` — Bookmarks, notes, progress, chapters, watch history
- `backend/src/video/video.controller.ts`

### 3.2 Frontend
**Files to deploy:**
- `components/video/VideoPlayer.tsx` — Full player with chapters, bookmarks, speed control
- `app/learn/[courseId]/[lessonId]/page.tsx`

### 3.3 Test
- Verify video playback with chapter markers
- Add bookmark at timestamp
- Verify progress tracking syncs to backend
- Test resume playback across sessions

---

## Phase 4: Gamification (Week 4)

### 4.1 Backend
**Files to deploy:**
- `backend/src/gamification/gamification.module.ts`
- `backend/src/gamification/gamification.service.ts` — Orchestration
- `backend/src/gamification/xp.service.ts` — XP engine with all reward types
- `backend/src/gamification/badge.service.ts` — 6 criteria evaluators
- `backend/src/gamification/streak.service.ts` — Streak tracking
- `backend/src/gamification/leaderboard.service.ts` — 3 periods (weekly/monthly/all-time)
- `backend/src/gamification/gamification.controller.ts`

### 4.2 Frontend
**Files to deploy:**
- `components/gamification/GamificationDashboard.tsx` — XP, badges, streaks, leaderboard

### 4.3 Seed Badges
Add badge definitions to `prisma/seed.ts`:
```typescript
const badges = [
  { name: "First Steps", description: "Complete your first lesson", icon: "🎯", tier: "BRONZE", criteria: { type: "LESSONS_COMPLETED", count: 1 }, xpReward: 50 },
  { name: "Knowledge Seeker", description: "Complete 10 lessons", icon: "📚", tier: "SILVER", criteria: { type: "LESSONS_COMPLETED", count: 10 }, xpReward: 100 },
  { name: "Course Champion", description: "Complete your first course", icon: "🏆", tier: "GOLD", criteria: { type: "COURSES_COMPLETED", count: 1 }, xpReward: 200 },
  { name: "Streak Master", description: "7-day learning streak", icon: "🔥", tier: "SILVER", criteria: { type: "STREAK_DAYS", count: 7 }, xpReward: 150 },
  { name: "Centurion", description: "Earn 1000 XP", icon: "💎", tier: "PLATINUM", criteria: { type: "TOTAL_XP", count: 1000 }, xpReward: 500 },
];
```

### 4.4 Test
- Complete a lesson → verify XP awarded
- Check streak tracking across days
- Manually trigger badge check → verify badge earned

---

## Phase 5: Certificates (Week 5)

### 5.1 Backend
- Enhance existing `certificates.module`
- Add QR code generation
- Add PDF generation with `pdfkit`
- Create verification API

### 5.2 Frontend
**Files to deploy:**
- `app/certificates/verify/[certificateId]/page.tsx` — Public verification page
- `app/api/certificates/verify/route.ts` — Verification API

### 5.3 Test
- Complete course → auto-generate certificate
- Verify certificate on public page with QR code
- Test revoked certificate shows invalid

---

## Phase 6: Quiz & Assessment Engine (Week 6)

### 6.1 Backend
**Files to deploy:**
- `backend/src/quiz/quiz.module.ts`
- `backend/src/quiz/quiz.service.ts` — Attempts, submissions, scoring
- `backend/src/quiz/grading.service.ts` — 5 question type graders
- `backend/src/quiz/quiz.controller.ts`

### 6.2 Frontend
**Files to deploy:**
- `components/quiz/QuizPlayer.tsx`
- `components/quiz/QuizResult.tsx`

### 6.3 Test
- Create quiz with MCQ, multiple answer, coding questions
- Submit attempt → verify auto-grading
- Check attempt limits enforced
- Test timed quiz timeout

---

## Phase 7: Forum (Week 7)

### 7.1 Backend
**Files to deploy:**
- `backend/src/forum/forum.module.ts`
- `backend/src/forum/forum.service.ts` — Posts, replies, votes, solutions
- `backend/src/forum/forum.controller.ts`

### 7.2 Frontend
**Files to deploy:**
- `components/forum/ForumList.tsx`
- `components/forum/ForumPost.tsx`
- `app/forum/page.tsx`

### 7.3 Test
- Create post with title and content
- Reply to post (nested replies)
- Upvote/downvote
- Mark as solution
- Verify instructor answer badge

---

## Phase 8: Notifications (Week 8)

### 8.1 Backend
**Files to deploy:**
- `backend/src/notifications/notifications.module.ts`
- `backend/src/notifications/notifications.service.ts` — CRUD + convenience methods
- `backend/src/notifications/notifications.gateway.ts` — Socket.IO WebSocket
- `backend/src/notifications/notifications.controller.ts`

**Install:**
```bash
cd backend && npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

### 8.2 Frontend
**Files to deploy:**
- `lib/hooks/useWebSocket.ts` — Socket.IO client hook
- `lib/hooks/useNotifications.ts` — Notification state management
- `components/notifications/NotificationBell.tsx`

### 8.3 Test
- Connect WebSocket → verify authentication
- Trigger notification → verify real-time delivery
- Mark read → verify unread count decreases
- Disconnect → verify cleanup

---

## Phase 9: Analytics (Week 9)

### 9.1 Backend
**Files to deploy:**
- `backend/src/analytics/analytics.module.ts`
- `backend/src/analytics/analytics.service.ts` — Platform stats
- `backend/src/analytics/student-analytics.service.ts` — Learning hours, completion
- `backend/src/analytics/instructor-analytics.service.ts` — Revenue, retention
- `backend/src/analytics/admin-analytics.service.ts` — Revenue reports, user growth
- `backend/src/analytics/analytics.controller.ts`

### 9.2 Frontend
**Files to deploy:**
- `app/student/analytics/page.tsx`
- `app/instructor/analytics/page.tsx`
- `app/admin/analytics/page.tsx`

### 9.3 Test
- Student dashboard shows correct learning hours
- Instructor dashboard shows enrollment trends
- Admin dashboard shows platform growth
- Revenue chart renders correctly

---

## Phase 10: Commerce (Week 10)

### 10.1 Backend
**Files to deploy:**
- `backend/src/commerce/commerce.module.ts`
- `backend/src/commerce/commerce.service.ts` — Checkout, orders, refunds, wishlist
- `backend/src/commerce/coupon.service.ts` — Validation, usage tracking
- `backend/src/commerce/cart.service.ts` — Cart CRUD
- `backend/src/commerce/affiliate.service.ts` — Affiliate enrollment, referrals
- `backend/src/commerce/commerce.controller.ts`

### 10.2 Frontend
**Files to deploy:**
- `components/commerce/CartDrawer.tsx`
- `components/commerce/CheckoutPage.tsx`
- `components/commerce/CouponInput.tsx`

### 10.3 Test
- Add items to cart
- Apply coupon → verify discount
- Checkout → verify order + enrollment created
- Request refund → verify status change
- Affiliate link → verify referral tracked

---

## Phase 11: Organization / Enterprise (Week 11)

### 11.1 Backend
**Files to deploy:**
- `backend/src/organization/organization.module.ts`
- `backend/src/organization/organization.service.ts` — Create, assign courses, analytics
- `backend/src/organization/team.service.ts` — Member management, progress tracking
- `backend/src/organization/organization.controller.ts`

### 11.2 Frontend
**Files to deploy:**
- `components/organization/OrganizationDashboard.tsx`
- `components/organization/TeamManagement.tsx`
- `app/organization/dashboard/page.tsx`

### 11.3 Test
- Create organization → verify admin auto-enrolled
- Invite members by email
- Assign courses → verify auto-enrollment
- View team analytics dashboard

---

## Phase 12: Polish & Scale (Week 12)

### 12.1 Performance
- Add Redis caching layer for hot endpoints
- Implement cursor-based pagination on all list endpoints
- Add database read replicas for analytics queries
- Load test with 10,000 concurrent users

### 12.2 Security
- Penetration test all endpoints
- Add rate limiting to AI endpoints
- Review file upload security
- Audit log coverage verification

### 12.3 Monitoring
- Add structured logging (Winston)
- Set up Sentry for error tracking
- Create Grafana dashboards
- Configure PagerDuty alerts

### 12.4 Documentation
- Complete Swagger/OpenAPI docs
- Create deployment runbook
- Write developer onboarding guide
- Document disaster recovery plan

---

## Migration Strategy

### Non-breaking Schema Changes
All new models are additive — existing tables unchanged. Migration:
```bash
cd backend
npx prisma db push  # Safe for existing data
npx prisma generate
```

### Feature Flag Strategy
Wrap new features behind a simple config check:
```typescript
const isAiEnabled = config.get('FEATURE_AI_ASSISTANT') === 'true';
if (isAiEnabled) {
  // register AI routes
}
```

### Rollback
- Schema: `npx prisma db push` reverts new models
- Modules: Remove from `AppModule` imports
- Frontend: Feature-flag components return null
