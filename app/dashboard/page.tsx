'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  client_email: string;
  created_at: string;
}

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'projects' | 'contacts'>('projects');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'ongoing',
    client_email: '',
  });

  useEffect(() => {
    checkAuth();
    fetchProjects();
    fetchContacts();
  }, []);

  const checkAuth = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) router.push('/login');
  };

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    setProjects(data || []);
    setLoading(false);
  };

  const fetchContacts = async () => {
    const { data } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });
    setContacts(data || []);
  };

  const handleAddProject = async () => {
    if (!form.title || !form.client_email) return;
    const { error } = await supabase.from('projects').insert([form]);
    if (!error) {
      setForm({ title: '', description: '', status: 'ongoing', client_email: '' });
      setShowForm(false);
      fetchProjects();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('projects').delete().eq('id', id);
    fetchProjects();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const statusConfig: Record<string, { text: string; bg: string; dot: string }> = {
    ongoing: { text: 'text-blue-600', bg: 'bg-blue-50 border-blue-100', dot: 'bg-blue-500' },
    completed: { text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100', dot: 'bg-emerald-500' },
    pending: { text: 'text-amber-600', bg: 'bg-amber-50 border-amber-100', dot: 'bg-amber-400' },
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-sm transition-all"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-72 bg-white border-r border-gray-100 flex flex-col fixed inset-y-0 left-0 z-50 transition-all duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-2xl md:shadow-none`}>

        {/* Logo */}
        <div className="px-6 py-8 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-purple-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-purple-100">
              🚀
            </div>
            <div>
              <p className="font-black text-gray-900 text-lg leading-none tracking-tight">TechFast</p>
              <p className="text-purple-600 text-[10px] font-bold mt-1 uppercase tracking-widest">Admin</p>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="md:hidden w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:text-gray-900 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] active:scale-90"
          >
            <span className="absolute inset-0 bg-black/5 opacity-0 active:opacity-100 transition duration-200"></span>
            <span className="text-xl font-bold">×</span>
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-8 flex flex-col gap-1.5 overflow-y-auto">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] px-4 mb-4">
            Navigation
          </p>

          {[
            { icon: '📁', label: 'Projects', tab: 'projects' as const, count: projects.length },
            { icon: '📩', label: 'Contacts', tab: 'contacts' as const, count: contacts.length },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setActiveTab(item.tab);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-sm font-bold relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-[1.02] active:scale-[0.98] ${
                activeTab === item.tab
                  ? 'bg-purple-600 text-white shadow-xl shadow-purple-100'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1 text-left">{item.label}</span>
              <span className={`text-[10px] px-2.5 py-1 rounded-full font-black min-w-[28px] ${
                activeTab === item.tab
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {item.count}
              </span>
            </button>
          ))}

          <div className="mt-8">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] px-4 mb-4">
              Quick Actions
            </p>
            <button
              onClick={() => {
                setShowForm(true);
                setIsSidebarOpen(false);
              }}
              className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-sm font-bold text-gray-500 hover:bg-purple-50 hover:text-purple-600 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-[1.02] active:scale-[0.98] group"
            >
              <span className="absolute inset-0 bg-purple-600/5 opacity-0 active:opacity-100 transition duration-200"></span>
              <span className="w-6 h-6 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-xs font-black group-hover:bg-purple-600 group-hover:text-white transition-colors">+</span>
              New Project
            </button>
          </div>
        </nav>

        {/* User Section */}
        <div className="px-4 py-6 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-sm font-bold text-gray-400 hover:bg-red-50 hover:text-red-600 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="absolute inset-0 bg-red-600/5 opacity-0 active:opacity-100 transition duration-200"></span>
            <span className="text-lg">↩</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 min-h-screen">

        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-8 py-5 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2.5 -ml-2 text-gray-500 hover:bg-gray-50 rounded-xl relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] active:scale-90"
            >
              <span className="absolute inset-0 bg-black/5 opacity-0 active:opacity-100 transition duration-200"></span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 truncate max-w-[160px] sm:max-w-none">
                {activeTab === 'projects' ? '📁 Projects' : '📩 Inquiries'}
              </h1>
              <p className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest mt-1">
                {activeTab === 'projects'
                  ? `${projects.length} Total Records`
                  : `${contacts.length} Total Messages`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-black relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-105 md:hover:shadow-lg active:scale-95 active:shadow-md shadow-xl shadow-purple-100 flex items-center gap-2"
          >
            <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
            <span className="sm:inline hidden text-lg">+</span> 
            <span>{showForm ? 'Close Form' : 'New Project'}</span>
          </button>
        </header>

        <div className="p-4 sm:p-8 lg:p-10">

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
            {[
              { label: 'Total Projects', value: projects.length, icon: '📁', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', border: 'border-l-purple-500' },
              { label: 'Completed', value: projects.filter(p => p.status === 'completed').length, icon: '✅', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', border: 'border-l-emerald-500' },
              { label: 'Ongoing', value: projects.filter(p => p.status === 'ongoing').length, icon: '⚙️', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', border: 'border-l-blue-500' },
              { label: 'Inquiries', value: contacts.length, icon: '📩', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', border: 'border-l-amber-500' },
            ].map((stat) => (
              <div key={stat.label} className={`bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 border-l-[6px] ${stat.border} flex items-center gap-5 hover:shadow-md transition-shadow`}>
                <div className={`${stat.iconBg} w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-inner`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tighter leading-none">{stat.value}</p>
                  <p className="text-gray-400 text-[10px] font-bold mt-1.5 uppercase tracking-widest">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Project Form */}
          {showForm && (
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-purple-50/50 border border-purple-100 p-6 sm:p-10 mb-10 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">Create New Project</h2>
                  <p className="text-gray-400 text-xs sm:text-sm font-medium mt-1">Fill in the technical specifications below</p>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  className="w-10 h-10 bg-gray-50 hover:bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-gray-900 font-bold relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] active:scale-90"
                >
                  <span className="absolute inset-0 bg-black/5 opacity-0 active:opacity-100 transition duration-200"></span>
                  ×
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-gray-400 block uppercase tracking-widest ml-1">
                    Project Branding *
                  </label>
                  <input
                    placeholder="e.g. Neo-Banking App"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 placeholder-gray-300 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all text-sm font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-gray-400 block uppercase tracking-widest ml-1">
                    Client Association *
                  </label>
                  <input
                    placeholder="client@enterprise.com"
                    value={form.client_email}
                    onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 placeholder-gray-300 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all text-sm font-medium"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[11px] font-black text-gray-400 block uppercase tracking-widest ml-1">
                    Detailed Scope
                  </label>
                  <textarea
                    placeholder="Describe project objectives and deliverables..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 placeholder-gray-300 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all resize-none h-28 text-sm font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-gray-400 block uppercase tracking-widest ml-1">
                    Deployment Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all text-sm font-bold bg-white"
                  >
                    <option value="ongoing">⚙️ In Development</option>
                    <option value="completed">✅ Fully Deployed</option>
                    <option value="pending">⏳ In Pipeline</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddProject}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-2xl py-4.5 font-black relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-105 md:hover:shadow-lg active:scale-95 active:shadow-md shadow-xl shadow-purple-100 flex items-center justify-center gap-2"
                  >
                    <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
                    Initialize Project 🚀
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Record Lists */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            {activeTab === 'projects' ? (
              <div className="divide-y divide-gray-50">
                {/* Header - Desktop Only */}
                <div className="hidden md:grid grid-cols-12 px-8 py-5 bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                  <div className="col-span-4">Technical Details</div>
                  <div className="col-span-3 text-center">Stakeholder</div>
                  <div className="col-span-2 text-center">Status</div>
                  <div className="col-span-2 text-center">Commenced</div>
                  <div className="col-span-1 text-center">Actions</div>
                </div>

                {loading ? (
                  <div className="p-20 text-center">
                    <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-400 text-sm font-bold animate-pulse">Syncing Database...</p>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="p-20 text-center">
                    <p className="text-6xl mb-6 grayscale opacity-40">📭</p>
                    <p className="text-gray-500 text-lg font-black">Null Records Found</p>
                    <p className="text-gray-400 text-sm mt-2 max-w-xs mx-auto">No project data currently resides in the registry. Initialize a new project to start tracking.</p>
                  </div>
                ) : (
                  projects.map((project) => (
                    <div
                      key={project.id}
                      className="group px-6 sm:px-8 py-6 hover:bg-purple-50/20 transition-all border-b last:border-0"
                    >
                      {/* Desktop Grid Layout */}
                      <div className="hidden md:grid grid-cols-12 items-center">
                        <div className="col-span-4 pr-6">
                          <p className="text-gray-900 text-sm font-black truncate group-hover:text-purple-600 transition-colors">{project.title}</p>
                          {project.description && (
                            <p className="text-gray-400 text-[10px] mt-1.5 font-medium truncate italic">"{project.description}"</p>
                          )}
                        </div>
                        <div className="col-span-3 px-4">
                          <div className="text-gray-600 text-xs font-bold bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl truncate text-center">
                            {project.client_email}
                          </div>
                        </div>
                        <div className="col-span-2 flex justify-center">
                          <span className={`${statusConfig[project.status].bg} ${statusConfig[project.status].text} border px-3 py-1.5 rounded-full text-[10px] font-black capitalize flex items-center gap-2 shadow-sm`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[project.status].dot} animate-pulse`} />
                            {project.status}
                          </span>
                        </div>
                        <div className="col-span-2 text-center">
                          <p className="text-gray-400 text-[10px] font-bold">
                            {new Date(project.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit', month: 'short', year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="col-span-1 text-center">
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="bg-transparent hover:bg-red-50 text-gray-300 hover:text-red-500 w-9 h-9 flex items-center justify-center rounded-xl relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] active:scale-90"
                            title="Purge record"
                          >
                            <span className="absolute inset-0 bg-red-600/5 opacity-0 active:opacity-100 transition duration-200"></span>
                            🗑️
                          </button>
                        </div>
                      </div>

                      {/* Mobile Card Layout */}
                      <div className="md:hidden flex flex-col gap-5">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <p className="text-gray-900 text-base font-black truncate">{project.title}</p>
                            <p className="text-purple-600 text-[10px] font-bold mt-1 uppercase tracking-wider">{project.client_email}</p>
                          </div>
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="bg-red-50 text-red-500 w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] active:scale-90"
                          >
                            <span className="absolute inset-0 bg-red-600/5 opacity-0 active:opacity-100 transition duration-200"></span>
                            🗑️
                          </button>
                        </div>
                        
                        {project.description && (
                          <div className="bg-gray-50/80 border border-gray-100 rounded-2xl p-3.5">
                            <p className="text-gray-500 text-[11px] font-medium leading-relaxed italic line-clamp-2">
                              {project.description}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-1">
                          <span className={`${statusConfig[project.status].bg} ${statusConfig[project.status].text} border px-3 py-1.5 rounded-full text-[10px] font-black capitalize flex items-center gap-2`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[project.status].dot}`} />
                            {project.status}
                          </span>
                          <div className="flex flex-col items-end">
                            <span className="text-gray-400 text-[10px] font-black uppercase tracking-[0.15em] mb-0.5">Commenced</span>
                            <p className="text-gray-900 text-[11px] font-black">
                              {new Date(project.created_at).toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              /* Contacts Section */
              <div className="divide-y divide-gray-50">
                <div className="px-8 py-5 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Incoming Transmissions</span>
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-100">{contacts.length} New</span>
                </div>
                {contacts.length === 0 ? (
                  <div className="p-20 text-center">
                    <p className="text-6xl mb-6 grayscale opacity-20">📩</p>
                    <p className="text-gray-500 text-lg font-black">Inbox Emptied</p>
                    <p className="text-gray-400 text-sm mt-2">All stakeholder communications have been archived or resolved.</p>
                  </div>
                ) : (
                  <div>
                    {contacts.map((contact) => (
                      <div
                        key={contact.id}
                        className="px-4 sm:px-8 py-8 hover:bg-purple-50/10 transition-all border-b last:border-0"
                      >
                        <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
                          <div className="flex items-start gap-5 flex-1 w-full">
                            <div className="w-14 h-14 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-[1.25rem] flex items-center justify-center text-xl font-black text-purple-600 shrink-0 shadow-sm">
                              {contact.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                                <p className="text-gray-900 text-lg font-black tracking-tight">{contact.name}</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-purple-600 text-[10px] bg-white border border-purple-100 px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
                                    <span className="w-1 h-1 bg-purple-400 rounded-full" /> {contact.email}
                                  </span>
                                  {contact.phone && (
                                    <span className="text-gray-500 text-[10px] bg-white border border-gray-100 px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
                                      <span className="w-1 h-1 bg-gray-300 rounded-full" /> {contact.phone}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="bg-white border border-gray-100 rounded-[1.5rem] px-6 py-5 shadow-sm relative group overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-purple-600 group-hover:w-1.5 transition-all" />
                                <p className="text-gray-700 text-sm leading-relaxed font-medium whitespace-pre-wrap">
                                  {contact.message}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end shrink-0 self-end lg:self-start bg-gray-50/50 border border-gray-100 rounded-2xl px-4 py-3 min-w-[120px]">
                            <span className="text-gray-400 text-[9px] font-black uppercase tracking-widest mb-1">Transmission Date</span>
                            <span className="text-gray-900 text-xs font-black italic">
                              {new Date(contact.created_at).toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}