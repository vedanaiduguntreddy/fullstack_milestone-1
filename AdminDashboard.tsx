import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  BarChart3, 
  Users, 
  Calendar, 
  Search, 
  Save, 
  X, 
  TrendingUp,
  Inbox,
  AlertCircle
} from 'lucide-react';
import { Event, EventStats } from '../types.ts';

interface AdminDashboardProps {
  events: Event[];
  onRefresh: () => void;
}

export default function AdminDashboard({ events, onRefresh }: AdminDashboardProps) {
  const [activeView, setActiveView] = useState<'manage' | 'stats'>('manage');
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [stats, setStats] = useState<EventStats[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (activeView === 'stats') {
      fetchStats();
    }
  }, [activeView, events]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event? This will also remove all registrations.')) return;
    try {
      await fetch(`/api/events/${id}`, { method: 'DELETE' });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    const method = editingEvent.id ? 'PUT' : 'POST';
    const url = editingEvent.id ? `/api/events/${editingEvent.id}` : '/api/events';

    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingEvent)
      });
      setEditingEvent(null);
      setIsAdding(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Sidebar/Topnav */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-primary">Admin Console</h1>
          <p className="text-gray-500 font-medium">System operational. Managing {events.length} active events.</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-2xl border border-gray-200">
          <button 
            onClick={() => setActiveView('manage')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeView === 'manage' ? 'bg-brand-primary text-white shadow-md' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Calendar size={18} /> Manage
          </button>
          <button 
            onClick={() => setActiveView('stats')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeView === 'stats' ? 'bg-brand-primary text-white shadow-md' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <BarChart3 size={18} /> Analytics
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeView === 'manage' ? (
          <motion.div
            key="manage"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="flex justify-between items-center mb-6 gap-4">
              <div className="relative flex-grow max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Quick search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                />
              </div>
              <button 
                onClick={() => {
                  setEditingEvent({ title: '', description: '', date: '', department: '', type: 'Workshop', location: '', capacity: 100 });
                  setIsAdding(true);
                }}
                className="flex items-center gap-2 bg-brand-accent text-white px-6 py-3 rounded-xl font-bold hover:bg-opacity-90 active:scale-95 transition-all shadow-lg"
              >
                <Plus size={20} /> New Event
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Event Detail</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden md:table-cell">Dept / Type</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden lg:table-cell">Date</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEvents.map(event => (
                    <tr key={event.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <p className="font-bold text-gray-900 group-hover:text-brand-accent transition-colors">{event.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{event.location}</p>
                      </td>
                      <td className="px-6 py-5 hidden md:table-cell">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-gray-600">{event.department}</span>
                          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">{event.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 hidden lg:table-cell">
                        <p className="text-sm font-medium text-gray-600">{new Date(event.date).toLocaleDateString()}</p>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setEditingEvent(event)}
                            className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(event.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredEvents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center">
                        <Inbox className="mx-auto text-gray-200 mb-4" size={48} />
                        <p className="text-gray-400 font-medium">No projects matching your search.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="stats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid md:grid-cols-2 gap-8"
          >
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
                <TrendingUp size={24} className="text-green-500" /> Registration Velocity
              </h3>
              <div className="space-y-8">
                {stats.map(stat => (
                  <div key={stat.title}>
                    <div className="flex justify-between items-end mb-2">
                      <p className="font-bold text-gray-900 leading-tight">{stat.title}</p>
                      <p className="text-sm font-mono font-bold text-brand-accent">{stat.count} <span className="text-gray-300">/ {stat.capacity}</span></p>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((stat.count / stat.capacity) * 100, 100)}%` }}
                        className={`h-full rounded-full ${
                          stat.count >= stat.capacity ? 'bg-red-400' : 'bg-brand-accent shadow-[0_0_8px_rgba(59,130,246,0.5)]'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-brand-primary p-8 rounded-3xl text-white shadow-xl">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
                  <Users size={24} />
                </div>
                <h4 className="text-white/60 text-sm font-bold uppercase tracking-widest mb-1">Total Registrations</h4>
                <p className="text-5xl font-extrabold">{stats.reduce((acc, s) => acc + s.count, 0)}</p>
                <div className="mt-4 flex items-center gap-2 text-green-400 text-sm font-bold">
                  <TrendingUp size={16} /> +12% from last week
                </div>
              </div>
              
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex-grow">
                <h3 className="text-lg font-bold mb-4">Quick Alerts</h3>
                <div className="space-y-4">
                  {stats.filter(s => s.count >= s.capacity * 0.9).map(s => (
                    <div key={s.title} className="flex gap-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                      <AlertCircle className="text-orange-500 shrink-0" size={20} />
                      <p className="text-sm text-orange-800 font-medium">
                        <span className="font-bold">{s.title}</span> is almost at full capacity ({s.count}/{s.capacity}).
                      </p>
                    </div>
                  ))}
                  {stats.length === 0 && <p className="text-gray-400 italic text-sm">No alerts at this time.</p>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {editingEvent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingEvent(null)}
              className="absolute inset-0 bg-brand-primary/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-bold">{editingEvent.id ? 'Edit Event' : 'Create New Event'}</h3>
                  <button type="button" onClick={() => setEditingEvent(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Event Title</label>
                    <input 
                      required
                      value={editingEvent.title}
                      onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</label>
                    <textarea 
                      required
                      rows={3}
                      value={editingEvent.description}
                      onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Date</label>
                    <input 
                      required
                      type="date"
                      value={editingEvent.date}
                      onChange={(e) => setEditingEvent({...editingEvent, date: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Department</label>
                    <input 
                      required
                      value={editingEvent.department}
                      onChange={(e) => setEditingEvent({...editingEvent, department: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Location</label>
                    <input 
                      required
                      value={editingEvent.location}
                      onChange={(e) => setEditingEvent({...editingEvent, location: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Capacity</label>
                    <input 
                      required
                      type="number"
                      value={editingEvent.capacity}
                      onChange={(e) => setEditingEvent({...editingEvent, capacity: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent transition-all"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-8">
                  <button 
                    type="submit"
                    className="flex-grow flex items-center justify-center gap-2 bg-brand-accent text-white py-4 rounded-2xl font-bold hover:bg-opacity-90 active:scale-98 transition-all shadow-lg"
                  >
                    <Save size={20} /> {editingEvent.id ? 'Save Changes' : 'Publish Event'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
