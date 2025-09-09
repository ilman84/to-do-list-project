import { useState, useEffect } from 'react';
import { useUpdateTask, Task } from '@/hooks/useTasks';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface EditTaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({
  task,
  isOpen,
  onClose,
  theme = 'dark',
}) => {
  const [formData, setFormData] = useState({
    title: '',
    priority: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH',
    date: '',
  });

  const updateTaskMutation = useUpdateTask();
  const { toast } = useToast();

  // Update form data when task changes
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        priority: task.priority,
        date: task.date ? new Date(task.date).toISOString().split('T')[0] : '',
      });
    }
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!task) return;

    updateTaskMutation.mutate(
      {
        id: task.id,
        data: {
          title: formData.title,
          priority: formData.priority,
          date: formData.date
            ? new Date(formData.date).toISOString()
            : undefined,
        },
      },
      {
        onSuccess: () => {
          toast({
            title: 'Changes saved',
            className: 'bg-[#079455] text-white border-0',
          });
          onClose();
        },
        onError: (error) => {
          console.error('Failed to update task:', error);
          toast({
            title: 'Failed to update task',
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (!task) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`sm:max-w-[425px] ${
          theme === 'light'
            ? 'bg-white border-black'
            : 'bg-black border-[#181d27]'
        }`}
      >
        <DialogHeader>
          <DialogTitle
            className={`text-xl font-bold ${
              theme === 'light' ? 'text-black' : 'text-white'
            }`}
          >
            Edit Task
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className='space-y-6'>
          {/* Task Description */}
          <div className='space-y-2'>
            <Label
              htmlFor='title'
              className={`text-sm font-normal ${
                theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
              }`}
            >
              Enter your task
            </Label>
            <Input
              id='title'
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className={`h-12 rounded-lg ${
                theme === 'light'
                  ? 'bg-white border-black text-black placeholder:text-[#98A2B3]'
                  : 'bg-[#181d27] border-[#181d27] text-white placeholder:text-[#a4a7ae]'
              }`}
              placeholder='Enter your task'
              required
            />
          </div>

          {/* Priority Selection */}
          <div className='space-y-2'>
            <Label
              htmlFor='priority'
              className={`text-sm font-normal ${
                theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
              }`}
            >
              Select priority
            </Label>
            <div className='relative'>
              <select
                id='priority'
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className={`w-full h-12 rounded-lg px-3 appearance-none cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white border border-black text-black'
                    : 'bg-[#181d27] border border-[#181d27] text-white'
                }`}
              >
                <option value='LOW'>Low</option>
                <option value='MEDIUM'>Medium</option>
                <option value='HIGH'>High</option>
              </select>
              <div className='absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none'>
                <svg
                  className={`w-4 h-4 ${
                    theme === 'light' ? 'text-black' : 'text-white'
                  }`}
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M19 9l-7 7-7-7'
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className='space-y-2'>
            <Label
              htmlFor='date'
              className={`text-sm font-normal ${
                theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
              }`}
            >
              Select date
            </Label>
            <div className='relative'>
              <Input
                id='date'
                type='date'
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className={`h-12 rounded-lg pr-12 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:w-4 [&::-webkit-calendar-picker-indicator]:h-4 ${
                  theme === 'light'
                    ? 'bg-white border-black text-black [&::-webkit-calendar-picker-indicator]:invert-0'
                    : 'bg-[#181d27] border-[#181d27] text-white [&::-webkit-calendar-picker-indicator]:invert'
                }`}
                required
              />
            </div>
          </div>

          {/* Save Button */}
          <Button
            type='submit'
            disabled={updateTaskMutation.isPending}
            className='w-full h-12 bg-[#0c4bca] hover:bg-[#0a3fb0] text-white font-medium rounded-lg'
          >
            {updateTaskMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
