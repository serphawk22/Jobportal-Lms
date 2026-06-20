# Performance Strategy

## Database Optimization

### Indexes
Every query pattern has a composite index:
```prisma
@@index([userId, courseId])   // Enrollment lookups
@@index([courseId, status])   // Course listings
@@index([userId, isRead])     // Notifications
@@index([userId, createdAt])  // XP history
@@index([period, score])      // Leaderboard
@@index([code, validFrom, validUntil])  // Coupon validation
```

### Pagination
All list endpoints use cursor-based pagination (not offset) for stable results at scale:
```typescript
const cursor = decodedCursor ? { id: decodedCursor } : undefined;
const items = await prisma.forumPost.findMany({
  take: limit + 1,
  cursor,
  orderBy: { createdAt: "desc" },
});
```

### Query Optimization
- Use `select` instead of `include` when only specific fields needed
- Batched `Promise.all` for independent queries
- Avoid N+1 with Prisma's relation loading

## Caching Strategy

| Cache Layer | Technology | TTL | Usage |
|-------------|-----------|-----|-------|
| Redis | Bull + Redis | Variable | Session cache, rate limiter, job queue |
| In-memory | Node.js Map | 60s | Course category list (rarely changes) |
| ISR | Next.js | 300s | Public course pages, category pages |
| CDN | CloudFront | 3600s | Static assets, images, thumbnails |
| Browser | `Cache-Control` headers | 3600s | CSS, JS bundles, fonts |

## Next.js Performance

| Technique | Benefit |
|-----------|---------|
| React Server Components | Zero JS for static content |
| Partial Prerendering | Static shell + dynamic content hydration |
| Streaming SSR | Faster time-to-first-byte |
| Image Optimization | Automatic WebP, responsive sizes |
| Route Segmentation | Code splitting per route |
| Link Prefetching | Instant page transitions |
| Bundle Analysis | Monitor and reduce JS bundle size |

## Real-time Performance

- Socket.IO with Redis adapter for horizontal scaling
- Namespace separation (`/notifications`) for focused connections
- Connection pooling: max 1000 concurrent per instance
- Automatic reconnection with exponential backoff

## Video Streaming

- MP4 + HLS for adaptive bitrate streaming
- CDN edge caching for popular courses
- Signed URLs with 1-hour expiry
- Chunked upload for large files (5MB parts)
- Thumbnail generation on upload

## Load Testing Targets

| Metric | Target |
|--------|--------|
| Concurrent users | 10,000 |
| API response time (p95) | < 200ms |
| API response time (p99) | < 500ms |
| Database queries/sec | 5,000 |
| Page load time | < 2s (3G) |
| Time-to-interactive | < 3s |
| Uptime | 99.9% |
