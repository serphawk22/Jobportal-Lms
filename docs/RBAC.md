# Role-Based Access Control (RBAC)

## Role Hierarchy

```
ADMIN → INSTRUCTOR → STUDENT → GUEST
                     
ADMIN has all permissions
INSTRUCTOR has STUDENT permissions + course creation
STUDENT has GUEST permissions + enrollment
GUEST can only browse public content
```

## Permission Matrix

| Resource | Action | GUEST | STUDENT | INSTRUCTOR | ADMIN |
|----------|--------|-------|---------|------------|-------|
| **Courses** | Browse | ✅ | ✅ | ✅ | ✅ |
| | View | ✅ | ✅ | ✅ | ✅ |
| | Create | ❌ | ❌ | ✅ | ✅ |
| | Update | ❌ | ❌ | Own only | ✅ |
| | Delete | ❌ | ❌ | Own only | ✅ |
| | Publish | ❌ | ❌ | ✅ | ✅ |
| **Sections** | CRUD | ❌ | ❌ | Own courses | ✅ |
| **Lessons** | View | Free only | ✅ | ✅ | ✅ |
| | CRUD | ❌ | ❌ | Own courses | ✅ |
| | Video upload | ❌ | ❌ | ✅ | ✅ |
| **Enrollment** | Enroll | ❌ | ✅ | ✅ | ✅ |
| | Drop | ❌ | ✅ | ❌ | ✅ |
| **Progress** | Track | ❌ | ✅ | ✅ | ✅ |
| | View any | ❌ | Own only | Course only | ✅ |
| **Reviews** | Create | ❌ | ✅ | ❌ | ✅ |
| | Update | ❌ | Own only | ❌ | ✅ |
| | Delete | ❌ | ❌ | ❌ | ✅ |
| **AI Assistant** | Chat | ❌ | ✅ | ✅ | ✅ |
| | Summaries | ❌ | ✅ | ✅ | ✅ |
| | Flashcards | ❌ | ✅ | ✅ | ✅ |
| **Video** | Bookmarks | ❌ | ✅ | ✅ | ✅ |
| | Notes | ❌ | ✅ | ✅ | ✅ |
| | History | ❌ | ✅ | ✅ | ✅ |
| **Quiz** | Attempt | ❌ | ✅ | ✅ | ✅ |
| | Create | ❌ | ❌ | ✅ | ✅ |
| | Grade | ❌ | ❌ | ✅ | ✅ |
| | View all attempts | ❌ | Own only | Own quizzes | ✅ |
| **Certificates** | Earn | ❌ | ✅ | ✅ | ✅ |
| | Verify | ✅ | ✅ | ✅ | ✅ |
| | Revoke | ❌ | ❌ | ❌ | ✅ |
| **Gamification** | XP | ❌ | ✅ | ✅ | ✅ |
| | Badges | ❌ | ✅ | ✅ | ✅ |
| | Leaderboard | ❌ | ✅ | ✅ | ✅ |
| **Forum** | Create post | ❌ | ✅ | ✅ | ✅ |
| | Reply | ❌ | ✅ | ✅ | ✅ |
| | Vote | ❌ | ✅ | ✅ | ✅ |
| | Moderate | ❌ | ❌ | ✅ | ✅ |
| | Delete | ❌ | Own only | Own only | ✅ |
| **Commerce** | Cart | ❌ | ✅ | ❌ | ❌ |
| | Checkout | ❌ | ✅ | ❌ | ❌ |
| | Coupons CRUD | ❌ | ❌ | ✅ | ✅ |
| | Affiliate | ❌ | ✅ | ✅ | ❌ |
| | View orders | ❌ | Own only | Course revenue | All |
| **Organization** | Create | ❌ | ❌ | ❌ | ✅ |
| | Manage members | ❌ | ❌ | ❌ | ✅ |
| | Assign courses | ❌ | ❌ | ❌ | ✅ |
| | View analytics | ❌ | ❌ | ❌ | ✅ |
| **Analytics** | Student dashboard | ❌ | ✅ | ❌ | ❌ |
| | Instructor dashboard | ❌ | ❌ | ✅ | ✅ |
| | Admin dashboard | ❌ | ❌ | ❌ | ✅ |
| | Revenue reports | ❌ | ❌ | Own only | All |
| **Notifications** | View | ❌ | ✅ | ✅ | ✅ |
| | Send broadcast | ❌ | ❌ | To own students | All |
| **Users** | View | ❌ | ❌ | ❌ | ✅ |
| | Manage roles | ❌ | ❌ | ❌ | ✅ |
| | Suspend | ❌ | ❌ | ❌ | ✅ |
| **System** | Audit logs | ❌ | ❌ | ❌ | ✅ |
| | Configuration | ❌ | ❌ | ❌ | ✅ |

## Implementation (NestJS Guards)

```typescript
// roles.decorator.ts
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

// roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) return true;
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.includes(user.role);
  }
}
```

## Implementation (Next.js Middleware)

See `proxy.ts` for route-level protection. Role-based checks are also enforced at the NestJS API layer and in Next.js Server Components using `auth()`.
