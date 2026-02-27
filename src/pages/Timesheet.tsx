import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { Calendar, Clock } from 'lucide-react';

export const Timesheet = () => {
  const [timesheetData, setTimesheetData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    setStartDate(lastWeek.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      loadTimesheet();
    }
  }, [startDate, endDate]);

  const loadTimesheet = async () => {
    try {
      const data = await api.timesheet.getMine({ startDate, endDate });
      setTimesheetData(data);
    } catch (error) {
      console.error('Failed to load timesheet:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading timesheet...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Timesheet</h1>
        <p className="text-gray-600 mt-1">Track your work hours</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-blue-600 mb-1">
              <Clock className="w-5 h-5" />
              <span className="text-sm font-medium">Total Hours</span>
            </div>
            <p className="text-3xl font-bold text-blue-900">{timesheetData?.totalHours || 0}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-green-600 mb-1">
              <Calendar className="w-5 h-5" />
              <span className="text-sm font-medium">Days Worked</span>
            </div>
            <p className="text-3xl font-bold text-green-900">{timesheetData?.daysWorked || 0}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {timesheetData?.timesheet?.map((day: any) => (
          <div key={day.date} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {new Date(day.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </h3>
              <span className="text-sm font-medium text-gray-600">{day.totalHours}h</span>
            </div>
            <div className="space-y-2">
              {day.tasks?.map((task: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{task.subtaskTitle}</p>
                    <p className="text-sm text-gray-600">
                      {task.taskTitle} • {task.boardTitle}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-gray-700">{task.hoursWorked}h</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {timesheetData?.timesheet?.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No work logged</h3>
          <p className="text-gray-600">No work hours found for the selected date range</p>
        </div>
      )}
    </Layout>
  );
};
