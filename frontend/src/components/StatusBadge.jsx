import React from 'react';

const STATUS_MAP = {
  pending:  { label: 'Em análise',    emoji: '⏳', cls: 'status-pending'  },
  approved: { label: 'Aprovada',      emoji: '✅', cls: 'status-approved' },
  rejected: { label: 'Rejeitada',     emoji: '❌', cls: 'status-rejected' },
  read:     { label: 'Lida no palco', emoji: '🎤', cls: 'status-read'     },
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${info.cls}`}>
      <span>{info.emoji}</span>
      {info.label}
    </span>
  );
}
