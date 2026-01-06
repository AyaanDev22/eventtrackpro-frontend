import React, { useState, useEffect } from 'react';
import { Download, Search, Mail, Phone, CheckCircle, Clock } from 'lucide-react';
import { Registration, AttendanceStatus } from '../../types';

export default function ParticipantList() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch all registrations from backend
  useEffect(() => {
    fetch('https://eventtrackpro-xi.vercel.app/') // backend GET route
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        // data is an object { registrations: [...] }
        setRegistrations(data.registrations || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch registrations:', err);
        setLoading(false);
      });
  }, []);


  // Export registrations to CSV
  const exportToCSV = () => {
    if (!registrations.length) return;

    const headers = ['ID', 'Name', 'Email', 'Phone', 'Organization', 'Status', 'Registered At'];
    const rows = registrations.map(r => [
      r._id,
      r.name,
      r.email,
      r.phone,
      r.organization || 'N/A',
      r.attendanceStatus || 'Pending',
      new Date(r.createdAt).toLocaleString()
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `all_registrations.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter registrations based on search term
  const filtered = registrations.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <p className="text-center py-20">Loading registrations...</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">All Registrations</h1>
          <p className="text-slate-500">Total participants: {registrations.length}</p>
        </div>
        <button
          onClick={exportToCSV}
          className="bg-white text-slate-900 border border-slate-200 px-6 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
        >
          <Download size={20} /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-50 bg-slate-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Participant</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Organization</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Registration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(reg => (
                <tr key={reg._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                        {reg.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{reg.name}</span>
                        <span className="text-xs text-slate-400">ID: {reg._id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-sm text-slate-600">
                      <span className="flex items-center gap-1"><Mail size={14} className="text-slate-400" /> {reg.email}</span>
                      <span className="flex items-center gap-1"><Phone size={14} className="text-slate-400" /> {reg.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{reg.organization || '—'}</td>
                  <td className="px-6 py-4">
                    {reg.attendanceStatus === "PRESENT" ? (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold">
                        <CheckCircle size={14} /> Checked In
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold">
                        <Clock size={14} /> Pending
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">{new Date(reg.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400">
                    No participants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
