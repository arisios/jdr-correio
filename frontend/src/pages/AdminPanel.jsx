import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import Bandeirinhas from '../components/Bandeirinhas';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: '⏳ Em análise' },
  { value: 'approved', label: '✅ Aprovadas' },
  { value: 'rejected', label: '❌ Rejeitadas' },
  { value: 'read', label: '🎤 Lidas' },
];

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState('messages');
  const [updating, setUpdating] = useState(null);
  const [noteModal, setNoteModal] = useState(null);
  const [note, setNote] = useState('');

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/messages/all?status=${filter}`);
      setMessages(data.messages);
    } catch {
      toast.error('Erro ao carregar mensagens');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/messages/stats');
      setStats(data.stats);
    } catch {}
  };

  useEffect(() => { fetchMessages(); fetchStats(); }, [fetchMessages]);

  const updateStatus = async (id, status, adminNote = '') => {
    setUpdating(id);
    try {
      await api.patch(`/messages/${id}/status`, { status, admin_note: adminNote });
      toast.success('Status atualizado!');
      fetchMessages();
      fetchStats();
    } catch {
      toast.error('Erro ao atualizar');
    } finally {
      setUpdating(null);
      setNoteModal(null);
      setNote('');
    }
  };

  const openNoteModal = (msg) => {
    setNoteModal(msg);
    setNote(msg.admin_note || '');
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      <Bandeirinhas />

      <header className="px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-amber-900">Painel Admin</h1>
            <p className="text-xs text-amber-600">Correio do Amor — {user?.name}</p>
          </div>
          <button onClick={logout} className="text-sm text-amber-700 hover:text-amber-900 font-medium px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors">
            Sair
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="max-w-2xl mx-auto flex rounded-xl bg-amber-100 p-1">
          <button
            onClick={() => setTab('messages')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === 'messages' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700'}`}
          >
            💌 Mensagens
          </button>
          <button
            onClick={() => { setTab('stats'); fetchStats(); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === 'stats' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700'}`}
          >
            📊 Estatísticas
          </button>
        </div>
      </div>

      <main className="flex-1 px-4 pb-8">
        <div className="max-w-2xl mx-auto">

          {/* Messages Tab */}
          {tab === 'messages' && (
            <>
              {/* Filtros */}
              <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      filter === f.value
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-white text-amber-700 border border-amber-200 hover:border-amber-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner text="Carregando..." />
                </div>
              ) : messages.length === 0 ? (
                <div className="card-warm p-10 text-center">
                  <span className="text-4xl block mb-2">📭</span>
                  <p className="text-amber-700">Nenhuma mensagem encontrada</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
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

                      {/* Ações */}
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
                        {msg.status !== 'read' && msg.status === 'approved' && (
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
                            onClick={() => openNoteModal({ ...msg, pendingStatus: 'rejected' })}
                            disabled={updating === msg.id}
                            className="text-xs px-3 py-1.5 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors disabled:opacity-50"
                          >
                            ❌ Rejeitar
                          </button>
                        )}
                        <button
                          onClick={() => openNoteModal({ ...msg, pendingStatus: msg.status })}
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
            </>
          )}

          {/* Stats Tab */}
          {tab === 'stats' && stats && (
            <div className="animate-slide-up space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Total', value: stats.total, emoji: '📬', color: 'bg-amber-50 border-amber-200' },
                  { label: 'Usuários', value: stats.users, emoji: '👥', color: 'bg-blue-50 border-blue-200' },
                  { label: 'Em análise', value: stats.pending, emoji: '⏳', color: 'bg-yellow-50 border-yellow-200' },
                  { label: 'Aprovadas', value: stats.approved, emoji: '✅', color: 'bg-green-50 border-green-200' },
                  { label: 'Rejeitadas', value: stats.rejected, emoji: '❌', color: 'bg-red-50 border-red-200' },
                  { label: 'Lidas', value: stats.read, emoji: '🎤', color: 'bg-purple-50 border-purple-200' },
                ].map((s) => (
                  <div key={s.label} className={`card-warm p-4 text-center ${s.color}`}>
                    <span className="text-2xl block mb-1">{s.emoji}</span>
                    <p className="text-2xl font-bold text-amber-900">{s.value}</p>
                    <p className="text-xs text-amber-600">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal de observação */}
      {noteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-warm p-5 w-full max-w-sm animate-slide-up">
            <h3 className="font-display text-lg font-semibold text-amber-900 mb-1">
              {noteModal.pendingStatus === 'rejected' ? 'Rejeitar mensagem' : 'Adicionar observação'}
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
                {noteModal.pendingStatus === 'rejected' ? 'Rejeitar' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Bandeirinhas />
    </div>
  );
}
