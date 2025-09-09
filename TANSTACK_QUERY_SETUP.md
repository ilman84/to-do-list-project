# TanStack Query Setup

Setup TanStack Query untuk integrasi dengan API Swagger telah selesai.

## File yang Dibuat

1. **`src/lib/query-client.ts`** - Konfigurasi QueryClient
2. **`src/lib/api.ts`** - API client dan endpoints
3. **`src/hooks/useTasks.ts`** - Custom hooks untuk tasks
4. **`src/components/TaskList.tsx`** - Komponen untuk menampilkan daftar tasks
5. **`src/components/AddTaskForm.tsx`** - Komponen untuk menambah task
6. **`env.example`** - Template environment variables

## Setup Environment Variables

1. Buat file `.env` di root project:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

2. Ganti URL dengan URL API Swagger Anda.

## Penggunaan

### 1. Menggunakan Hooks di Komponen

```tsx
import { useTasks, useCreateTask } from '@/hooks/useTasks';

function MyComponent() {
  const { data: tasks, isLoading, error } = useTasks();
  const createTask = useCreateTask();

  // Gunakan data tasks di sini
}
```

### 2. Menampilkan Daftar Tasks

```tsx
import { TaskList } from '@/components/TaskList';

function App() {
  return (
    <div>
      <TaskList />
    </div>
  );
}
```

### 3. Menambah Task

```tsx
import { AddTaskForm } from '@/components/AddTaskForm';

function App() {
  return (
    <div>
      <AddTaskForm />
    </div>
  );
}
```

## Menyesuaikan dengan Swagger API

1. **Update Types** di `src/hooks/useTasks.ts` sesuai dengan schema API Swagger
2. **Update Endpoints** di `src/lib/api.ts` sesuai dengan API documentation
3. **Update API Client** jika diperlukan authentication atau headers khusus

## Features

- ✅ Query caching dan invalidation
- ✅ Loading states
- ✅ Error handling
- ✅ Optimistic updates
- ✅ TypeScript support
- ✅ Custom hooks untuk CRUD operations

## Next Steps

1. Sesuaikan types dengan schema Swagger API
2. Update endpoints sesuai dengan API documentation
3. Tambahkan authentication jika diperlukan
4. Implementasi error boundaries
5. Tambahkan pagination jika diperlukan
