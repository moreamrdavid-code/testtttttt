import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Note, AppSettings, ViewMode, Contributor, ChatMessage } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FindNotes from './components/FindNotes';
import SubmitNotes from './components/SubmitNotes';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import DeveloperInfo from './components/DeveloperInfo';
import TopContributors from './components/TopContributors';
import Librarian from './components/Librarian';

export const SCRIPT_URL: string = 'https://script.google.com/macros/s/AKfycbx-t_KuUAGwNxaZRhdlqXBQf_Oi2D5bpW71CCAOw8cppx7RVTp6FBkISl2pqyycTyD4/exec';
const SETTINGS_KEY = 'aiub_settings_data_v4';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.HOME);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAISearching, setIsAISearching] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>({
    headline: 'AIUB Notes & Slides',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AIUB&backgroundColor=003366',
    footerText: 'AIUB NOTES & SLIDES GLOBAL NETWORK',
    developerName: 'Ridoy Mostofa',
    developerProfilePicUrl: '',
    developerDept: 'Bachelor Of Business Administration',
    developerBio: 'Passionate about building tools for the AIUB student community.'
  });
  const [isAdmin, setIsAdmin] = useState(false);

  const ai = useMemo(() => {
    const key = process.env.API_KEY;
    if (!key || key === 'undefined') {
      console.warn("Gemini API Key is missing. AI Librarian will be disabled.");
      return null;
    }
    return new GoogleGenAI({ apiKey: key });
  }, []);

  useEffect(() => {
    const fetchGlobalNotes = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(SCRIPT_URL);
        const data = await response.json();
        if (Array.isArray(data)) {
          setNotes(data.map((n, idx) => ({ ...n, id: n.id || `n-${idx}` })));
        }
      } catch (error) {
        console.error("Fetch failed:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGlobalNotes();

    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) setSettings(JSON.parse(saved));
  }, []);

  const handleAISmartSearch = async (query: string) => {
    if (!query || notes.length === 0 || !ai) return;
    setIsAISearching(true);
    try {
      const context = notes.slice(0, 40).map(n => `${n.id}: ${n.courseCode} - ${n.courseName} by ${n.teacherName}`).join('\n');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Find 3 note IDs for query: "${query}"\nContext:\n${context}\nReturn IDs only, comma separated.`,
      });
      const ids = response.text?.split(',').map(s => s.trim()) || [];
      setAiSuggestions(ids);
    } catch (e) { console.error(e); }
    finally { setIsAISearching(false); }
  };

  const handleLibrarianChat = async (message: string) => {
    if (!ai) {
      alert("AI Librarian is currently unavailable (API Key not configured).");
      return;
    }
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: message }];
    setChatHistory(newHistory);

    try {
      const context = notes.map(n => `${n.courseCode} ${n.courseName} (${n.teacherName})`).join(', ');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
        config: {
          systemInstruction: `You are the AIUB Academic Librarian. You help students find notes. 
          Current inventory: ${context}. 
          Be helpful, concise, and use a friendly tone. Mention specific courses or teachers if they exist in the inventory.`,
        }
      });
      setChatHistory([...newHistory, { role: 'model', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (e) {
      setChatHistory([...newHistory, { role: 'model', text: "Connection error. Please check your deployment's environment variables." }]);
    }
  };

  const contributorsList = useMemo(() => {
    const counts: Record<string, { dept: string, count: number }> = {};
    notes.forEach(n => {
      const name = n.submittedBy || 'Anonymous';
      if (!counts[name]) counts[name] = { dept: n.department || 'N/A', count: 0 };
      counts[name].count++;
    });
    return Object.entries(counts).map(([name, d]) => ({ name, department: d.dept, count: d.count }))
      .sort((a, b) => b.count - a.count).slice(0, 10);
  }, [notes]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar setView={setView} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === ViewMode.HOME && <Hero settings={settings} onFindClick={() => setView(ViewMode.FIND)} onSubmitClick={() => setView(ViewMode.SUBMIT)} />}
        {view === ViewMode.FIND && <FindNotes notes={notes} aiSuggestions={aiSuggestions} onAISearch={handleAISmartSearch} isAISearching={isAISearching} />}
        {view === ViewMode.SUBMIT && <SubmitNotes onSubmit={(n) => { setNotes([n, ...notes]); setView(ViewMode.FIND); }} />}
        {view === ViewMode.ADMIN_LOGIN && <AdminLogin onLoginSuccess={() => { setIsAdmin(true); setView(ViewMode.ADMIN_PANEL); }} />}
        {view === ViewMode.ADMIN_PANEL && isAdmin && <AdminPanel notes={notes} settings={settings} onUpdateSettings={(s) => { setSettings(s); localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }} onDeleteNote={(id) => setNotes(notes.filter(n => n.id !== id))} onEditNote={(un) => setNotes(notes.map(n => n.id === un.id ? un : n))} />}
        {view === ViewMode.DEVELOPER && <DeveloperInfo settings={settings} />}
        {view === ViewMode.CONTRIBUTORS && <TopContributors contributors={contributorsList} />}
      </main>

      {ai && (
        <Librarian 
          isOpen={isChatOpen} 
          setIsOpen={setIsChatOpen} 
          history={chatHistory} 
          onSendMessage={handleLibrarianChat} 
        />
      )}

      <footer className="py-12 border-t text-center bg-white mt-12">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{settings.footerText}</p>
      </footer>
    </div>
  );
};

export default App;