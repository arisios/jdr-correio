import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import Bandeirinhas from '../components/Bandeirinhas';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const TABS = [
  { value: 'pending',  label: 'Falta Aprovação', emoji: '⏳', color: 'yellow' },
  { value: 'approved', label: 'Aprovadas',        emoji: '✅', color: 'green'  },
  { value: 'rejected', label: 'Negadas',           emoji: '❌', color: 'red'   },
  { value: 'read',     label: 'Lidas',             emoji: '🎤', color: 'purple'},
];

const TAB_COLORS = {
  yellow: { active: 'bg-yellow-400 text-white', badge: 'bg-yellow-100 text-yellow-700' },
  green:  { active: 'bg-green-500 text-white',  badge: 'bg-green-100 text-green-700'  },
  red:    { active: 'bg-red-500 text-white',    badge: 'bg-red-100 text-red-700'      },
  purple: { active: 'bg-purple-500 text-white', badge: 'bg-purple-100 text-purple-700'},
};

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [allMessages, setAllMessages] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [noteModal, setNoteModal] = useState(null);
  const [note, setNote] = useState('');
  const intervalRef = useRef(null);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [msgRes, statsRes] = await Promise.all([
        api.get('/messages/all'),
        api.get('/messages/stats'),
      ]);
      setAllMessages(msgRes.data.messages);
      setStats(statsRes.data.stats);
    } catch {
      if (!silent) toast.error('Erro ao carregar mensagens');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    // Atualização automática a cada 15 segundos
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

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const tabMessages = allMessages.filter((m) => m.status === activeTab);
  const countFor = (status) => allMessages.filter((m) => m.status === status).length;

  const currentTab = TABS.find((t) => t.value === activeTab);
  const colors = TAB_COLORS[currentTab.color];

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      <Bandeirinhas />

      <header className="px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-amber-900">Painel Admin</h1>
            <p className="text-xs text-amber-600">Correio do Amor — {user?.name}</p>
          </div>
          <button
            onClick={logout}
            className="text-sm text-amber-700 hover:text-amber-900 font-medium px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Tabs de status */}
      <div className="px-4 mb-4">
        <div className="max-w-2xl mx-auto grid grid-cols-4 gap-1.5">
          {TABS.map((tab) => {
            const count = countFor(tab.value);
            const isActive = activeTab === tab.value;
            const c = TAB_COLORS[tab.color];
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl text-xs font-medium transition-all shadow-sm ${
                  isActive ? c.active : 'bg-white text-amber-700 border border-amber-200 hover:border-amber-400'
                }`}
              >
                <span className="text-lg leading-none mb-1">{tab.emoji}</span>
                <span className="leading-tight text-center">{tab.label}</span>
                <span className={`mt-1.5 px-2 py-0.5 rounded-full text-xs font-bold ${
                  isActive ? 'bg-white/30 text-white' : c.badge
                }`}>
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
            <div className="flex justify-center py-12">
              <LoadingSpinner text="Carregando..." />
            </div>
          ) : tabMessages.length === 0 ? (
            <div className="card-warm p-10 text-center">
              <span className="text-4xl block mb-2">{currentTab.emoji}</span>
              <p className="text-amber-700">Nenhuma mensagem {currentTab.label.toLowerCase()}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tabMessages.map((msg) => (
                <div key={msg.id} className="card-warm p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-semibold text-amber-900 text-sm">{msg.user_name}</p>
                      <p className="text-xs text-amber-500">{msg.user_phone} · {formatDate(msg.created_at)}</p>
                    </div>
                    <StatusBadge status={msg.status} />
                  </div>

                  <div className="bg-amber-50 rounded-lg p-3 mb-3">
                    <p className="text-xs font-medium text-amber-500 mb-0.5">Para: {msg.recipient}</p>
                    <p className="text-sm text-gray-700 leading-relaxed">"{msg.content}"</p>
                  </div>

                  {msg.admin_note && (
                    <p className="text-xs text-amber-600 italic mb-3">💬 {msg.admin_note}</p>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    {msg.status !== 'approved' && (
                      <button
                        onClick={() => updateStatus(msg.id, 'approved')}
                        disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 transition-colors disabled:opacity-50"
                      >
                        ✅ Aprovar
                      </button>
                    )}
                    {msg.status === 'approved' && (
                      <button
                        onClick={() => updateStatus(msg.id, 'read')}
                        disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg font-medium hover:bg-purple-200 transition-colors disabled:opacity-50"
                      >
                        🎤 Marcar lida
                      </button>
                    )}
                    {msg.status !== 'rejected' && (
                      <button
                        onClick={() => openNoteModal(msg, 'rejected')}
                        disabled={updating === msg.id}
                        className="text-xs px-3 py-1.5 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors disabled:opacity-50"
                      >
                        ❌ Negar
                      </button>
                    )}
                    <button
                      onClick={() => openNoteModal(msg, msg.status)}
                      className="text-xs px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg font-medium hover:bg-amber-200 transition-colors"
                    >
                      💬 Observação
                    </button>
                  </div>

                  {updating === msg.id && (
                    <div className="mt-2"><LoadingSpinner size="sm" /></div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal de observação / rejeição */}
      {noteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-warm p-5 w-full max-w-sm animate-slide-up">
            <h3 className="font-display text-lg font-semibold text-amber-900 mb-1">
              {noteModal.pendingStatus === 'rejected' ? 'Negar mensagem' : 'Adicionar observação'}
            </h3>
            <p className="text-xs text-amber-500 mb-4">Para: {noteModal.recipient}</p>

            <textarea
              className="input-warm resize-none mb-4"
              rows={3}
              placeholder="Observação para o usuário (opcional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="flex gap-2">
              <button
                onClick={() => { setNoteModal(null); setNote(''); }}
                className="flex-1 py-2.5 rounded-xl border border-amber-200 text-amber-700 text-sm font-medium hover:bg-amber-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => updateStatus(noteModal.id, noteModal.pendingStatus, note)}
                className="flex-1 btn-primary text-sm py-2.5"
              >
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
