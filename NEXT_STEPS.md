# Next Steps - Cursor Rules Implementation

## ✅ Completed

- [x] Faculty module fully refactored with cursor rules
- [x] React Query integration and providers setup
- [x] API utilities and error handling
- [x] TypeScript best practices applied
- [x] Build successfully compiling

## 🚧 Immediate Next Steps

### 1. Complete Remaining Modules (High Priority)

#### A. Rooms Module

- [ ] Create `app/dashboard/rooms/hooks/use-rooms.ts` with React Query hooks
- [ ] Create `app/dashboard/rooms/data/schema.ts` with proper TypeScript interfaces
- [ ] Update `app/dashboard/rooms/components/add-room-dialog.tsx` to use hooks
- [ ] Update `app/dashboard/rooms/components/edit-room-dialog.tsx` to use hooks
- [ ] Update `app/dashboard/rooms/page.tsx` to use React Query
- [ ] Create API routes: `app/api/rooms/[id]/route.ts` and `app/api/rooms/[id]/toggle-status/route.ts`

#### B. Schedule Module

- [ ] Create `app/dashboard/schedule/hooks/use-schedule.ts`
- [ ] Create `app/dashboard/schedule/data/schema.ts`
- [ ] Move constants from page to `app/dashboard/schedule/constants.ts`
- [ ] Refactor schedule components to use hooks
- [ ] Update schedule page to use React Query
- [ ] Create schedule API routes

#### C. Sections Module

- [ ] Create `app/dashboard/sections/hooks/use-sections.ts`
- [ ] Create `app/dashboard/sections/data/schema.ts`
- [ ] Create sections API routes
- [ ] Refactor sections components

#### D. Institute Module

- [ ] Create `app/dashboard/institute/hooks/use-institute.ts`
- [ ] Create `app/dashboard/institute/data/schema.ts`
- [ ] Create institute API routes
- [ ] Refactor institute components

### 2. Authentication Module (High Priority)

- [ ] Create `app/(auth)/hooks/use-auth.ts` with login/register/logout hooks
- [ ] Create `app/(auth)/data/schema.ts` with auth types
- [ ] Update login/register pages to use React Query
- [ ] Create `app/api/auth/` routes (login, register, logout, refresh)
- [ ] Implement proper token management in axios utilities
- [ ] Add auth context/provider for user state

### 3. API Integration (Critical)

- [ ] Set up environment variables for Spring Boot API URL
- [ ] Test all API endpoints with actual backend
- [ ] Handle authentication tokens properly
- [ ] Implement proper error handling for network failures
- [ ] Add loading states for all API calls

## 🔧 Technical Improvements

### 4. Code Quality & Performance

- [ ] Add React.memo to expensive components
- [ ] Implement proper error boundaries
- [ ] Add Suspense boundaries with fallbacks
- [ ] Optimize bundle size and lazy loading
- [ ] Add proper TypeScript strict mode configuration

### 5. Testing Implementation

- [ ] Set up Jest and React Testing Library
- [ ] Write unit tests for hooks
- [ ] Write integration tests for API routes
- [ ] Add component testing
- [ ] Set up E2E testing with Playwright/Cypress

### 6. Image Optimization (Warnings Fix)

- [ ] Replace `<img>` tags with Next.js `<Image>` component in:
  - `app/dashboard/profile/page.tsx` (line 84)
  - `app/landing-page/Hero.tsx` (line 33)
  - `components/avatar.tsx` (line 57)

## 📁 File Structure Completion

### 7. Complete Package-by-Feature Structure

```
app/
├── dashboard/
│   ├── faculty/ ✅ (COMPLETED)
│   ├── rooms/ 🚧 (IN PROGRESS)
│   ├── schedule/ ❌ (TODO)
│   ├── sections/ ❌ (TODO)
│   ├── institute/ ❌ (TODO)
│   └── profile/ ❌ (TODO)
├── (auth)/ ❌ (TODO)
└── api/ 🚧 (PARTIALLY COMPLETE)
```

### 8. Shared Utilities & Components

- [ ] Create `lib/constants/` for global constants
- [ ] Create `lib/validators/` for Zod schemas
- [ ] Create `components/forms/` for reusable form components
- [ ] Create `components/tables/` for reusable table components
- [ ] Create `hooks/` for shared custom hooks

## 🚀 Deployment & Production

### 9. Environment Setup

- [ ] Create `.env.local` template
- [ ] Set up environment variables for different stages
- [ ] Configure CORS settings for production
- [ ] Set up proper error logging (Sentry, etc.)

### 10. Performance Monitoring

- [ ] Add React Query DevTools for development
- [ ] Implement proper loading states
- [ ] Add performance monitoring
- [ ] Optimize for Core Web Vitals

## 📋 Priority Order

### Week 1 (Critical)

1. Complete Rooms module refactoring
2. Set up authentication hooks and API routes
3. Fix image optimization warnings
4. Test API integration with backend

### Week 2 (High Priority)

1. Complete Schedule module refactoring
2. Complete Sections module refactoring
3. Implement proper error boundaries
4. Add comprehensive testing setup

### Week 3 (Medium Priority)

1. Complete Institute module refactoring
2. Optimize performance and bundle size
3. Add monitoring and logging
4. Prepare for production deployment

## 🔍 Code Review Checklist

Before marking any module as complete, ensure:

- [ ] Follows package-by-feature structure
- [ ] Uses React Query for all API calls
- [ ] Has proper TypeScript interfaces
- [ ] Implements error handling
- [ ] Has loading states
- [ ] Constants are in separate files
- [ ] Components are under 300 lines
- [ ] No `any` types used
- [ ] Proper error boundaries
- [ ] Tests are written

## 📞 Support & Resources

### Documentation References

- [Cursor Rules](.cursor/rules/) - Internal coding standards
- [React Query Docs](https://tanstack.com/query/latest)
- [Next.js 15 Docs](https://nextjs.org/docs)
- [TypeScript Best Practices](https://typescript-eslint.io/rules/)

### Commands for Development

```bash
# Development
npm run dev

# Build and test
npm run build
npm run lint

# Install new dependencies
npm install <package> --legacy-peer-deps
```

---

**Last Updated:** December 2024  
**Status:** Faculty module complete, 4 modules remaining  
**Estimated Completion:** 2-3 weeks with dedicated development time
