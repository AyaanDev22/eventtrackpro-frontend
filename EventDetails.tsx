import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Event } from '../../types';

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [registrationCount, setRegistrationCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      if (!id) return;
      try {
        // Fetch event details
        const res = await fetch(`https://eventtrackpro-xi.vercel.app/event_details/${id}`);
        const data = await res.json();
        if (res.ok) setEvent(data.event_detail);
        else setEvent(null);

        // Fetch registration count
        const countRes = await fetch(`https://eventtrackpro-xi.vercel.app/event/${id}/registrations/count`);
        const countData = await countRes.json();
        if (countRes.ok) setRegistrationCount(countData.count || 0);
      } catch (err) {
        console.error('Failed to fetch event details or registration count:', err);
        setEvent(null);
        setRegistrationCount(0);
      }
      setLoading(false);
    };

    fetchEventDetails();
  }, [id]);

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!event) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold">Event not found</h2>
      <Link to="/" className="text-indigo-600 hover:underline mt-4 inline-block">Back to home</Link>
    </div>
  );

  const seatsLeft = event.maxCapacity - registrationCount;
  const isFull = seatsLeft <= 0;
  const deadlineDate = new Date(event.deadline);
  const deadlinePassed = deadlineDate < new Date();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-600 mb-8 transition-colors">
        <ArrowLeft size={20} /> Back to Events
      </Link>

      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100">
        <div className="h-96 relative">
          <img src={event.imgUrl} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{event.title}</h1>
            <div className="flex flex-wrap gap-4 text-white/90">
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full">
                <Calendar size={18} />
                <span>{new Date(event.date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full">
                <Clock size={18} />
                <span>{event.time}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 p-8 lg:p-12">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-4 text-slate-900">About the Event</h2>
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                {event.description}
              </div>
            </section>

            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ShieldCheck className="text-indigo-600" /> Event Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col">
                  <span className="text-slate-400">Venue</span>
                  <span className="font-medium text-slate-700">{event.venue}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-400">Capacity</span>
                  <span className="font-medium text-slate-700">{event.maxCapacity} seats</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-400">Registration Deadline</span>
                  <span className="font-medium text-slate-700">{deadlineDate.toLocaleDateString()}</span>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="sticky top-24">
              <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-indigo-100 border border-indigo-50">
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-500 text-sm">Availability</span>
                    <span className="font-bold text-indigo-600">{seatsLeft > 0 ? seatsLeft : 0} left</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full transition-all duration-1000" 
                      style={{ width: `${((event.maxCapacity - seatsLeft) / event.maxCapacity) * 100}%` }}
                    />
                  </div>
                </div>

                {isFull || deadlinePassed ? (
                  <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-medium">
                    {isFull ? 'Sorry, this event is fully booked.' : 'Registration has closed for this event.'}
                  </div>
                ) : (
                  <Link 
                    to={`/register/${event._id}`}
                    className="block w-full text-center bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                  >
                    Register Now
                  </Link>
                )}
                <p className="mt-4 text-xs text-center text-slate-400 px-4">
                  By registering, you agree to our code of conduct and privacy policy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
