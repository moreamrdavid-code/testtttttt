
import React, { useState } from 'react';
import { Note, AppSettings } from '../types';

interface AdminPanelProps {
  notes: Note[];
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onDeleteNote: (id: string) => void;
  onEditNote: (note: Note) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  notes, 
  settings, 
  onUpdateSettings, 
  onDeleteNote,
  onEditNote 
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'settings' | 'status'>('content');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = {
    total: notes.length,
    byDept: notes.reduce((acc, n) => {
      acc[n.department] = (acc[n.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    recent: notes.slice(0, 5)
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    const id = confirmDeleteId;
    setConfirmDeleteId(null);
    setDeletingId(id);
    try {
      await onDeleteNote(id);
    } catch (error) {
      console.error("Error during deletion process:", error);
      alert("Deletion failed.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 flex items-center gap-3">
            <i className="fas fa-shield-alt text-sky-600"></i>
            Control Center
          </h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Management Console for {settings.developerName}</p>
        </div>
        <div className="bg-slate-100 p-2 rounded-2xl flex flex-wrap gap-1 shadow-inner">
          <button 
            type="button"
            onClick={() => setActiveTab('content')} 
            className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'content' ? 'bg-white shadow-md text-sky-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Repository
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('settings')} 
            className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'bg-white shadow-md text-sky-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Branding
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('status')} 
            className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'status' ? 'bg-white shadow-md text-sky-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Platform Status
          </button>
        </div>
      </div>

      {activeTab === 'content' && (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-black mb-1">Global Repository</h3>
              <p className="text-slate-400 text-sm font-medium">Manage all student-submitted academic files.</p>
            </div>
            <div className="flex gap-8">
              <div className="text-center">
                <p className="text-3xl font-black text-sky-400">{stats.total}</p>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Files</p>
              </div>
              <div className="w-px h-10 bg-slate-800"></div>
              <div className="text-center">
                <p className="text-3xl font-black text-green-400">100%</p>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sync Uptime</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            {notes.length > 0 ? notes.map((note, idx) => (
              <div key={note.id || `row-${idx}`} className="bg-white border-2 border-slate-50 rounded-[2rem] p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:border-sky-200 hover:shadow-xl transition-all group">
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-4 py-1.5 bg-sky-50 text-[10px] font-black text-sky-700 rounded-lg uppercase tracking-tight">{note.courseCode}</span>
                    <h3 className="font-black text-xl text-slate-800 group-hover:text-sky-700 transition-colors">{note.courseName}</h3>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-400 font-bold">
                    <span><i className="fas fa-user mr-1"></i> {note.submittedBy}</span>
                    <span><i className="fas fa-chalkboard mr-1"></i> {note.teacherName}</span>
                    <span><i className="fas fa-folder mr-1"></i> {note.department}</span>
                  </div>
                </div>
                <div className="flex gap-3 mt-6 md:mt-0">
                  <button type="button" onClick={() => setEditingNote(note)} className="px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest transition-all">Edit</button>
                  <button type="button" disabled={deletingId === note.id} onClick={() => setConfirmDeleteId(note.id)} className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${deletingId === note.id ? 'bg-slate-100 text-slate-400' : 'bg-red-50 hover:bg-red-500 hover:text-white text-red-600'}`}>Remove</button>
                </div>
              </div>
            )) : (
              <div className="text-center py-32 bg-white border-2 border-dashed border-slate-100 rounded-[3rem]">
                <p className="text-slate-400 font-black italic uppercase text-xs tracking-widest">No data synced.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-xl bg-white p-12 border-2 border-slate-50 rounded-[3.5rem] shadow-2xl mx-auto space-y-10">
          <div className="text-center">
             <div className="w-20 h-20 bg-sky-600 text-white rounded-3xl flex items-center justify-center text-3xl mx-auto mb-4">
               <i className="fas fa-paint-brush"></i>
             </div>
             <h3 className="text-3xl font-black text-slate-800">App Personalization</h3>
          </div>
          
          <div className="space-y-8">
            <section className="space-y-6">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Global UI Settings</h4>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Main Headline</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.headline} onChange={(e) => onUpdateSettings({...settings, headline: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Hero Logo URL</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.logoUrl} onChange={(e) => onUpdateSettings({...settings, logoUrl: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Footer Text</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.footerText} onChange={(e) => onUpdateSettings({...settings, footerText: e.target.value})} />
              </div>
            </section>

            <section className="space-y-6 pt-6 border-t">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Developer Profile</h4>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Full Name</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.developerName} onChange={(e) => onUpdateSettings({...settings, developerName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Profile Pic URL</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.developerProfilePicUrl} onChange={(e) => onUpdateSettings({...settings, developerProfilePicUrl: e.target.value})} placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Academic Dept</label>
                <input type="text" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold" value={settings.developerDept} onChange={(e) => onUpdateSettings({...settings, developerDept: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Bio/Tagline</label>
                <textarea className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-sky-500 outline-none font-bold min-h-[100px]" value={settings.developerBio} onChange={(e) => onUpdateSettings({...settings, developerBio: e.target.value})} />
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'status' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-50 shadow-xl text-center">
             <div className="text-4xl text-sky-600 font-black mb-2">{stats.total}</div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Resources</div>
          </div>
          <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-50 shadow-xl text-center">
             <div className="text-4xl text-green-500 font-black mb-2">ONLINE</div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Database Sync</div>
          </div>
          <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-50 shadow-xl text-center">
             <div className="text-4xl text-slate-800 font-black mb-2">V3.5</div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Version</div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingNote && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3.5rem] max-w-lg w-full p-12 shadow-2xl animate-fadeIn">
            <h3 className="text-3xl font-black mb-10 text-slate-800 text-center">Update Resource</h3>
            <div className="space-y-6">
              <input className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-sky-500 rounded-2xl outline-none font-black" value={editingNote.courseCode} onChange={(e) => setEditingNote({...editingNote, courseCode: e.target.value})} placeholder="Course Code" />
              <input className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-sky-500 rounded-2xl outline-none font-black" value={editingNote.courseName} onChange={(e) => setEditingNote({...editingNote, courseName: e.target.value})} placeholder="Course Name" />
              <input className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-sky-500 rounded-2xl outline-none font-black" value={editingNote.teacherName} onChange={(e) => setEditingNote({...editingNote, teacherName: e.target.value})} placeholder="Faculty" />
            </div>
            <div className="flex gap-4 mt-12">
              <button type="button" onClick={() => setEditingNote(null)} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400">Discard</button>
              <button type="button" onClick={() => { onEditNote(editingNote); setEditingNote(null); }} className="flex-1 py-5 bg-sky-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Update</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[110] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] max-w-md w-full p-10 shadow-2xl animate-fadeIn text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-4">Confirm Deletion</h3>
            <p className="text-slate-500 font-medium mb-8">Permanently remove this file from the global cloud repository?</p>
            <div className="flex gap-4">
              <button type="button" onClick={() => setConfirmDeleteId(null)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-500">Cancel</button>
              <button type="button" onClick={handleConfirmDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
