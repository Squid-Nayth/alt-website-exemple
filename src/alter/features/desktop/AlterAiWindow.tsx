import React, { useCallback, useEffect, useRef, useState } from 'react';
import { aiService } from '../../api/ai.service';
import { AlterOrbMascot } from '../../components/AlterOrbMascot';
import type { AiChatMessage, ThemeMode } from '../../types';

export interface AlterAiWindowProps {
  theme: ThemeMode;
  workspaceId: string;
  side?: { left?: number; right?: number };
  onClose: () => void;
}

const AI_WELCOME_MESSAGE =
  'Bonjour ! Je suis votre Assistant IA. Je suis à votre service pour vos tâches et questions quotidiennes !';

export const AlterAiWindow: React.FC<AlterAiWindowProps> = ({
  theme,
  workspaceId,
  side = { right: 24 },
  onClose,
}) => {
  const isDark = theme === 'dark';
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const activeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    });
  }, []);

  const streamAiResponse = useCallback(
    (fullText: string) => {
      if (activeIntervalRef.current) {
        clearInterval(activeIntervalRef.current);
        activeIntervalRef.current = null;
      }

      const messageId = 'ai-' + Date.now();
      setMessages((prev) => [...prev, { id: messageId, sender: 'ai', text: '', isStreaming: true }]);
      setIsSpeaking(true);

      let charIndex = 0;
      activeIntervalRef.current = setInterval(() => {
        charIndex += 2;
        const currentSub = fullText.slice(0, charIndex);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId
              ? { ...msg, text: currentSub, isStreaming: charIndex < fullText.length }
              : msg
          )
        );

        scrollToBottom();

        if (charIndex >= fullText.length) {
          if (activeIntervalRef.current) clearInterval(activeIntervalRef.current);
          activeIntervalRef.current = null;
          setIsSpeaking(false);
        }
      }, 22);
    },
    [scrollToBottom]
  );

  useEffect(() => {
    const welcomeTimer = setTimeout(() => {
      streamAiResponse(AI_WELCOME_MESSAGE);
    }, 120);

    return () => {
      clearTimeout(welcomeTimer);
      if (activeIntervalRef.current) {
        clearInterval(activeIntervalRef.current);
        activeIntervalRef.current = null;
      }
    };
  }, [streamAiResponse]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    if (activeIntervalRef.current) {
      clearInterval(activeIntervalRef.current);
      activeIntervalRef.current = null;
      setMessages((prev) => prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)));
    }

    setMessages((prev) => [...prev, { id: 'user-' + Date.now(), sender: 'user', text, isStreaming: false }]);
    setInputValue('');
    setIsThinking(true);
    setIsSpeaking(false);
    scrollToBottom();

    try {
      const reply = await aiService.sendPrompt(text, workspaceId);
      setIsThinking(false);
      streamAiResponse(reply);
    } catch {
      setIsThinking(false);
      streamAiResponse("Une erreur s'est produite lors du contact avec l'assistant.");
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        ...side,
        width: 380,
        height: 520,
        borderRadius: 24,
        zIndex: 90,
        backgroundColor: isDark ? 'rgba(18, 20, 29, 0.88)' : 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(36px) saturate(190%)',
        WebkitBackdropFilter: 'blur(36px) saturate(190%)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.95)',
        boxShadow: isDark
          ? '0 24px 60px rgba(0, 0, 0, 0.65), 0 8px 20px rgba(255, 107, 0, 0.25), inset 0 1.5px 0 rgba(255, 255, 255, 0.2)'
          : '0 24px 60px rgba(0, 20, 60, 0.15), 0 8px 20px rgba(255, 107, 0, 0.1), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        style={{
          height: 48,
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)' }}>
            Assistant IA
          </span>
          {isSpeaking && (
            <span
              style={{
                fontSize: 10,
                padding: '1px 7px',
                borderRadius: 999,
                backgroundColor: isDark ? 'rgba(255, 107, 0, 0.2)' : 'rgba(255, 107, 0, 0.12)',
                color: isDark ? '#FED7AA' : '#EA580C',
                fontWeight: 600,
              }}
            >
              En train d'écrire...
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'Assistant IA"
          title="Fermer"
          style={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
            color: isDark ? 'rgba(255, 255, 255, 0.8)' : '#64748b',
            cursor: 'pointer',
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          ×
        </button>
      </div>

      <div
        ref={chatContainerRef}
        style={{
          flex: 1,
          padding: 16,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0 6px' }}>
          <AlterOrbMascot size={44} mood={isSpeaking ? 'talking' : 'happy'} />
        </div>

        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '82%',
              padding: '10px 14px',
              borderRadius: m.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              backgroundColor: m.sender === 'user' ? '#FF6B00' : isDark ? 'rgba(255, 255, 255, 0.08)' : '#f1f5f9',
              color: m.sender === 'user' ? '#ffffff' : 'var(--alter-text-primary)',
              fontSize: 12.5,
              lineHeight: 1.45,
              boxShadow: m.sender === 'user' ? '0 2px 8px rgba(255, 107, 0, 0.35)' : 'none',
              wordBreak: 'break-word',
            }}
          >
            {m.text}
            {m.isStreaming && (
              <span
                style={{
                  display: 'inline-block',
                  width: 2,
                  height: 12,
                  marginLeft: 3,
                  verticalAlign: 'middle',
                  backgroundColor: '#FF6B00',
                  animation: 'inetkun-cursor-blink 0.7s infinite',
                }}
              />
            )}
          </div>
        ))}

        {isThinking && (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '8px 12px',
              borderRadius: 14,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#f1f5f9',
              fontSize: 11,
              color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span>L'Assistant IA réfléchit...</span>
          </div>
        )}
      </div>

      <div style={{ padding: '4px 14px', display: 'flex', flexDirection: 'column', gap: 5 }}>
        {[
          '• Quels sont mes clients dans la région New Jersey ?',
          "• Quel est mon agenda pour aujourd'hui ?",
          '• État des opportunités CRM',
        ].map((sug) => (
          <button
            key={sug}
            type="button"
            onClick={() => handleSend(sug.replace('• ', ''))}
            style={{
              textAlign: 'left',
              padding: '6px 10px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
              fontSize: 11,
              color: isDark ? '#FED7AA' : '#C2410C',
              cursor: 'pointer',
            }}
          >
            {sug}
          </button>
        ))}
      </div>

      <div style={{ padding: '10px 14px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Poser une question à l'Assistant IA..."
          style={{
            flex: 1,
            height: 38,
            borderRadius: 12,
            padding: '0 12px',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#f8fafc',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.1)',
            color: 'var(--alter-text-primary)',
            fontSize: 12,
            outline: 'none',
          }}
        />
        <button
          type="button"
          onClick={() => handleSend()}
          aria-label="Envoyer"
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: '#FF6B00',
            border: 'none',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(255, 107, 0, 0.4)',
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
};
