# Professional Software Development Implementation Guide
## Spring Boot API + Next.js Web Application

### Project Structure Overview
```
project-root/
├── api/                    # Spring Boot Application
│   ├── src/main/java/
│   ├── src/main/resources/
│   └── pom.xml
└── web/                    # Next.js Application
    ├── app/
    ├── components/
    ├── lib/
    └── package.json
```

## PART 1: Spring Boot API Implementation Plan

### 1.1 Core Architecture Rules
- **Package-by-Feature Structure**: Organize code by business features, not technical layers
- **JWT Security**: Implement stateless authentication with proper token validation
- **API-First Design**: All endpoints designed for Next.js consumption only
- **Zero Code Repetition**: Use mappers, utilities, and components extensively
- **Database Reference**: Use MCP when database schema reference is needed

### 1.2 Spring Boot Folder Structure
```
src/main/java/com/company/api/
├── config/
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   └── CorsConfig.java
├── shared/
│   ├── utils/
│   │   ├── JwtUtil.java
│   │   ├── ResponseUtil.java
│   │   └── ValidationUtil.java
│   ├── mappers/
│   │   ├── BaseMapper.java
│   │   └── EntityMapper.java
│   ├── dto/
│   │   ├── ApiResponse.java
│   │   ├── PaginationDto.java
│   │   └── ErrorResponse.java
│   └── exceptions/
│       ├── GlobalExceptionHandler.java
│       └── CustomExceptions.java
├── features/
│   ├── auth/
│   │   ├── AuthController.java
│   │   ├── AuthService.java
│   │   ├── AuthRepository.java
│   │   ├── dto/
│   │   │   ├── LoginRequest.java
│   │   │   ├── LoginResponse.java
│   │   │   └── RefreshTokenRequest.java
│   │   └── entity/
│   │       └── User.java
│   ├── onboarding/
│   │   ├── OnboardingController.java
│   │   ├── OnboardingService.java
│   │   ├── OnboardingRepository.java
│   │   ├── dto/
│   │   └── entity/
│   └── faculty/
│       ├── FacultyController.java
│       ├── FacultyService.java
│       ├── FacultyRepository.java
│       ├── dto/
│       └── entity/
└── Application.java
```

### 1.3 JWT Implementation Standards

#### Security Configuration
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    // JWT filter chain configuration
    // CORS configuration for Next.js origin only
    // Role-based access control
    // Stateless session management
}
```

#### JWT Utility Standards
```java
@Component
public class JwtUtil {
    // Token generation with user context
    // Token validation with proper error handling
    // Token refresh mechanism
    // Role extraction from token
    // Expiration handling
}
```

#### API Response Standards
```java
@Data
@Builder
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private Object metadata;
    private long timestamp;
}
```

### 1.4 Controller Implementation Rules
- All endpoints prefixed with `/api/v1/`
- Consistent response format using `ApiResponse<T>`
- Proper HTTP status codes
- Input validation using `@Valid`
- Role-based access using `@PreAuthorize`
- Pagination support for list endpoints
- Error handling with meaningful messages

### 1.5 Service Layer Rules
- Business logic isolation
- Transaction management
- Mapper usage for DTO conversion
- Proper exception handling
- Logging for audit trails
- Async processing where applicable

---

## PART 2: Next.js Web Application Implementation Plan

### 2.1 Core Architecture Rules
- **API Folder Only**: All backend communication through `/app/api/` routes
- **Package-by-Feature**: Features contain components, hooks, data, types, and pages
- **JWT Session Management**: Use Zustand for token storage and management
- **Zero Direct Backend Calls**: Frontend never calls Spring Boot directly
- **Component Reusability**: Shared components in `/components/ui/`
- **Type Safety**: TypeScript throughout with proper typing

### 2.2 Next.js Folder Structure
```
web/
├── app/
│   ├── api/                    # API Routes (Proxy to Spring Boot)
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── refresh/route.ts
│   │   ├── onboarding/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   └── faculty/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── (auth)/
│   │   ├── login/
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── onboarding/
│   │   ├── faculty/
│   │   └── layout.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                     # Shadcn Components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── table.tsx
│   │   └── ...
│   ├── shared/                 # Reusable Components
│   │   ├── DataTable.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── FormWrapper.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Footer.tsx
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   └── LogoutButton.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useLogin.ts
│   │   ├── data/
│   │   │   └── auth-api.ts
│   │   ├── types/
│   │   │   └── auth.types.ts
│   │   └── stores/
│   │       └── auth-store.ts
│   ├── onboarding/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── data/
│   │   ├── types/
│   │   └── pages/
│   └── faculty/
│       ├── components/
│       ├── hooks/
│       ├── data/
│       ├── types/
│       └── pages/
├── lib/
│   ├── utils.ts               # Utility functions
│   ├── api-client.ts          # Configured axios instance
│   ├── jwt-utils.ts           # JWT token processing
│   ├── constants.ts           # App constants
│   └── validations.ts         # Zod schemas
├── hooks/
│   ├── useLocalStorage.ts     # Shared hooks
│   ├── useDebounce.ts
│   └── useAuth.ts
├── types/
│   ├── api.types.ts           # API response types
│   ├── user.types.ts          # User-related types
│   └── common.types.ts        # Common interfaces
└── stores/
    ├── auth-store.ts          # Zustand auth store
    └── ui-store.ts            # UI state management
```

### 2.3 Technology Stack Implementation Rules

#### Shadcn/UI + Tailwind
- Use Shadcn components as base, extend with Tailwind classes
- Consistent design system with CSS variables
- Responsive design patterns
- Dark mode support preparation

#### Zustand Session Management
```typescript
interface AuthStore {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}
```

#### TanStack Query Implementation
```typescript
// Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Mutation patterns
const useMutation = () => ({
  onSuccess: () => queryClient.invalidateQueries(),
  onError: (error) => handleApiError(error),
});
```

#### TanStack React Table
- Server-side pagination, sorting, filtering
- Reusable DataTable component
- Type-safe column definitions
- Row selection and bulk actions

### 2.4 API Route Implementation Rules

#### Authentication Flow
```typescript
// app/api/auth/login/route.ts
export async function POST(request: Request) {
  // Validate input
  // Forward to Spring Boot /api/v1/auth/login
  // Set HttpOnly cookie with JWT
  // Return user data (without token)
}
```

#### Secure Proxy Pattern
```typescript
// Generic API route pattern
export async function GET(request: Request) {
  // Extract and validate JWT from cookie
  // Forward request to Spring Boot with Authorization header
  // Handle Spring Boot response
  // Return formatted response to frontend
}
```

### 2.5 Component Development Rules

#### Reusable Component Pattern
```typescript
interface ComponentProps {
  // Minimal, well-typed props
  // Optional props with defaults
  // Event handlers properly typed
}

export const Component = ({ ...props }: ComponentProps) => {
  // Use appropriate hooks (useState, useQuery, etc.)
  // Handle loading and error states
  // Return accessible JSX
};
```

#### Form Handling Pattern
```typescript
// Use react-hook-form with Zod validation
// Consistent error display
// Loading states during submission
// Success feedback
```

### 2.6 Data Flow Architecture

#### Frontend → API Route → Spring Boot
1. Frontend calls `/app/api/feature/endpoint`
2. API route validates JWT from cookie
3. API route proxies to Spring Boot with Authorization header
4. Spring Boot processes and returns response
5. API route formats and returns to frontend
6. Frontend updates UI with TanStack Query cache

#### Security Flow
1. Login: Username/Password → JWT Cookie → User Context
2. Requests: Cookie → JWT Header → Spring Boot Validation
3. Logout: Clear Cookie → Redirect to Login
4. Refresh: Automatic token refresh on expiry

### 2.7 Development Standards

#### Code Quality Rules
- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint/Prettier**: Configured for consistent formatting
- **Error Handling**: Comprehensive try-catch with user-friendly messages
- **Loading States**: Every async operation shows loading UI
- **Accessibility**: ARIA labels, keyboard navigation, semantic HTML
- **Performance**: Lazy loading, memoization, optimized re-renders

#### Build Optimization Rules
- **Text Content**: Use proper apostrophes (') and quotes (") to avoid build issues
- **Import Optimization**: Barrel exports where appropriate
- **Bundle Analysis**: Regular bundle size monitoring
- **Static Generation**: Use SSG/ISR where possible

#### Database Integration Rules
- **MCP Usage**: Reference database schema when implementing API endpoints
- **Type Generation**: Generate TypeScript types from database schema
- **Migration Strategy**: Version-controlled database changes
- **Query Optimization**: Use proper indexing and query patterns

---

## IMPLEMENTATION WORKFLOW

### Phase 1: Spring Boot API Setup
1. Configure JWT security and CORS
2. Implement authentication endpoints
3. Create shared utilities and mappers
4. Set up feature-based packages
5. Implement core business endpoints

### Phase 2: Next.js API Routes
1. Set up API proxy structure
2. Implement authentication flow
3. Create secure request forwarding
4. Set up error handling and logging

### Phase 3: Frontend Implementation
1. Configure Zustand stores
2. Set up TanStack Query
3. Implement feature components
4. Create reusable UI components
5. Set up routing and navigation

### Phase 4: Integration Testing
1. End-to-end authentication flow
2. API communication validation
3. Error handling verification
4. Performance optimization

---

## CURSOR CLAUDE INTEGRATION NOTES

When implementing this architecture:
- **Reference this document** for consistent patterns
- **Use MCP** when database schema clarification is needed
- **Follow package-by-feature** structure religiously
- **Prioritize code reusability** over speed of initial implementation
- **Implement proper TypeScript types** for all API communications
- **Use established patterns** from Shadcn and TanStack libraries
- **Maintain security boundaries** between frontend and backend
- **Test authentication flow** thoroughly before proceeding to features

This guide ensures consistent, maintainable, and secure implementation across both Spring Boot API and Next.js web application components.