'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

export default function ClientPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.push('/login');
      return;
    }
    const email = data.session.user.email || '';
    setUserEmail(email);

    const { data: projects } = await supabase
      .from('projects')
      .select('*')
      .eq('client_email', email)
      .order('created_at', { ascending: false });
    setProjects(projects || []);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const statusColor: Record<string, string> = {
    ongoing: 'bg-blue-50 text-blue-700 border-blue-100 shadow-blue-50/30',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-emerald-50/30',
    pending: 'bg-amber-50 text-amber-700 border-amber-100 shadow-amber-50/30',
  };

  const statusIcon: Record<string, string> = {
    ongoing: '⚙️',
    completed: '✅',
    pending: '⏳',
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-10 py-5 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-purple-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-purple-200">
            🚀
          </div>
          <div className="hidden xs:block">
            <h1 className="text-xl font-black text-gray-900 leading-none tracking-tight">TechFast</h1>
            <p className="text-purple-600 text-[10px] font-black mt-1 uppercase tracking-[0.15em]">Client Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="hidden lg:flex flex-col items-end">
             <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest leading-none mb-1">Authenticated As</span>
             <span className="text-gray-900 text-sm font-bold truncate max-w-[200px]">{userEmail}</span>
          </div>
          <button 
            onClick={handleLogout} 
            className="border-2 border-gray-100 hover:border-purple-200 hover:bg-purple-50 text-gray-700 hover:text-purple-600 px-5 sm:px-7 py-2.5 rounded-2xl font-black relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-105 active:scale-95 text-xs sm:text-sm flex items-center gap-2"
          >
            <span className="absolute inset-0 bg-purple-600/5 opacity-0 active:opacity-100 transition duration-200"></span>
            Logout <span className="text-base">↩</span>
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-8 py-8 sm:py-12">

        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-600 to-pink-500 text-white rounded-[2.5rem] p-8 sm:p-14 mb-10 shadow-2xl shadow-purple-100">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -ml-20 -mb-20" />
          
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-5xl font-black mb-3 tracking-tighter">Welcome Back! 👋</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-8">
              <p className="opacity-90 text-sm sm:text-lg font-medium tracking-wide border-b border-white/20 pb-1 sm:border-0 sm:pb-0">{userEmail}</p>
              <span className="hidden sm:inline opacity-30 text-2xl">•</span>
              <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/10 w-fit">Verified Profile</span>
            </div>
            <div className="h-1.5 w-24 bg-white/30 rounded-full mb-8" />
            <p className="opacity-95 text-base sm:text-xl leading-relaxed max-w-2xl font-medium">
              Real-time monitoring of your active developments and technical progression.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8 mb-10">
          {[
            { label: 'Total Initiatives', value: projects.length, border: 'border-l-purple-500', bg: 'bg-purple-50/50' },
            { label: 'Fully Deployed', value: projects.filter(p => p.status === 'completed').length, border: 'border-l-emerald-500', bg: 'bg-emerald-50/50' },
            { label: 'Active Sprints', value: projects.filter(p => p.status === 'ongoing').length, border: 'border-l-blue-500', bg: 'bg-blue-50/50' },
          ].map((stat) => (
            <div key={stat.label} className={`bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 border-l-[8px] ${stat.border} flex sm:flex-col items-center justify-between sm:justify-center text-center gap-4 hover:shadow-md transition-all active:scale-[0.98]`}>
              <p className="text-4xl sm:text-6xl font-black text-gray-900 tracking-tighter leading-none">{stat.value}</p>
              <p className="text-gray-400 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em]">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Projects List */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 sm:px-12 py-6 sm:py-8 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.25em]">Development Roadmap</h3>
            <span className="text-[10px] font-black text-gray-400 italic">Updated real-time</span>
          </div>
          
          {loading ? (
            <div className="p-20 text-center">
              <div className="w-12 h-12 border-4 border-purple-100 border-t-purple-600 rounded-full animate-spin mx-auto mb-6" />
              <p className="text-gray-400 text-sm font-black animate-pulse">Establishing Secure Uplink...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-20 text-center">
              <div className="text-7xl mb-8 opacity-20">📭</div>
              <p className="text-gray-500 font-black text-2xl tracking-tight">No Active Engagements</p>
              <p className="text-gray-400 text-sm mt-3 max-w-sm mx-auto leading-relaxed">Your project history is currently empty. Connect with our engineering team to initiate your first digital transformation.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {projects.map((project) => (
                <div key={project.id} className="px-8 sm:px-12 py-10 hover:bg-purple-50/10 transition-all group">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-8">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" />
                        <h3 className="font-black text-gray-900 text-xl sm:text-2xl group-hover:text-purple-600 transition-colors tracking-tight leading-tight">{project.title}</h3>
                      </div>
                      <p className="text-gray-600 text-sm sm:text-base mt-4 leading-relaxed max-w-3xl font-medium">
                        {project.description || 'No detailed technical documentation was provided for this project phase.'}
                      </p>
                      <div className="flex items-center gap-6 mt-8">
                         <div className="flex flex-col">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Initiation Date</span>
                            <span className="text-gray-900 text-xs font-black flex items-center gap-2">
                              🗓️ {new Date(project.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                         </div>
                      </div>
                    </div>
                    <div className="shrink-0 pt-1">
                      <span className={`${statusColor[project.status] || 'bg-gray-100 text-gray-700 border-gray-200'} px-6 py-3 rounded-[1.25rem] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 border-2 shadow-lg transition-all group-hover:scale-105`}>
                        <span className="text-base">{statusIcon[project.status] || '❓'}</span>
                        {project.status === 'ongoing' ? 'In Development' : project.status === 'completed' ? 'Delivered' : 'In Backlog'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact Support Section */}
        <div className="mt-12 bg-white border-2 border-dashed border-gray-200 rounded-[2.5rem] p-10 text-center shadow-lg hover:shadow-xl hover:border-purple-200 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50/0 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4">Escalation Channel</p>
            <h4 className="text-gray-900 text-xl font-black mb-3">Need Technical Assistance?</h4>
            <p className="text-gray-500 text-sm font-medium mb-6">Our dedicated support engineers are available 24/7 for project updates.</p>
            <div className="flex items-center justify-center gap-4">
              <a 
                href="mailto:adilcse2024@gmail.com" 
                className="bg-gray-900 text-white px-8 py-3.5 rounded-2xl font-black relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-105 md:hover:shadow-xl active:scale-95 flex items-center gap-3 shadow-xl shadow-gray-200"
              >
                <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
                <span className="text-lg">📧</span>
                <span>adilcse2024@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-auto py-10 text-center">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.5em]">Powered by TechFast Propulsion System</p>
      </footer>
    </div>
  );
}
