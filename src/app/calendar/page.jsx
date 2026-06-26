'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import Cookies from 'js-cookie';
import api from '@/lib/api';

export default function CalendarPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) { router.push('/'); return; }
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/api/lessons/upcoming-tasks');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Завдання для вибраної дати
  const tasksForSelectedDate = tasks.filter((task) => {
    if (!task.dueDate) return false;
    const due = new Date(task.dueDate);
    return (
      due.getDate() === selectedDate.getDate() &&
      due.getMonth() === selectedDate.getMonth() &&
      due.getFullYear() === selectedDate.getFullYear()
    );
  });

  // Дати з завданнями для підсвічування
  const taskDates = tasks
    .filter((t) => t.dueDate)
    .map((t) => new Date(t.dueDate).toDateString());

  const tileClassName = ({ date }) => {
    if (taskDates.includes(date.toDateString())) {
      return 'has-task';
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-4">
        <button onClick={() => router.push('/dashboard')} className="text-gray-500 hover:text-gray-700">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-800">Calendar</h1>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Календар */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <style>{`
            .react-calendar__month-view__days__day--weekend { color: #93c5fd !important; }
            .react-calendar__month-view__weekdays { color: #93c5fd !important; }
            .react-calendar__month-view__days__day { color: #111827 !important; }
            .react-calendar__navigation button { color: #93c5fd !important; }
            .has-task { background-color: #dbeafe !important; border-radius: 50%; font-weight: bold; color: #2563eb; }
            .react-calendar { border: none; width: 100%; font-family: inherit; }
            .react-calendar__tile--active { background: #2563eb !important; border-radius: 50%; }
            .react-calendar__tile:hover { background: #f3f4f6; border-radius: 50%; }
            .react-calendar__tile { border-radius: 50%; aspect-ratio: 1; }
            `}</style>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              tileClassName={tileClassName}
            />
          </div>

          {/* Завдання для вибраного дня */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-4">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>

            {tasksForSelectedDate.length === 0 ? (
              <p className="text-gray-400 text-sm">No tasks due on this day</p>
            ) : (
              <div className="space-y-3">
                {tasksForSelectedDate.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => router.push(`/lesson/${task.classroomId}/${task.id}`)}
                    className="border border-gray-100 rounded-lg p-3 hover:shadow-sm cursor-pointer hover:border-blue-200 transition-all"
                  >
                    <p className="font-medium text-gray-800 text-sm">{task.title}</p>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{task.content}</p>
                    {task.maxScore && (
                      <p className="text-blue-600 text-xs mt-2">Max score: {task.maxScore}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Всі майбутні завдання */}
            <div className="mt-6 border-t pt-4">
              <h4 className="text-sm font-medium text-gray-600 mb-3">All upcoming tasks</h4>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.dueDate && new Date(t.dueDate) >= new Date())
                  .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                  .map((task) => (
                    <div
                      key={task.id}
                      onClick={() => router.push(`/lesson/${task.classroomId}/${task.id}`)}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 truncate">{task.title}</p>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}