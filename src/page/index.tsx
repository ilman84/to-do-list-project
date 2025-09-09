import './index.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search } from 'lucide-react';
import { TaskList } from '@/components/TaskList';
import { UpcomingCalendar } from '@/components/UpcomingCalendar';
import { TodayNavigationCalendar } from '@/components/TodayNavigationCalendar';
import { AddTaskModal } from '@/components/AddTaskModal';
import { useTasks } from '@/hooks/useTasks';
import { useState } from 'react';

export default function MainShadcn() {
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('today');
  const [searchTerm, setSearchTerm] = useState('');
  const { data: todosResponse } = useTasks();
  const [priorityFilter, setPriorityFilter] = useState<
    'ALL' | 'LOW' | 'MEDIUM' | 'HIGH'
  >('ALL');
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const toYmd = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };
  const [upcomingDate, setUpcomingDate] = useState<string | undefined>(
    undefined
  );
  const [upcomingLocked, setUpcomingLocked] = useState(false);

  // Get task count based on active tab
  const getTaskCount = () => {
    if (!todosResponse?.todos) return 0;

    const today = new Date();
    const todayStr = toYmd(today);

    if (activeTab === 'today') {
      return todosResponse.todos.filter((task) => {
        if (!task.date || task.completed) return false;
        const taskDate = new Date(task.date).toISOString().split('T')[0];
        return taskDate === todayStr;
      }).length;
    } else if (activeTab === 'upcoming') {
      // If a date is locked by user, count only that date; otherwise count all future tasks
      return todosResponse.todos.filter((task) => {
        if (!task.date || task.completed) return false;
        const taskDate = String(task.date).slice(0, 10);
        return upcomingLocked && upcomingDate
          ? taskDate === upcomingDate
          : taskDate >= todayStr;
      }).length;
    } else if (activeTab === 'completed') {
      return todosResponse.todos.filter((task) => task.completed).length;
    }

    return todosResponse.todos.length;
  };

  const taskCount = getTaskCount();

  return (
    <div
      className={`main-container w-full min-h-screen relative mx-auto my-0 ${
        theme === 'light' ? 'bg-white' : 'bg-[#000]'
      }`}
    >
      <div
        className={`w-full min-h-screen relative ${
          theme === 'light' ? 'bg-white text-black' : 'bg-[#000]'
        }`}
      >
        <div className='flex w-full max-w-[600px] mx-auto flex-col gap-[20px] justify-center items-center flex-nowrap relative z-[1] mt-[20px] md:mt-[90px] px-4 md:px-0 pb-[80px] md:pb-[60px]'>
          {/* { Header Section } */}
          <div className='flex flex-col md:flex-row justify-between items-start md:items-center self-stretch shrink-0 flex-nowrap relative z-[2] gap-4'>
            {/* { Title + Mobile Toggle } */}
            <div className='flex w-full md:w-[334px] flex-col  md:gap-[4px] items-start shrink-0 flex-nowrap relative z-[3]'>
              <div className='flex flex-row md:flex-row gap-[8px] items-center md:items-center self-stretch shrink-0 flex-nowrap relative z-[4]'>
                <h1
                  className={`h-auto md:h-[38px] shrink-0 basis-auto font-sans text-[20px] md:text-[28px] font-bold leading-[28px] md:leading-[38px] tracking-[-0.40px] md:tracking-[-0.56px] relative text-left flex-1 ${
                    theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
                  }`}
                >
                  What's on Your Plan Today?
                </h1>
                {/* { Mobile Theme Toggle } */}
                <div
                  className={`flex md:hidden w-[72px] h-[40px] pt-[8px] pr-[8px] pb-[8px] pl-[8px] gap-[4px] justify-center items-center shrink-0 flex-nowrap rounded-[12px] border border-solid relative z-[5] ml-auto mt-8 ${
                    theme === 'light'
                      ? 'bg-white border-black'
                      : 'bg-[#0a0d12] border-black'
                  }`}
                >
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => setTheme('light')}
                    className={`w-[28px] h-[28px] p-0 hover:bg-[#0c4bca] rounded-[6px] ${
                      theme === 'light' ? 'bg-[#0c4bca]' : ''
                    }`}
                  >
                    <img
                      src='/images/sun.svg'
                      className={`w-[16px] h-[16px] ${
                        theme === 'light' ? 'filter brightness-0 invert' : ''
                      }`}
                    />
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => setTheme('dark')}
                    className='w-[28px] h-[28px] p-0 hover:bg-[#0c4bca] rounded-[6px]'
                  >
                    <img
                      src='/images/moon.svg'
                      className={`w-[16px] h-[16px] ${
                        theme === 'light' ? 'filter brightness-0' : ''
                      }`}
                    />
                  </Button>
                </div>
              </div>
              <p
                className={`h-auto shrink-0 basis-auto font-sans text-[14px] font-normal leading-[10px] tracking-[-0.28px] relative text-left ${
                  theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
                }`}
              >
                Your productivity starts now.
              </p>
            </div>

            {/* { Desktop Theme Toggle } */}
            <div
              className={`hidden md:flex w-[80px] h-[40px] pt-[8px] pr-[8px] pb-[8px] pl-[8px] gap-[8px] justify-center items-center shrink-0 flex-nowrap rounded-[12px] border border-solid relative z-[6] ${
                theme === 'light'
                  ? 'bg-white border-black'
                  : 'bg-[#0a0d12] border-black'
              }`}
            >
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setTheme('light')}
                className={`w-[32px] h-[32px] p-0 hover:bg-[#0c4bca] rounded-[6px] ${
                  theme === 'light' ? 'bg-[#0c4bca]' : ''
                }`}
              >
                <img
                  src='/images/sun.svg'
                  className={`w-[20px] h-[20px] ${
                    theme === 'light' ? 'filter brightness-0 invert' : ''
                  }`}
                />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setTheme('dark')}
                className='w-[32px] h-[32px] p-0 hover:bg-[#0c4bca] rounded-[6px]'
              >
                <img
                  src='/images/moon.svg'
                  className={`w-[20px] h-[20px] ${
                    theme === 'light' ? 'filter brightness-0' : ''
                  }`}
                />
              </Button>
            </div>
          </div>

          {/* { Search and Filter Section } */}
          <div className='flex gap-[12px] items-center self-stretch shrink-0 flex-nowrap relative z-[60]'>
            <div
              className={`flex flex-1 h-[48px] pt-[12px] pr-[16px] pb-[12px] pl-[16px] gap-[8px] items-center shrink-0 flex-nowrap rounded-[12px] border border-solid relative z-[8] ${
                theme === 'light'
                  ? 'bg-white border-black'
                  : 'bg-[#0a0d12] border-[#181d27]'
              }`}
            >
              <Search
                className={`w-[20px] h-[20px] shrink-0 ${
                  theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
                }`}
              />
              <Input
                placeholder='Search tasks...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-[14px] font-normal leading-[20px] tracking-[-0.28px] ${
                  theme === 'light'
                    ? 'text-black placeholder:text-[#98A2B3]'
                    : 'text-[#fdfdfd] placeholder:text-[#a4a7ae]'
                }`}
              />
            </div>
            <div className='relative'>
              <Button
                variant='outline'
                onClick={() => setIsPriorityOpen((v) => !v)}
                className={`w-[48px] md:w-auto h-[48px] px-[12px] gap-[6px] shrink-0 ${
                  theme === 'light'
                    ? 'bg-white border-black hover:bg-[#F2F4F7] text-black'
                    : 'bg-[#0a0d12] border-black hover:bg-[#181d27] text-white hover:text-[#fdfdfd]'
                }`}
              >
                <img
                  src='/images/filter-icon.svg'
                  alt='Filter'
                  className={`w-[20px] h-[20px] ${
                    theme === 'light' ? 'filter brightness-0' : ''
                  }`}
                />
                <span className='hidden md:block text-[14px] font-normal leading-[28px] tracking-[-0.28px]'>
                  Priority
                </span>
              </Button>
              {isPriorityOpen && (
                <div
                  className={`absolute right-0 mt-2 w-40 rounded-lg shadow-lg z-50 p-2 ${
                    theme === 'light'
                      ? 'bg-white border border-black'
                      : 'bg-black border border-[#181d27]'
                  }`}
                >
                  {['All', 'Low', 'Medium', 'High'].map((label) => {
                    const value = label.toUpperCase() as
                      | 'ALL'
                      | 'LOW'
                      | 'MEDIUM'
                      | 'HIGH';
                    const isActive = priorityFilter === value;
                    return (
                      <button
                        key={value}
                        onClick={() => {
                          setPriorityFilter(value);
                          setIsPriorityOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md text-[14px] ${
                          theme === 'light'
                            ? isActive
                              ? 'bg-[#F2F4F7] text-black'
                              : 'text-black hover:bg-[#F2F4F7]'
                            : isActive
                            ? 'bg-[#181d27] text-white'
                            : 'text-white hover:bg-[#181d27]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* { Tabs Section (Today / Upcoming / Completed) } */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className='w-full'
          >
            <TabsList
              className={`flex pt-[8px] pr-[8px] pb-[8px] pl-[8px] items-center self-stretch shrink-0 flex-nowrap rounded-[12px] border border-solid relative z-[19] h-auto p-0 ${
                theme === 'light'
                  ? 'bg-white border-black'
                  : 'bg-[#0a0d12] border-[#181d27]'
              }`}
            >
              <TabsTrigger
                value='today'
                className={`flex h-[36px] pt-[4px] pr-[12px] pb-[4px] pl-[12px] gap-[8px] justify-center items-center grow shrink-0 basis-0 flex-nowrap relative z-[20] text-[14px] font-[590] leading-[28px] tracking-[-0.28px] rounded-[12px] data-[state=active]:bg-[#0c4bca] data-[state=active]:text-[#fff] data-[state=inactive]:bg-transparent ${
                  theme === 'light'
                    ? 'data-[state=inactive]:text-black'
                    : 'data-[state=inactive]:text-[#fdfdfd]'
                }`}
              >
                Today
              </TabsTrigger>
              <TabsTrigger
                value='upcoming'
                className={`flex h-[36px] pt-[4px] pr-[12px] pb-[4px] pl-[12px] gap-[8px] justify-center items-center grow shrink-0 basis-0 flex-nowrap relative z-[22] text-[14px] font-normal leading-[28px] tracking-[-0.28px] rounded-[12px] data-[state=active]:bg-[#0c4bca] data-[state=active]:text-[#fff] data-[state=inactive]:bg-transparent ${
                  theme === 'light'
                    ? 'data-[state=inactive]:text-black'
                    : 'data-[state=inactive]:text-[#fdfdfd]'
                }`}
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value='completed'
                className={`flex h-[36px] pt-[4px] pr-[12px] pb-[4px] pl-[12px] gap-[8px] justify-center items-center grow shrink-0 basis-0 flex-nowrap relative z-[24] text-[14px] font-normal leading-[28px] tracking-[-0.28px] rounded-[12px] data-[state=active]:bg-[#0c4bca] data-[state=active]:text-[#fff] data-[state=inactive]:bg-transparent ${
                  theme === 'light'
                    ? 'data-[state=inactive]:text-black'
                    : 'data-[state=inactive]:text-[#fdfdfd]'
                }`}
              >
                Completed
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* { Today + Counter Section } */}
          <div className='flex justify-between items-center self-stretch shrink-0 flex-nowrap relative z-[25] gap-[8px]'>
            <div className='flex items-center gap-[8px]'>
              <span
                className={`h-auto md:h-[38px] shrink-0 basis-auto font-sans text-[20px] md:text-[28px] font-bold leading-[28px] md:leading-[38px] tracking-[-0.40px] md:tracking-[-0.56px] relative text-left ${
                  theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
                }`}
              >
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </span>
              <Badge
                variant='secondary'
                className={`${
                  theme === 'light'
                    ? 'bg-[#F2F4F7] text-black hover:bg-[#F2F4F7] border border-black'
                    : 'bg-[#181d27] text-[#fdfdfd] hover:bg-[#181d27] border border-[#181d27]'
                } text-[12px] font-[590] leading-[24px] px-[12px] py-[2px] rounded-[100px]`}
              >
                {taskCount} Item{taskCount !== 1 ? 's' : ''}
              </Badge>
            </div>

            {/* { Today Navigation Calendar - Only show for Upcoming tab } */}
            {activeTab === 'upcoming' && (
              <TodayNavigationCalendar
                currentDate={
                  upcomingLocked && upcomingDate
                    ? upcomingDate
                    : toYmd(new Date())
                }
                onDateChange={(date) => {
                  setUpcomingDate(date);
                  setUpcomingLocked(true);
                }}
                theme={theme}
              />
            )}
          </div>

          {/* { Date Section } */}
          <div className='flex justify-start items-center self-stretch shrink-0 flex-nowrap relative z-[26]'>
            <span
              className={`h-auto shrink-0 basis-auto font-sans text-[14px] font-normal leading-[20px] tracking-[-0.28px] relative text-left ${
                theme === 'light' ? 'text-[#667085]' : 'text-[#a4a7ae]'
              }`}
            >
              {new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          {/* { Upcoming Horizontal Calendar } */}
          {activeTab === 'upcoming' && (
            <div className='w-full mt-2'>
              <UpcomingCalendar
                selectedDate={
                  upcomingLocked && upcomingDate
                    ? upcomingDate
                    : toYmd(new Date())
                }
                onSelect={(d) => {
                  setUpcomingDate(d);
                  setUpcomingLocked(true);
                }}
                theme={theme}
              />
            </div>
          )}

          {/* { Task List } */}
          <div className='w-full'>
            <TaskList
              theme={theme}
              filters={{
                activeTab,
                upcomingDate,
                upcomingLocked,
                searchTerm,
                priority: priorityFilter,
              }}
            />
          </div>

          {/* { Add Task Button } */}
          {activeTab !== 'completed' && (
            <div className='w-full flex justify-center relative z-10'>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Add Task button clicked');
                  setIsAddTaskModalOpen(true);
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Add Task button touched');
                  setIsAddTaskModalOpen(true);
                }}
                className={`w-full md:w-[300px] flex items-center justify-center gap-2 px-6 py-3 rounded-[12px] font-medium touch-manipulation select-none cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[#0c4bca] hover:bg-[#0a3ba8] active:bg-[#0a3ba8] text-white'
                    : 'bg-[#0c4bca] hover:bg-[#0a3ba8] active:bg-[#0a3ba8] text-white'
                }`}
                style={{
                  minHeight: '48px',
                  WebkitTapHighlightColor: 'transparent',
                  WebkitUserSelect: 'none',
                  userSelect: 'none',
                }}
              >
                <img src='/images/plus.svg' alt='Add' className='w-5 h-5' />
                Add Task
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* { Add Task Modal } */}
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        theme={theme}
      />
    </div>
  );
}
