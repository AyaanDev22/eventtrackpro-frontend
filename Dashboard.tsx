import React, { useState, useEffect } from 'react';
import { Users, Calendar, CheckCircle, TrendingUp, Sparkles } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { geminiService } from '../../services/geminiService';
import { Event, Registration, AttendanceStatus } from '../../types';

export default function Dashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [insight, setInsight] = useState('Analyzing your data...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        // Events
        const evRes = await fetch('/event');
        const evData = await evRes.json();
        const evs: Event[] = (evData.event || []).map((e: any) => ({
          ...e,
          id: e._id,
        }));

        // Registrations
        const regRes = await fetch('http://10.10.10.24:5000/event_registration_count');
        const regData = await regRes.json();
        const regs: Registration[] = (regData.registration || []).map((r: any) => ({
          ...r,
          id: r._id,
        }));

        setEvents(evs);
        setRegistrations(regs);

        // AI Insight
        if (evs.length > 0) {
          const topEvent = evs[0];
          const eventRegs = regs.filter(r => r.eventId === topEvent.id);
          const present = eventRegs.filter(
            r => r.attendanceStatus === AttendanceStatus.PRESENT
          ).length;

          const aiText = await geminiService.analyzeAttendance(
            topEvent.title,
            eventRegs.length,
            present
          );
          setInsight(aiText);
        } else {
          setInsight('Create your first event to see AI insights!');
        }
      } catch (err) {
        console.error(err);
        setInsight('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalAttendance = registrations.filter(
    r => r.attendanceStatus === AttendanceStatus.PRESENT
  ).length;

  const stats = [
    {
      label: 'Total Events',
      value: events.length,
      icon: Calendar,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Total Registrations',
      value: registrations.length,
      icon: Users,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      label: 'Total Attendance',
      value: totalAttendance,
      icon: CheckCircle,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Avg. Attendance Rate',
      value: registrations.length
        ? `${Math.round((totalAttendance / registrations.length) * 100)}%`
        : '0%',
      icon: TrendingUp,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
  ];

  const eventChartData = events.slice(0, 5).map(e => {
    const evRegs = registrations.filter(r => r.eventId === e.id);
    return {
      name: e.title.length > 15 ? e.title.slice(0, 15) + '...' : e.title,
      registrations: evRegs.length,
      attendance: evRegs.filter(
        r => r.attendanceStatus === AttendanceStatus.PRESENT
      ).length,
    };
  });

  const presentCount = totalAttendance;
  const pendingCount = registrations.filter(
    r => r.attendanceStatus === AttendanceStatus.PENDING
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">
            Monitor your event registrations and attendance trends.
          </p>
        </div>

        {/* AI Insight Box (same UI as first) */}
        <div className="bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 p-4 rounded-2xl flex items-start gap-3 max-w-md">
          <Sparkles className="text-indigo-600 mt-1" size={20} />
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase block mb-1">
              AI Attendance Insight
            </span>
            <p className="text-sm text-indigo-900 font-medium italic">
              {loading ? 'Loading...' : `"${insight}"`}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4"
          >
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Recent Events Performance</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="registrations" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="attendance" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Status Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Present', value: presentCount },
                    { name: 'Pending', value: pendingCount },
                  ]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f1f5f9" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
