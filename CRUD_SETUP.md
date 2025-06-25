# Faculty Onboarding CRUD Integration

This document outlines the complete CRUD (Create, Read, Update, Delete) integration between the Next.js frontend and Spring Boot API.

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript
- **State Management**: Zustand (global state) + React Query (server state)
- **Data Fetching**: TanStack React Query v5
- **Tables**: TanStack React Table v8
- **Forms**: React Hook Form + Zod validation
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Notifications**: Sonner

## Architecture Overview

```
Frontend (Next.js) → API Routes → Spring Boot API → MySQL Database
```

### Data Flow

1. **Frontend Components** use React Query hooks
2. **React Query hooks** call Next.js API routes
3. **API routes** proxy to Spring Boot endpoints
4. **Spring Boot** handles business logic and database operations

## File Structure

```
app/
├── api/                        # Next.js API routes (proxy to Spring Boot)
│   ├── faculty/route.ts
│   ├── institutes/route.ts
│   └── ...
├── dashboard/
│   ├── faculty/page.tsx        # Faculty management page
│   └── ...
components/
├── faculty/
│   └── faculty-management.tsx  # Complete CRUD component
├── ui/
│   ├── data-table.tsx         # Reusable table with TanStack React Table
│   └── form-modal.tsx         # Reusable form modal
└── providers/
    └── query-provider.tsx     # React Query setup
lib/
├── hooks/
│   └── use-api.ts             # React Query CRUD hooks
├── store/
│   └── index.ts               # Zustand stores (auth, UI, table state)
├── types/
│   └── entities.ts            # TypeScript interfaces
├── validations/
│   └── schemas.ts             # Zod validation schemas
└── utils/
    └── axiosUtil.ts           # Axios configuration
```

## Key Components

### 1. React Query CRUD Hooks (`lib/hooks/use-api.ts`)

Generic hooks for all CRUD operations:

```typescript
// Generic hooks
useGetList<T>(endpoint); // GET /api/{endpoint}
useGetById<T>(endpoint, id); // GET /api/{endpoint}/{id}
useCreate<T>(endpoint); // POST /api/{endpoint}
useUpdate<T>(endpoint); // PUT /api/{endpoint}/{id}
useDelete<T>(endpoint); // DELETE /api/{endpoint}/{id}
useToggleStatus<T>(endpoint); // PATCH /api/{endpoint}/{id}/toggle-status

// Entity-specific hooks
useFaculty();
useInstitutes();
useUsers();
// ... etc
```

### 2. Data Table (`components/ui/data-table.tsx`)

Reusable table component with:

- Sorting, filtering, pagination
- Column visibility toggle
- Search functionality
- Actions menu for each row
- Loading states

### 3. Form Modal (`components/ui/form-modal.tsx`)

Reusable form component with:

- React Hook Form integration
- Zod validation
- Pre-built field components (Input, Select, Textarea, etc.)
- Loading states
- Responsive design

### 4. Zustand Stores (`lib/store/index.ts`)

Three main stores:

- **AuthStore**: User authentication state
- **UIStore**: Loading states, errors, theme
- **TableStore**: Table state management

## Usage Examples

### Creating a New CRUD Module

1. **Define Types** (`lib/types/entities.ts`):

```typescript
export interface NewEntity extends BaseEntity {
  name: string;
  status: "ACTIVE" | "INACTIVE";
}
```

2. **Create Validation Schema** (`lib/validations/schemas.ts`):

```typescript
export const newEntitySchema = z.object({
  name: z.string().min(2, "Name is required"),
  status: z.enum(["active", "inactive"]),
});
```

3. **Add Hook** (`lib/hooks/use-api.ts`):

```typescript
export const useNewEntity = () => ({
  list: () => useGetList("new-entity"),
  create: () => useCreate("new-entity"),
  // ... etc
});
```

4. **Create API Route** (`app/api/new-entity/route.ts`):

```typescript
import { withApiHandler } from "@/lib/utils/withAPIHandler";
import { axiosGet, axiosPost } from "@/utils/axiosUtil";

export const GET = withApiHandler(async (req) => {
  const { data } = await axiosGet("/v1/new-entity");
  return NextResponse.json(data);
});
```

5. **Create Management Component**:

```typescript
export function NewEntityManagement() {
  const { list, create, update, delete: deleteEntity } = useNewEntity();

  // Component implementation with DataTable and FormModal
}
```

## API Integration

### Spring Boot Endpoint Pattern

```java
@RestController
@RequestMapping("/api/entity")
@CrossOrigin(origins = "*")
public class EntityController {
    @GetMapping
    public ResponseEntity<List<EntityDto>> getAll() { ... }

    @PostMapping
    public ResponseEntity<EntityDto> create(@RequestBody EntityDto dto) { ... }

    @PutMapping("/{id}")
    public ResponseEntity<EntityDto> update(@PathVariable String id, @RequestBody EntityDto dto) { ... }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) { ... }

    @PatchMapping("/{id}/toggle-status")
    public ResponseEntity<EntityDto> toggleStatus(@PathVariable String id) { ... }
}
```

## Environment Configuration

The API base URL is configured in `lib/utils/axiosUtil.ts`:

```typescript
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050/api";
```

Set environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5050/api
```

## Features

### ✅ Complete CRUD Operations

- Create new records with validation
- Read/List with pagination, sorting, filtering
- Update existing records
- Delete records with confirmation
- Toggle status functionality

### ✅ Form Validation

- Client-side validation with Zod
- Real-time error messages
- Type-safe form data

### ✅ Table Features

- Sorting by any column
- Global search functionality
- Column visibility toggle
- Pagination
- Loading states
- Row actions menu

### ✅ State Management

- Server state with React Query
- Client state with Zustand
- Optimistic updates
- Error handling
- Loading states

### ✅ User Experience

- Toast notifications
- Loading indicators
- Error messages
- Responsive design
- Keyboard navigation

## Development

### Running the Application

1. **Start Spring Boot API** (port 5050):

```bash
cd faculty.onboarding.api
./mvnw spring-boot:run
```

2. **Start Next.js Frontend** (port 3000):

```bash
cd faculty.onboarding.web
npm run dev
```

### Testing the CRUD Operations

1. Navigate to `/dashboard/faculty`
2. Test Create: Click "Add Faculty" button
3. Test Read: View the table data
4. Test Update: Click edit icon on any row
5. Test Delete: Click delete in actions menu
6. Test Status Toggle: Click toggle status in actions menu

## Performance Optimizations

- React Query caching (5-minute stale time)
- Debounced search inputs
- Pagination for large datasets
- Optimistic updates for better UX
- Minimal re-renders with proper dependencies

## Error Handling

- Global error boundaries
- API error response handling
- Form validation errors
- Network error recovery
- User-friendly error messages

This setup provides a solid foundation for building complex CRUD applications with modern React patterns and best practices.
