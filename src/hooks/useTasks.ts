import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, API_ENDPOINTS } from '@/lib/api';

// Types based on Swagger API schema
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  date: string; // ISO date string
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface CreateTaskData {
  title: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  date?: string; // ISO date string, optional
}

export interface UpdateTaskData {
  title?: string;
  completed?: boolean;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  date?: string;
}

export interface TodosResponse {
  todos: Task[];
  totalTodos: number;
  hasNextPage: boolean;
  nextPage: number;
}

// Query keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) =>
    [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

// Custom hooks
export const useTasks = (filters?: Record<string, any>) => {
  const page = (filters?.page as number) || 1;
  const limit = (filters?.limit as number) || 10;
  const order = (filters?.order as 'asc' | 'desc') || 'desc';

  return useQuery({
    queryKey: taskKeys.list({ page, limit, order }),
    queryFn: async () => {
      const { data } = await api.get<TodosResponse>(
        `${API_ENDPOINTS.TODOS}?page=${page}&limit=${limit}&order=${order}`
      );
      return data;
    },
    // Enable refetching for real-time updates
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    staleTime: 1000, // 1 second - data goes stale quickly for real-time updates
    refetchInterval: 2000, // Refetch every 2 seconds for real-time updates
    refetchIntervalInBackground: true, // Continue refetching even when tab is not active
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<Task>(API_ENDPOINTS.TODO_BY_ID(id));
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskData) => {
      // Format data untuk API server
      const formattedData = {
        title: data.title,
        priority: data.priority,
        date: data.date
          ? new Date(data.date).toISOString()
          : new Date().toISOString(),
      };
      console.log('Sending create task data:', formattedData);
      return api
        .post<Task>(API_ENDPOINTS.CREATE_TODO, formattedData)
        .then((res) => res.data);
    },
    onMutate: async (newTaskData) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TodosResponse>(
        taskKeys.list({})
      );

      // Create optimistic task
      const optimisticTask: Task = {
        id: crypto.randomUUID(),
        title: newTaskData.title,
        completed: false,
        date: newTaskData.date
          ? new Date(newTaskData.date).toISOString()
          : new Date().toISOString(),
        priority: newTaskData.priority,
      };

      // Optimistically update to the new value
      if (previousData) {
        const updatedData = {
          ...previousData,
          todos: [optimisticTask, ...previousData.todos],
        };
        queryClient.setQueryData(taskKeys.list({}), updatedData);
      }

      // Return a context object with the snapshotted value
      return { previousData, optimisticTask };
    },
    onError: (err, _newTaskData, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(taskKeys.list({}), context.previousData);
      }
      console.error('Create mutation failed:', err);
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskData }) =>
      api.put<Task>(API_ENDPOINTS.TODO_BY_ID(id), data).then((res) => res.data),
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TodosResponse>(
        taskKeys.list({})
      );

      // Optimistically update to the new value
      if (previousData) {
        const updatedData = {
          ...previousData,
          todos: previousData.todos.map((task) =>
            task.id === id ? { ...task, ...data } : task
          ),
        };
        queryClient.setQueryData(taskKeys.list({}), updatedData);
      }

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err, _variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(taskKeys.list({}), context.previousData);
      }
      console.error('Update mutation failed:', err);
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      console.log('Attempting to delete task:', id);
      return api.delete(API_ENDPOINTS.TODO_BY_ID(id)).then((res) => res.data);
    },
    onMutate: async (deletedId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TodosResponse>(
        taskKeys.list({})
      );

      // Optimistically update to the new value
      if (previousData) {
        const updatedData = {
          ...previousData,
          todos: previousData.todos.filter((task) => task.id !== deletedId),
        };
        queryClient.setQueryData(taskKeys.list({}), updatedData);
      }

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err, _deletedId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(taskKeys.list({}), context.previousData);
      }
      console.error('Delete mutation failed:', err);
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
};
