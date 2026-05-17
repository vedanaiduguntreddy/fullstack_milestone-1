import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Calendar, MapPin, Tag, CheckCircle, Info, ChevronLeft, User } from 'lucide-react';
import { Event, Registration } from '../types.ts';

interface StudentDashboardProps {
  events: Event[];
  onRefresh: () => void;
}

export default function StudentDashboard({ events, onRefresh }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'browse' | 'my-events'>('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [registeringEvent, setRegisteringEvent] = useState<Event | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [studentName, setStudentName] = useState('');

  const departments = ['All', ...new Set(events.map(e => e.department))];

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         e.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || e.department === filterDept;
    return matchesSearch && matchesDept;
  });

  const fetchMyRegistrations = async () => {
    if (!studentEmail) return;
    try {
      const res = await fetch(`/api/registrations/${studentEmail}`);
      const data = await res.json();
      setMyRegistrations(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'my-events' && studentEmail) {
      fetchMyRegistrations();
    }
  }, [activeTab, studentEmail]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registeringEvent) return;
    setLoading(true);

    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: registeringEvent.id,
          studentName,
          studentEmail
        })
      });

      if (res.ok) {
        alert('Successfully registered!');
        setRegisteringEvent(null);
        onRefresh();
        fetchMyRegistrations();
      } else {
        const err = await res.json();
        alert(err.error || 'Registration failed');
      }
    } catch (err) {
      alert('Error registering');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Tabs */}
      <div className="flex border-b border-gray-200 mb-8">
        <button 
          onClick={() => setActiveTab('browse')}
          className={`pb-4 px-6 text-sm font-semibold transition-all relative ${
            activeTab === 'browse' ? 'text-brand-accent' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Browse Events
          {activeTab === 'browse' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab('my-events')}
          className={`pb-4 px-6 text-sm font-semibold transition-all relative ${
            activeTab === 'my-events' ? 'text-brand-accent' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          My Registrations
          {activeTab === 'my-events' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent" />
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'browse' ? (
          <motion.div
            key="browse"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
          >
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text"
                  placeholder="Search events, workshops, seminars..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none transition-all shadow-sm"
                />
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <select 
                    value={filterDept}
                    onChange={(e) => setFilterDept(e.target.value)}
                    className="pl-9 pr-6 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none transition-all shadow-sm appearance-none cursor-pointer text-sm font-medium"
                  >
                    {departments.map(d => <option key={d} value={d}>{d} Dept</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Event Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map(event => (
                <motion.div 
                  key={event.id}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
                >
                  <div className="p-6 flex-grow">
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider rounded-md">
                        {event.department}
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {event.type}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-brand-primary mb-2 leading-snug">{event.title}</h3>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2">{event.description}</p>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-gray-400">
                        <Calendar size={16} />
                        <span className="text-xs font-medium">{new Date(event.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-400">
                        <MapPin size={16} />
                        <span className="text-xs font-medium">{event.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-900">{event.capacity} Spots Available</span>
                    <button 
                      onClick={() => setRegisteringEvent(event)}
                      className="text-sm font-bold text-brand-accent hover:text-blue-700 transition-colors"
                    >
                      Register Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="my-events"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            {/* My Registrations View */}
            {!studentEmail ? (
              <div className="max-w-md mx-auto text-center py-20">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-brand-accent mx-auto mb-6">
                  <User size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-4">View Your Schedule</h3>
                <p className="text-gray-500 mb-8">Enter the email you used to register to see your upcoming events.</p>
                <div className="flex gap-2">
                  <input 
                    type="email"
                    placeholder="yourname@college.edu"
                    className="flex-grow px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setStudentEmail((e.target as HTMLInputElement).value);
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      const input = (e.currentTarget.previousSibling as HTMLInputElement);
                      setStudentEmail(input.value);
                    }}
                    className="bg-brand-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-opacity-90 active:scale-95 transition-all shadow-md"
                  >
                    View
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Hello, {myRegistrations[0]?.studentName || studentEmail.split('@')[0]}!</h2>
                    <p className="text-gray-500">You have {myRegistrations.length} active registrations.</p>
                  </div>
                  <button 
                    onClick={() => setStudentEmail('')}
                    className="text-sm text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-2"
                  >
                    <ChevronLeft size={16} /> Use different email
                  </button>
                </div>

                <div className="space-y-4">
                  {myRegistrations.map(reg => (
                    <motion.div 
                      key={reg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm"
                    >
                      <div className="flex items-center gap-6 w-full">
                        <div className="w-14 h-14 bg-brand-accent/10 rounded-xl flex items-center justify-center text-brand-accent shrink-0">
                          <Calendar size={28} />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{reg.event?.title}</h4>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <MapPin size={12} /> {reg.event?.location}
                            </span>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Tag size={12} /> {reg.event?.department}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                        <div className="text-right">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Registered on</p>
                          <p className="text-sm font-medium">{new Date(reg.timestamp).toLocaleDateString()}</p>
                        </div>
                        <div className="w-10 h-10 bg-green-50 text-green-500 rounded-full flex items-center justify-center">
                          <CheckCircle size={20} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {myRegistrations.length === 0 && (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                      <Info className="mx-auto text-gray-300 mb-4" size={48} />
                      <p className="text-gray-400 font-medium font-mono uppercase text-xs tracking-widest">No active registrations found</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Registration Modal */}
      <AnimatePresence>
        {registeringEvent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRegisteringEvent(null)}
              className="absolute inset-0 bg-brand-primary/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-2xl font-bold mb-2">Event Registration</h3>
                <p className="text-gray-500 mb-8">You're registering for <span className="text-brand-accent font-bold">{registeringEvent.title}</span>.</p>
                
                <form onSubmit={handleRegister} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Full Name</label>
                    <input 
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
                    <input 
                      required
                      type="email"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="john@campus.edu"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button 
                      type="button"
                      onClick={() => setRegisteringEvent(null)}
                      className="flex-grow px-6 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex-[2] px-6 py-4 bg-brand-accent text-white rounded-2xl font-bold hover:bg-opacity-90 active:scale-98 transition-all shadow-lg disabled:opacity-50"
                    >
                      {loading ? 'Processing...' : 'Confirm Registration'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
