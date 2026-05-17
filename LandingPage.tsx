import { motion } from 'motion/react';
import { Calendar, Users, ShieldCheck, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onEnterStudent: () => void;
  onEnterAdmin: () => void;
}

export default function LandingPage({ onEnterStudent, onEnterAdmin }: LandingPageProps) {
  return (
    <div className="relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-blue-50/50 to-transparent -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-blue-600 text-xs font-bold tracking-wider uppercase mb-4">
            Unified Campus Activity Hub
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-brand-primary mb-6 leading-tight">
            Elevate Your <span className="text-brand-accent italic">Campus Experience</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500 mb-10 leading-relaxed">
            Discover workshops, seminars, and networking events designed to boost your growth. 
            Manage everything from registrations to feedback in one smart platform.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-20">
          <button 
            onClick={onEnterStudent}
            className="group flex items-center justify-center gap-2 bg-brand-accent text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-opacity-90 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            Explore Events <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={onEnterAdmin}
            className="flex items-center justify-center gap-2 bg-white border-2 border-gray-200 text-brand-primary px-8 py-4 rounded-xl font-bold text-lg hover:border-brand-primary hover:bg-gray-50 transition-all active:scale-95"
          >
            Manage Portal
          </button>
        </div>

        {/* Features Split */}
        <div className="grid md:grid-cols-3 gap-8 text-left">
          <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-brand-accent mb-6">
              <Calendar size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">Live Schedules</h3>
            <p className="text-gray-500 leading-relaxed">
              Never miss a beat with real-time updates on workshops, tech fests, and guest lectures across all departments.
            </p>
          </div>

          <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 mb-6">
              <Users size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">Seamless Registration</h3>
            <p className="text-gray-500 leading-relaxed">
              Register for events in seconds. Keep track of all your participations and view your upcoming schedule easily.
            </p>
          </div>

          <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500 mb-6">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">Admin Control</h3>
            <p className="text-gray-500 leading-relaxed">
              Powerful tools for event organizers to manage capacities, track engagement, and analyze attendance trends.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
