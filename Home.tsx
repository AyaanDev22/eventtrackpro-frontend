import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://eventtrackpro-xi.vercel.app/',{method:"GET"});
      const data = await res.json();
      const eventsArray = data.event || [];

      const eventsWithCount = await Promise.all(
        eventsArray.map(async (event) => {
          try {
            const countRes = await fetch(
              `https://eventtrackpro-xi.vercel.app/event/${event._id}/registrations/count`
            );
            const countData = await countRes.json();
            return {
              ...event,
              registrationCount: countData.count
            };
          } catch (error) {
            return {
              ...event,
              registrationCount: 0
            };
          }
        })
      );

      setEvents(
        eventsWithCount.sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )
      );
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(e =>
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.venue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEventClick = (eventId) => {
    // In your actual app, use: navigate(`/event/${eventId}`)
    console.log('Navigate to event:', eventId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-4">
          Discover & Join <span className="text-indigo-600">Incredible Events</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Explore workshops, conferences, and meetups. Reserve your spot in seconds.
        </p>
      </div>

      <div className="relative max-w-xl mx-auto mb-16">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search events or venues..."
          className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-center text-slate-500 py-20">Loading events...</p>
      ) : filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map(event => {
            const isFull = (event.registrationCount || 0) >= event.maxCapacity;
            const deadlinePassed = event.deadline && new Date(event.deadline) < new Date();

            return (
              <div 
                key={event._id} 
                onClick={() => handleEventClick(event._id)}
                className="group bg-white rounded-3xl overflow-hidden shadow-sm border hover:shadow-xl transition-all flex flex-col h-full cursor-pointer"
              >
                <div className="relative h-48 bg-slate-200 overflow-hidden">
                  <img 
                    src={event.imgUrl} 
                    alt={event.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-bold text-indigo-600 shadow-sm">
                      {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{event.title}</h3>
                  <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-grow">{event.description}</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={16} className="text-indigo-500" />
                      <span>{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Users size={16} className="text-indigo-500" />
                      <span>{event.registrationCount || 0} / {event.maxCapacity} Registered</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-auto">
                    {isFull || deadlinePassed ? (
                      <span className="text-sm font-semibold text-red-500 bg-red-50 px-3 py-1 rounded-full">
                        {isFull ? 'Sold Out' : 'Registration Closed'}
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                        Join Now
                      </span>
                    )}
                    <Link to={`/event/${event._id}`} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <ArrowRight size={20} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
          <h3 className="text-xl font-medium text-slate-500">No events found matching your search.</h3>
        </div>
      )}
    </div>
  );
}