/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  LayoutDashboard, 
  User, 
  Plus, 
  Search, 
  Filter, 
  LogOut, 
  Bell,
  Settings,
  ChevronRight,
  MapPin,
  Clock,
  Briefcase
} from 'lucide-react';
import { Event, Registration, EventStats } from './types.ts';

// Views
import StudentDashboard from './components/StudentDashboard.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import LandingPage from './components/LandingPage.tsx';

export default function App() {
  const [view, setView] = useState<'landing' | 'student' | 'admin'>('landing');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div 
              className="flex items-center gap-2 cursor-pointer group"
              onClick={() => setView('landing')}
            >
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center text-white transition-transform group-hover:rotate-12">
                <Calendar size={20} />
              </div>
              <span className="font-bold text-xl tracking-tight text-brand-primary">CampusLink</span>
            </div>

            <div className="flex items-center gap-4">
              {view !== 'landing' && (
                <button 
                  onClick={() => setView('landing')}
                  className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Logout
                </button>
              )}
              {view === 'landing' && (
                <>
                  <button 
                    onClick={() => setView('student')}
                    className="text-sm font-medium text-gray-700 hover:text-brand-accent px-3 py-2 rounded-md transition-colors"
                  >
                    Student Portal
                  </button>
                  <button 
                    onClick={() => setView('admin')}
                    className="bg-brand-primary text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-opacity-90 transition-all shadow-sm"
                  >
                    Admin Console
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero / Main Content */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <LandingPage 
              onEnterStudent={() => setView('student')} 
              onEnterAdmin={() => setView('admin')} 
            />
          )}
          {view === 'student' && (
            <motion.div
              key="student"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <StudentDashboard events={events} onRefresh={fetchEvents} />
            </motion.div>
          )}
          {view === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <AdminDashboard events={events} onRefresh={fetchEvents} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">© 2026 CampusLink Event Management System</p>
          <div className="flex gap-6">
            <a href="#" className="font-medium text-gray-400 hover:text-gray-600 transition-colors">Privacy Policy</a>
            <a href="#" className="font-medium text-gray-400 hover:text-gray-600 transition-colors">Help Center</a>
            <a href="#" className="font-medium text-gray-400 hover:text-gray-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
