import React from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
//import WeeklySchedule from '../../components/Dashboard/lecturer/WeeklySchedule';
import TodaySummary from '../../components/Dashboard/lecturer/TodaySummary';
import ScheduleGrid from '../../components/Dashboard/lecturer/ScheduleGrid';
import Header from '../../pages/Lecturer/Header';

const ScheduleDashboard = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6">
        <Header />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2">
            <ScheduleGrid />

          </div>
          {/* <WeeklySchedule /> */}
          <TodaySummary />
        </div>
      </main>
    </div>
  );
};

export default ScheduleDashboard;
