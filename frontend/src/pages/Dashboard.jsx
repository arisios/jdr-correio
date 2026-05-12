import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import Bandeirinhas from '../components/Bandeirinhas';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const MAX_CONTENT = 300;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState('send');
  const [form, setForm] = useState({ recipient: '', content: '' });

  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await api.get('/messages/my');
      setMessages(data.messages);
    } catch {
      toast.error('Erro ao carregar mensagens');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.recipient.trim() || !form.content.trim()) {
      return toast.error('Preencha todos os campos');
    }
    setSending(true);
    try {
      await api.post('/messages', form);
      toast.success('Mensagem enviada! 💌');
      setForm({ recipient: '', content: '' });
      fetchMessages();
      setTab('history');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao enviar');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      <Bandeirinhas />

      {/* Header */}
      <header className="px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-amber-900">Correio do Amor</h1>
            <p className="text-xs text-amber-600">Olá, {user?.name?.split(' ')[0]}! 👋</p>
          </div>
          <button
            onClick={logout}
            className="text-sm text-amber-700 hover:text-amber-900 font-medium px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="max-w-lg mx-auto flex rounded-xl bg-amber-100 p-1">
          <button
            onClick={() => setTab('send')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === 'send' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700'}`}
          >
            💌 Enviar
          </button>
          <button
            onClick={() => { setTab('history'); fetchMessages(); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === 'history' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700'}`}
          >
            📋 Histórico
            {messages.length > 0 && <span className="ml-1.5 bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">{messages.length}</span>}
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 px-4 pb-8">
        <div className="max-w-lg mx-auto">

          {/* Send Tab */}
          {tab === 'send' && (
            <div className="card-warm p-5 animate-slide-up">
              <h2 className="font-display text-xl font-semibold text-amber-900 mb-1">
                Enviar mensagem
              </h2>
              <p className="text-sm text-amber-600 mb-5">
                Sua mensagem será analisada e lida no palco! 🎤
              </p>

              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-amber-800 mb-1.5">
                    Para quem é a mensagem?
                  </label>
                  <input
                    type="text"
                    className="input-warm"
                    placeholder="Nome do destinatário"
                    value={form.recipient}
                    onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                    maxLength={80}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-800 mb-1.5">
                    Sua mensagem
                    <span className={`ml-2 text-xs font-normal ${form.content.length > 270 ? 'text-rose-500' : 'text-amber-400'}`}>
                      {form.content.length}/{MAX_CONTENT}
                    </span>
                  </label>
                  <textarea
                    className="input-warm resize-none"
                    rows={5}
                    placeholder="Escreva sua mensagem de amor com carinho... 💛"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value.slice(0, MAX_CONTENT) })}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary w-full" disabled={sending}>
                  {sending ? (
                    <span className="flex items-center justify-center gap-2">
                      <LoadingSpinner size="sm" />
                      Enviando...
                    </span>
                  ) : 'Enviar mensagem 💌'}
                </button>
              </form>
            </div>
          )}

          {/* History Tab */}
          {tab === 'history' && (
            <div className="animate-slide-up">
              {loading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner text="Carregando mensagens..." />
                </div>
              ) : messages.length === 0 ? (
                <div className="card-warm p-10 text-center">
                  <span className="text-5xl block mb-3">💌</span>
                  <p className="font-display text-lg text-amber-800">Nenhuma mensagem ainda</p>
                  <p className="text-sm text-amber-500 mt-1">Envie sua primeira mensagem de amor!</p>
                  <button
                    onClick={() => setTab('send')}
                    className="btn-primary mt-4 text-sm"
                  >
                    Enviar agora
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div key={msg.id} className="card-warm p-4">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <span className="text-xs font-medium text-amber-500 uppercase tracking-wide">Para</span>
                          <p className="font-semibold text-amber-900">{msg.recipient}</p>
                        </div>
                        <StatusBadge status={msg.status} />
                      </div>

                      <p className="text-sm text-gray-700 leading-relaxed bg-amber-50 rounded-lg p-3">
                        "{msg.content}"
                      </p>

                      {msg.admin_note && (
                        <div className="mt-2 flex gap-2 items-start">
                          <span className="text-xs">💬</span>
                          <p className="text-xs text-amber-700 italic">{msg.admin_note}</p>
                        </div>
                      )}

                      <p className="text-xs text-amber-400 mt-2">{formatDate(msg.created_at)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Bandeirinhas />
    </div>
  );
}
