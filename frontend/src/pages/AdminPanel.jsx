import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import Bandeirinhas from '../components/Bandeirinhas';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const TABS = [
  { value: 'pending',  label: 'Falta Aprovação', emoji: '⏳', bg: 'rgba(199,154,59,0.2)',    color: '#C79A3B',  activeBg: '#C79A3B'  },
  { value: 'approved', label: 'Aprovadas',        emoji: '✅', bg: 'rgba(0,124,145,0.12)',    color: '#007C91',  activeBg: '#007C91'  },
  { value: 'rejected', label: 'Negadas',           emoji: '❌', bg: 'rgba(194,24,116,0.12)',  color: '#C21874',  activeBg: '#C21874'  },
  { value: 'read',     label: 'Lidas',             emoji: '🎤', bg: 'rgba(111,45,168,0.12)',  color: '#6F2DA8',  activeBg: '#6F2DA8'  },
];

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [allMessages, setAllMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [noteModal, setNoteModal] = useState(null);
  const [note, setNote] = useState('');
  const intervalRef = useRef(null);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/messages/all');
      setAllMessages(data.messages);
    } catch {
      if (!silent) toast.error('Erro ao carregar mensagens');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    intervalRef.current = setInterval(() => fetchAll(true), 15000);
    return () => clearInterval(intervalRef.current);
  }, [fetchAll]);

  const updateStatus = async (id, status, adminNote = '') => {
    setUpdating(id);
    try {
      await api.patch(`/messages/${id}/status`, { status, admin_note: adminNote });
      toast.success('Status atualizado!');
      await fetchAll(true);
    } catch {
      toast.error('Erro ao atualizar');
    } finally {
      setUpdating(null);
      setNoteModal(null);
      setNote('');
    }
  };

  const openNoteModal = (msg, pendingStatus) => {
    setNoteModal({ ...msg, pendingStatus });
    setNote(msg.admin_note || '');
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });

  const tabMessages = allMessages.filter(m => m.status === activeTab);
  const countFor = (status) => allMessages.filter(m => m.status === status).length;
  const currentTab = TABS.find(t => t.value === activeTab);

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      <Bandeirinhas />

      <header className="px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold" style={{ color: '#4B1E6D' }}>Painel Admin</h1>
            <p className="text-xs" style={{ color: '#C79A3B' }}>
              Correio do Amor — {user?.name || user?.instagram}
            </p>
          </div>
          <button onClick={logout}
            className="text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
            style={{ color: '#6F2DA8' }}>
            Sair
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="max-w-2xl mx-auto grid grid-cols-4 gap-1.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            const count = countFor(tab.value);
            return (
              <button key={tab.value} onClick={() => setActiveTab(tab.value)}
                className="flex flex-col items-center py-2.5 px-1 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: isActive ? tab.activeBg : 'rgba(255,255,255,0.7)',
                  color: isActive ? '#fff' : tab.color,
                  border: `1.5px solid ${isActive ? tab.activeBg : tab.bg}`,
                  boxShadow: isActive ? `0 4px 12px ${tab.bg}` : 'none',
                }}>
                <span className="text-lg leading-none mb-1">{tab.emoji}</span>
                <span className="leading-tight text-center">{tab.label}</span>
                <span className="mt-1.5 px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: isActive ? 'rgba(255,255,255,0.25)' : tab.bg, color: isActive ? '#fff' : tab.color }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 px-4 pb-8">
        <div className="max-w-2xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner text="Carregando..." /></div>
          ) : tabMessages.length === 0 ? (
            <div className="card-warm p-10 text-center">
              <span className="text-4xl block mb-2">{currentTab.emoji}</span>
              <p style={{ color: '#6F2DA8' }}>Nenhuma mensagem {currentTab.label.toLowerCase()}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tabMessages.map((msg) => (
                <div key={msg.id} className="card-warm p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-semibold text-sm" style={{ color: '#4B1E6D' }}>{msg.user_name}</p>
                      <p className="text-xs" style={{ color: '#C79A3B' }}>{msg.user_phone} · {formatDate(msg.created_at)}</p>
                    </div>
                    <StatusBadge status={msg.status} />
                  </div>

                  <div className="rounded-lg p-3 mb-3" style={{ background: 'rgba(199,154,59,0.08)' }}>
                    <p className="text-xs font-semibold mb-0.5" style={{ color: '#C79A3B' }}>Para: {msg.recipient}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#3A1F14' }}>"{msg.content}"</p>
                  </div>

                  {msg.admin_note && (
                    <p className="text-xs italic mb-3" style={{ color: '#6F2DA8' }}>💬 {msg.admin_note}</p>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    {msg.status !== 'approved' && (
                      <button onClick={() => updateStatus(msg.id, 'approved')} disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                        style={{ background: 'rgba(0,124,145,0.12)', color: '#007C91' }}>
                        ✅ Aprovar
                      </button>
                    )}
                    {msg.status === 'approved' && (
                      <button onClick={() => updateStatus(msg.id, 'read')} disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                        style={{ background: 'rgba(111,45,168,0.12)', color: '#6F2DA8' }}>
                        🎤 Marcar lida
                      </button>
                    )}
                    {msg.status !== 'rejected' && (
                      <button onClick={() => openNoteModal(msg, 'rejected')} disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                        style={{ background: 'rgba(194,24,116,0.1)', color: '#C21874' }}>
                        ❌ Negar
                      </button>
                    )}
                    <button onClick={() => openNoteModal(msg, msg.status)}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
                      style={{ background: 'rgba(199,154,59,0.15)', color: '#C79A3B' }}>
                      💬 Observação
                    </button>
                  </div>

                  {updating === msg.id && <div className="mt-2"><LoadingSpinner size="sm" /></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {noteModal && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in"
          style={{ background: 'rgba(75,30,109,0.4)' }}>
          <div className="card-warm p-5 w-full max-w-sm animate-slide-up">
            <h3 className="font-display text-lg font-semibold mb-1" style={{ color: '#4B1E6D' }}>
              {noteModal.pendingStatus === 'rejected' ? 'Negar mensagem' : 'Adicionar observação'}
            </h3>
            <p className="text-xs mb-4" style={{ color: '#C79A3B' }}>Para: {noteModal.recipient}</p>
            <textarea className="input-warm resize-none mb-4" rows={3}
              placeholder="Observação para o usuário (opcional)"
              value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={() => { setNoteModal(null); setNote(''); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{ border: '1.5px solid rgba(199,154,59,0.3)', color: '#6F2DA8' }}>
                Cancelar
              </button>
              <button onClick={() => updateStatus(noteModal.id, noteModal.pendingStatus, note)}
                className="flex-1 btn-primary text-sm py-2.5">
                {noteModal.pendingStatus === 'rejected' ? 'Negar' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Bandeirinhas />
    </div>
  );
}
