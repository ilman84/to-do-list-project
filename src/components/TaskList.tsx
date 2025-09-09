import { useTasks, useUpdateTask, useDeleteTask, Task } from '@/hooks/useTasks';
import { useState, useEffect } from 'react';
import { EditTaskModal } from './EditTaskModal';
import { useToast } from '@/hooks/use-toast';

interface TaskListProps {
  filters?: Record<string, any>;
  theme?: 'dark' | 'light';
}

export const TaskList: React.FC<TaskListProps> = ({
  filters,
  theme = 'dark',
}) => {
  const { data: todosResponse, isLoading, error } = useTasks(filters);
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const { toast } = useToast();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Extract and filter tasks from the response
  const allTasks = todosResponse?.todos || [];
  const searchTerm = (filters?.searchTerm as string | undefined)
    ?.trim()
    .toLowerCase();

  const getFilteredTasks = () => {
    if (!filters?.activeTab) return allTasks;

    const toYmd = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    };
    const fromApi = (value: string) =>
      value ? String(value).slice(0, 10) : '';
    const today = new Date();
    const todayStr = toYmd(today);
    const upcomingDate = filters?.upcomingDate as string | undefined;

    let filtered = allTasks;
    switch (filters.activeTab) {
      case 'today':
        filtered = allTasks.filter((task) => {
          if (!task.date || task.completed) return false;
          const taskDate = fromApi(task.date as string);
          return taskDate === todayStr;
        });
        break;
      case 'upcoming':
        filtered = allTasks.filter((task) => {
          if (!task.date || task.completed) return false;
          const taskDate = fromApi(task.date as string);
          if (upcomingDate) return taskDate === upcomingDate;
          return taskDate >= todayStr;
        });
        break;
      case 'completed':
        filtered = allTasks.filter((task) => task.completed);
        break;
      default:
        filtered = allTasks;
    }

    // Priority filter
    const priority =
      (filters?.priority as 'ALL' | 'LOW' | 'MEDIUM' | 'HIGH') || 'ALL';
    if (priority !== 'ALL') {
      filtered = filtered.filter((t) => t.priority === priority);
    }

    return filtered;
  };

  // Apply search filter after tab/date filtering
  let tasks = getFilteredTasks();
  if (searchTerm) {
    tasks = tasks.filter((task) => {
      const title = (task.title || '').toLowerCase();
      const priority = (task.priority || '').toLowerCase();
      return title.includes(searchTerm) || priority.includes(searchTerm);
    });
  }

  const handleToggleComplete = (task: Task) => {
    updateTaskMutation.mutate({
      id: task.id,
      data: { completed: !task.completed },
    });
  };

  const handleDelete = (taskId: string) => {
    deleteTaskMutation.mutate(taskId, {
      onSuccess: () => {
        console.log('Task deleted successfully');
        toast({
          title: 'Task removed',
          className: 'bg-[#079455] text-white border-0',
        });
        setOpenDropdown(null);
      },
      onError: (error) => {
        console.error('Failed to delete task:', error);
        toast({
          title: 'Failed to remove task',
          variant: 'destructive',
        });
      },
    });
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
    setOpenDropdown(null);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingTask(null);
  };

  const toggleDropdown = (taskId: string) => {
    setOpenDropdown(openDropdown === taskId ? null : taskId);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (openDropdown) {
        setOpenDropdown(null);
      }
    };

    if (openDropdown) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openDropdown]);

  if (isLoading) {
    return (
      <div
        className={`text-center py-4 ${theme === 'light' ? 'text-black' : ''}`}
      >
        Loading tasks...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`text-center py-4 ${
          theme === 'light' ? 'text-red-600' : 'text-red-500'
        }`}
      >
        Error loading tasks
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-12 text-center'>
        <div className='text-6xl mb-4'>📝</div>
        <h3
          className={`text-xl font-semibold mb-2 ${
            theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
          }`}
        >
          {filters?.searchTerm
            ? 'Try a different keyword'
            : 'Nothing to do yet!'}
        </h3>
        {!filters?.searchTerm && (
          <p
            className={`${
              theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
            } text-sm`}
          >
            Add your first task to get started
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <div className='w-full space-y-3'>
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex w-full pt-[16px] pr-[16px] pb-[16px] pl-[16px] gap-[16px] items-start md:items-center self-stretch shrink-0 flex-nowrap rounded-[12px] border-solid border relative ${
              theme === 'light'
                ? 'bg-white border-black'
                : 'bg-[#0a0d12] border-[#181d27]'
            }`}
          >
            <div className='flex w-[20px] h-[20px] shrink-0 flex-nowrap relative'>
              <input
                type='checkbox'
                checked={task.completed}
                onChange={() => handleToggleComplete(task)}
                className={`w-[20px] h-[20px] shrink-0 flex-nowrap rounded-[4px] relative ${
                  theme === 'light' ? 'border border-black' : 'bg-[#0c4bca]'
                }`}
              />
            </div>
            <div className='flex flex-col md:flex-row gap-[8px] items-start md:items-center grow shrink-0 basis-0 flex-nowrap relative'>
              <div className='flex flex-col gap-[4px] items-start shrink-0 flex-nowrap relative'>
                {/* Task Title */}
                <span
                  className={`h-auto shrink-0 basis-auto font-sans text-[14px] md:text-[16px] font-[590] leading-[20px] md:leading-[24px] tracking-[-0.28px] md:tracking-[-0.32px] relative text-left ${
                    theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
                  } ${task.completed ? 'line-through opacity-50' : ''}`}
                >
                  {task.title}
                </span>

                {/* Date and Priority */}
                <div className='flex gap-[8px] items-center shrink-0 flex-nowrap relative'>
                  {task.date && (
                    <>
                      <span
                        className={`h-auto shrink-0 basis-auto font-sans text-[12px] font-normal leading-[16px] tracking-[-0.24px] relative text-left whitespace-nowrap ${
                          theme === 'light'
                            ? 'text-[#667085]'
                            : 'text-[#a4a7ae]'
                        }`}
                      >
                        {new Date(task.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <div
                        className={`hidden md:block w-[4px] h-[4px] shrink-0 flex-nowrap rounded-[2px] relative ${
                          theme === 'light' ? 'bg-[#98A2B3]' : 'bg-[#a4a7ae]'
                        }`}
                      ></div>
                    </>
                  )}
                  <span
                    className={`h-auto shrink-0 basis-auto font-sans text-[12px] md:text-[14px] font-semibold leading-[16px] tracking-[-0.24px] relative text-left whitespace-nowrap px-2 py-1 rounded ${
                      task.priority === 'LOW'
                        ? 'bg-[#079455] text-white'
                        : task.priority === 'MEDIUM'
                        ? 'bg-[#FDB022] text-black'
                        : task.priority === 'HIGH'
                        ? 'bg-[#D9206E] text-white'
                        : 'bg-gray-500 text-white'
                    }`}
                  >
                    {task.priority.charAt(0) +
                      task.priority.slice(1).toLowerCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Dot Menu */}
            <div className='relative ml-auto'>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleDropdown(task.id);
                }}
                className={`p-2 rounded-lg transition-colors ${
                  theme === 'light'
                    ? 'hover:bg-[#F2F4F7]'
                    : 'hover:bg-[#181d27]'
                }`}
                title='More options'
              >
                <img
                  src='/images/3-dot.svg'
                  alt='More options'
                  className={`w-4 h-4 ${
                    theme === 'light' ? 'filter brightness-0' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {openDropdown === task.id && (
                <div
                  className={`absolute right-0 top-full mt-1 w-32 rounded-lg shadow-lg z-50 ${
                    theme === 'light'
                      ? 'bg-white border border-black'
                      : 'bg-black border border-[#181d27]'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleEdit(task)}
                    className={`w-full px-4 py-3 flex items-center gap-3 transition-colors first:rounded-t-lg ${
                      theme === 'light'
                        ? 'text-black hover:bg-[#F2F4F7]'
                        : 'text-white hover:bg-[#181d27]'
                    }`}
                  >
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
                      />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    disabled={deleteTaskMutation.isPending}
                    className={`w-full px-4 py-3 flex items-center gap-3 transition-colors last:rounded-b-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                      theme === 'light'
                        ? 'text-[#D9206E] hover:bg-[#F2F4F7]'
                        : 'text-[#D9206E] hover:bg-[#181d27]'
                    }`}
                  >
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                      />
                    </svg>
                    {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Task Modal */}
      <EditTaskModal
        task={editingTask}
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        theme={theme}
      />
    </>
  );
};
