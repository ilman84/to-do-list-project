import { useState } from 'react';
import { useCreateTask } from '@/hooks/useTasks';
import { Button } from '@/components/ui/button';
import { X, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  onClose,
  theme = 'dark',
}) => {
  const [formData, setFormData] = useState({
    title: '',
    priority: 'MEDIUM' as 'HIGH' | 'MEDIUM' | 'LOW',
    date: '',
  });

  const createTaskMutation = useCreateTask();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('Please enter a task title');
      return;
    }

    createTaskMutation.mutate(formData, {
      onSuccess: () => {
        setFormData({ title: '', priority: 'MEDIUM', date: '' });
        onClose();
        toast({
          title: 'Task added!',
          className: 'bg-[#079455] text-white border-[#079455]',
        });
      },
      onError: (error: any) => {
        console.error('Failed to create task:', error);
        const errorMessage = error?.message || 'Failed to create task';
        toast({
          title: `Error: ${errorMessage}`,
          className: 'bg-red-600 text-white border-red-600',
        });
      },
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
      style={{ zIndex: 9999 }}
    >
      <div
        className={`${
          theme === 'light'
            ? 'bg-white border-black'
            : 'bg-[#0a0d12] border-[#181d27]'
        } rounded-[12px] border p-6 w-full max-w-md mx-4`}
      >
        {/* Header */}
        <div className='flex justify-between items-center mb-6'>
          <h2
            className={`${
              theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
            } text-xl font-semibold`}
          >
            Add Task
          </h2>
          <button
            onClick={onClose}
            className={`${
              theme === 'light'
                ? 'text-[#667085] hover:text-black'
                : 'text-[#a4a7ae] hover:text-[#fdfdfd]'
            } transition-colors`}
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* Task Input */}
          <div>
            <textarea
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder='Enter your task'
              className={`w-full h-24 px-3 py-2 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0c4bca] resize-none ${
                theme === 'light'
                  ? 'bg-white border border-black text-black placeholder:text-[#98A2B3]'
                  : 'bg-[#181d27] border border-[#181d27] text-[#fdfdfd] placeholder:text-[#a4a7ae]'
              }`}
              required
            />
          </div>

          {/* Priority Selection */}
          <div className='flex items-center gap-2'>
            <div className='flex-1 relative'>
              <select
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className={`w-full px-3 py-2 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0c4bca] appearance-none ${
                  theme === 'light'
                    ? 'bg-white border border-black text-black'
                    : 'bg-[#181d27] border border-[#181d27] text-[#fdfdfd]'
                }`}
              >
                <option value='LOW'>Low Priority</option>
                <option value='MEDIUM'>Medium Priority</option>
                <option value='HIGH'>High Priority</option>
              </select>
              <div className='absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none'>
                <svg
                  className={`w-4 h-4 ${
                    theme === 'light' ? 'text-black' : 'text-[#a4a7ae]'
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
          <div className='flex items-center gap-2'>
            <div className='flex-1 relative'>
              <input
                type='date'
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className={`w-full px-3 py-2 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0c4bca] ${
                  theme === 'light'
                    ? 'bg-white border border-black text-black'
                    : 'bg-[#181d27] border border-[#181d27] text-[#fdfdfd]'
                }`}
              />
              <div className='absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none'>
                <Calendar
                  className={`w-4 h-4 ${
                    theme === 'light' ? 'text-black' : 'text-[#a4a7ae]'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button
            type='submit'
            disabled={createTaskMutation.isPending}
            className='w-full bg-[#0c4bca] hover:bg-[#0a3ba8] text-white py-2 px-4 rounded-[8px] font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {createTaskMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </form>
      </div>
    </div>
  );
};
