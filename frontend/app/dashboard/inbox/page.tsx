"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Paperclip, 
  Smile, 
  Send,
  Bot,
  User,
  CheckCheck,
  Phone,
  RotateCw,
  Info
} from 'lucide-react';

export default function InboxPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'auto'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/inbox');
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          setConversations(json.data);
          if (!activeChat && json.data.length > 0) {
            setActiveChat(json.data[0]);
          } else if (activeChat) {
            // Keep activeChat updated with new incoming messages
            const updatedActive = json.data.find((c: any) => c.id === activeChat.id);
            if (updatedActive) setActiveChat(updatedActive);
          }
        }
      }
    } catch (e) {
      console.error('Error fetching inbox:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, [activeChat?.id]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeChat || sending) return;

    const messageText = inputText.trim();
    setInputText('');
    setSending(true);

    try {
      const res = await fetch('/api/inbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeChat.id,
          phone: activeChat.phone,
          text: messageText
        })
      });

      if (res.ok) {
        // Optimistically update
        const newMsg = {
          id: `msg_${Date.now()}`,
          sender: 'agent',
          text: messageText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text'
        };
        setActiveChat((prev: any) => ({
          ...prev,
          messages: [...(prev.messages || []), newMsg],
          lastMessage: messageText
        }));
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.phone.includes(searchTerm);
    if (!matchesSearch) return false;
    if (filter === 'unread') return c.unread > 0;
    if (filter === 'auto') return c.status === 'auto-replied';
    return true;
  });

  return (
    <div className="h-[calc(100vh-8.5rem)] flex bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      
      {/* Left Sidebar - Real Live Conversation List */}
      <div className="w-80 md:w-96 flex-shrink-0 border-r border-slate-200 flex flex-col bg-slate-50/50">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Inbox</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                {conversations.length}
              </span>
            </h2>
            <button 
              onClick={fetchConversations} 
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors"
              title="Refresh messages"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search phone or name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            <FilterBadge active={filter === 'all'} onClick={() => setFilter('all')}>All ({conversations.length})</FilterBadge>
            <FilterBadge active={filter === 'unread'} onClick={() => setFilter('unread')}>Unread</FilterBadge>
            <FilterBadge active={filter === 'auto'} onClick={() => setFilter('auto')}>Auto-replied</FilterBadge>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 font-medium">Loading live WhatsApp chats...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 font-medium space-y-2">
              <Bot className="w-8 h-8 mx-auto text-slate-300" />
              <p>No conversations yet.</p>
              <p className="text-[11px] text-slate-400">Incoming messages via WhatsApp or the Automation simulator will appear here live.</p>
            </div>
          ) : (
            filteredConversations.map((chat) => (
              <div 
                key={chat.id}
                onClick={() => setActiveChat(chat)}
                className={`p-3.5 border-b border-slate-100 cursor-pointer transition-colors ${
                  activeChat?.id === chat.id ? 'bg-emerald-50/80 border-l-4 border-l-emerald-500' : 'hover:bg-slate-50 bg-white'
                }`}
              >
                <div className="flex gap-3">
                  <div className="relative shrink-0">
                    <img src={chat.avatar} alt={chat.name} className="w-11 h-11 rounded-full border border-slate-200" />
                    {chat.unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full border border-white">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                      <h4 className={`text-xs truncate pr-1 ${chat.unread > 0 ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-800'}`}>
                        {chat.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{chat.time}</span>
                    </div>
                    <p className={`text-xs truncate ${chat.unread > 0 ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                      {chat.lastMessage}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                        <Bot className="w-2.5 h-2.5" /> Auto-Replied
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">+{chat.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Main Area - Active Conversation */}
      {activeChat ? (
        <div className="flex-1 flex flex-col bg-[#f8fafc]">
          {/* Chat Header */}
          <div className="h-16 px-6 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <img src={activeChat.avatar} alt={activeChat.name} className="w-10 h-10 rounded-full border border-slate-200" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm leading-tight">{activeChat.name}</h3>
                <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> 
                  WhatsApp Active • +{activeChat.phone}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a 
                href={`https://wa.me/${activeChat.phone}`} 
                target="_blank" 
                rel="noreferrer"
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Open in WhatsApp
              </a>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="flex justify-center">
              <span className="bg-slate-200/60 text-slate-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Real-Time WhatsApp Thread
              </span>
            </div>

            {(activeChat.messages || []).map((msg: any, idx: number) => {
              const isUser = msg.sender === 'user';
              return (
                <div key={msg.id || idx} className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}>
                  <div className={`flex items-end gap-2 max-w-[78%] ${isUser ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      isUser ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                    </div>
                    
                    <div className={`px-4 py-2.5 rounded-2xl whitespace-pre-wrap text-xs font-medium leading-relaxed ${
                      isUser 
                        ? 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs' 
                        : 'bg-emerald-600 text-white rounded-br-sm shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-1 mt-1 text-[10px] text-slate-400 ${isUser ? 'ml-8' : 'mr-8'}`}>
                    <span>{isUser ? 'Customer' : msg.sender === 'bot' ? 'Automated Engine' : 'Agent'}</span>
                    <span>•</span>
                    <span>{msg.time}</span>
                    {!isUser && <CheckCheck className="w-3 h-3 text-emerald-500 ml-0.5" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-200">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type reply to customer's WhatsApp..."
                className="flex-1 bg-transparent border-none text-xs focus:ring-0 focus:outline-none px-2 text-slate-800"
              />
              <button 
                type="submit"
                disabled={!inputText.trim() || sending}
                className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 px-2">
              Replies sent here are immediately delivered to the user's WhatsApp number.
            </p>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
          <Bot className="w-12 h-12 text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-700 text-base">Select a conversation</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            Incoming WhatsApp messages from customers and booking queries will display here live.
          </p>
        </div>
      )}
    </div>
  );
}

function FilterBadge({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      type="button"
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors border ${
        active 
          ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}
