# Security Architecture

## Layer 1: Transport Security

| Measure | Implementation |
|---------|---------------|
| HTTPS | Enforced in production via load balancer |
| HSTS | `Strict-Transport-Security: max-age=31536000` |
| CSP | Content-Security-Policy header in Next.js middleware |
| CORS | Restricted to `FRONTEND_URL` in NestJS `main.ts` |

## Layer 2: Authentication

| Measure | Implementation |
|---------|---------------|
| Password hashing | bcryptjs with salt rounds = 12 |
| Session management | NextAuth v5 JWT with short TTL (1 hour) |
| Token refresh | JWT refresh token rotation (7 day expiry) |
| Session cookie | `__Secure-next-auth.session-token` (httpOnly, secure, sameSite) |
| Rate limiting | 5 login attempts / minute per IP (ThrottlerGuard) |
| 2FA | TOTP-based via `speakeasy` package (optional per user) |

## Layer 3: API Security

| Measure | Implementation |
|---------|---------------|
| Rate limiting | 100 requests/minute per user (ThrottlerGuard) |
| Request validation | `class-validator` with `ValidationPipe` (whitelist mode) |
| SQL injection | Prevented by Prisma parameterized queries |
| XSS | React DOM sanitization + CSP headers |
| CSRF | NextAuth built-in CSRF tokens for mutations |
| IDOR | All queries scoped to `userId` from JWT, never from request body |
| Input sanitization | `class-transformer` whitelist strips unknown properties |

## Layer 4: Database Security

| Measure | Implementation |
|---------|---------------|
| Connection encryption | Supabase SSL enforced |
| Prepared statements | Prisma client uses parameterized queries |
| Least privilege | Database user has only necessary grants |
| Audit logging | All destructive admin actions logged to `AuditLog` table |
| Soft deletes | User accounts use `deletedAt` timestamp |
| Secrets | No secrets in code. All via `.env` + environment variables |

## Layer 5: File Upload Security

| Measure | Implementation |
|---------|---------------|
| File type validation | MIME type check + extension whitelist |
| Size limits | 10MB for images, 500MB for videos (via NestJS Multer) |
| Storage | All files → Supabase Storage with RLS policies |
| Virus scanning | (Future) ClamAV integration for uploaded files |
| CDN | CloudFront signed URLs for video content |

## Layer 6: WebSocket Security

| Measure | Implementation |
|---------|---------------|
| Authentication | JWT token required in `auth` handshake parameter |
| Authorization | Server validates token before joining rooms |
| Rate limiting | Message rate limiting per connection |
| Disconnect | Force disconnect on token expiry |

## RBAC Enforcement Points

1. **Proxy.ts (Edge)** — Route-level protection, redirects unauthenticated users
2. **NestJS Guards** — `JwtAuthGuard` + `RolesGuard` on every controller
3. **Server Components** — `auth()` session check in every protected page
4. **Database Queries** — All queries scoped to authenticated user

## Data Protection

| Data Type | Protection |
|-----------|------------|
| Passwords | bcrypt hash, never logged |
| Email | Encrypted at rest (PostgreSQL TDE) |
| PII | Minimal collection, deletable on account removal |
| Payment info | None stored — Stripe handles all PCI compliance |
| API keys | Stored in env, never exposed to client |

## Monitoring & Incident Response

| Measure | Implementation |
|---------|---------------|
| Error logging | Console + Winston with structured JSON |
| Auth failures | Logged server-side with IP, email, timestamp |
| Suspicious activity | Rate limit alerts, multiple failed login warnings |
| Audit trail | All role changes, deletions, refunds logged to `AuditLog` |
| Backup | Daily Supabase backups with 7-day retention |
| Incident plan | Database rollback within 15 minutes via point-in-time recovery |
