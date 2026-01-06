import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Sparkles, Loader2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EventManagement() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    _id: '',
    title: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    deadline: '',
    maxCapacity: 50,
    image: null,
    imagePreview: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://10.10.10.24:5000/event');
      const data = await res.json();
      const eventsArray = data.event || [];

      const eventsWithCount = await Promise.all(
        eventsArray.map(async (event) => {
          try {
            const countRes = await fetch(
              `http://10.10.10.24:5000/event/${event._id}/registrations/count`
            );
            const countData = await countRes.json();
            return {
              ...event,
              registrationCount: countData.count
            };
          } catch {
            return { ...event, registrationCount: 0 };
          }
        })
      );

      setEvents(eventsWithCount);
    } catch (error) {
      console.error('Error loading events', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (event) => {
    if (event) {
      setFormData({
        _id: event._id,
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time || '',
        venue: event.venue,
        deadline: event.deadline || '',
        maxCapacity: event.maxCapacity || 50,
        image: null,
        imagePreview: event.image || ''
      });
    } else {
      setFormData({
        _id: '',
        title: '',
        description: '',
        date: '',
        time: '',
        venue: '',
        deadline: '',
        maxCapacity: 50,
        image: null,
        imagePreview: ''
      });
    }
    setIsModalOpen(true);
  };

const handleSave = async () => {
  if (!formData.title || !formData.venue) {
    alert('Title and Venue are required');
    return;
  }

  try {
    const url = formData._id
      ? `https://eventtrackpro-xi.vercel.app/edit/${formData._id}` // edit
      : 'https://eventtrackpro-xi.vercel.app/create';             // create
    const method = formData._id ? 'PUT' : 'POST';

    const body = new FormData();

    // Append all fields safely
    body.append('title', formData.title);
    body.append('venue', formData.venue);
    body.append('description', formData.description);
    body.append('date', formData.date);
    body.append('time', formData.time);
    body.append('deadline', formData.deadline);
    body.append('maxCapacity', String(formData.maxCapacity));

    // Append image if exists
    if (formData.image) {
      body.append('image', formData.image);
    }

    const res = await fetch(url, { method, body });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to save event');
    }

    setIsModalOpen(false);
    loadEvents(); // refresh events list
  } catch (err: any) {
    console.error('Save Event Error:', err);
    alert(`Something went wrong while saving the event: ${err.message}`);
  }
};


 

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      const res = await fetch(`https://eventtrackpro-xi.vercel.app/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete event');
      setEvents(events.filter(event => event._id !== id));
    } catch (err) {
      console.error(err);
      alert('Something went wrong while deleting the event.');
    }
  };

  const filteredEvents = events.filter(
    e =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Event Management</h1>
          <p className="text-slate-500">Create and manage your events easily.</p>
        </div>
        <button
          onClick={() => handleOpenModal(null)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
        >
          <Plus size={20} /> Create New Event
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mb-6">
        <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search events..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Event Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-500">Loading events...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Event Details</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Venue</th>
                  <th className="px-6 py-4">Registrations</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400">
                      No events found.
                    </td>
                  </tr>
                )}
                {filteredEvents.map(event => (
                  <tr key={event._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{event.title}</span>
                        <span className="text-xs text-slate-400">ID: {event._id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-sm text-slate-600">
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                        <span className="font-medium text-indigo-600">{event.time || 'No time set'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{event.venue}</td>
                    <td className="px-6 py-4 flex items-center">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">
                        {event.registrationCount || 0} / {event.maxCapacity}
                      </span>
                      <Link
                        className="text-sm font-medium text-indigo-600 ml-5"
                        to={`/admin/events/participants`}
                      >
                        View List
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(event)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{formData._id ? 'Edit Event' : 'Create Event'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <input
                required
                placeholder="Event Title"
                className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
              <input
                required
                placeholder="Venue"
                className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.venue}
                onChange={e => setFormData({ ...formData, venue: e.target.value })}
              />

              {/* Image Upload */}
              <div className="flex flex-col">
                {formData.imagePreview && (
                  <img
                    src={formData.imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-xl mb-2"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files[0];
                    if (file) {
                      setFormData({
                        ...formData,
                        image: file,
                        imagePreview: URL.createObjectURL(file)
                      });
                    }
                  }}
                  className="hidden"
                  id="event-image-input"
                />
                <label
                  htmlFor="event-image-input"
                  className="cursor-pointer text-indigo-600 text-sm font-medium hover:text-indigo-700"
                >
                  {formData.image ? 'Change Image' : 'Upload Image'}
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1 ml-1">Event Date</label>
                  <input
                    type="date"
                    required
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 ml-1">Event Time</label>
                  <input
                    type="time"
                    required
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.time}
                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                  />
                </div>
              </div>

              <textarea
                required
                placeholder="Description"
                rows={4}
                className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1 ml-1">Max Capacity</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="Max Capacity"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.maxCapacity}
                    onChange={e => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 ml-1">Registration Deadline</label>
                  <input
                    type="date"
                    placeholder="Deadline"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.deadline}
                    onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg shadow-indigo-100"
                >
                  Save Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
