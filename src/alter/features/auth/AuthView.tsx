import React, { useState } from 'react';
import { AlterLogoA } from '../../components/AlterLogoA';
import type { AuthCredentials, AuthMode, ThemeMode } from '../../types';

const IconMail = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

interface InputFieldProps {
  label: string;
  type?: string;
  placeholder: string;
  hint?: string;
  theme: ThemeMode;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  type = 'text',
  placeholder,
  hint,
  theme,
  value,
  onChange,
  required,
}) => {
  const isDark = theme === 'dark';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#334155',
        }}
      >
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          height: 40,
          padding: '0 14px',
          borderRadius: 10,
          backgroundColor: 'var(--alter-input-bg)',
          border: '1px solid var(--alter-input-border)',
          boxShadow: isDark ? 'inset 0 1px 2px rgba(0, 0, 0, 0.3)' : 'inset 0 1px 2px rgba(0, 0, 0, 0.03)',
          color: isDark ? '#ffffff' : '#0f172a',
          fontSize: 13,
          outline: 'none',
          transition: 'border-color 0.16s ease, box-shadow 0.16s ease',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#FF6B00';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 107, 0, 0.22)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)';
          e.currentTarget.style.boxShadow = isDark
            ? 'inset 0 1px 2px rgba(0, 0, 0, 0.3)'
            : 'inset 0 1px 2px rgba(0, 0, 0, 0.03)';
        }}
      />
      {hint && (
        <span style={{ fontSize: 11, color: isDark ? 'rgba(255, 255, 255, 0.4)' : '#64748b' }}>
          {hint}
        </span>
      )}
    </div>
  );
};

export interface AuthViewProps {
  theme: ThemeMode;
  isSubmitting: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
  onSubmit: (mode: AuthMode, credentials: AuthCredentials) => Promise<void>;
}

export const AuthView: React.FC<AuthViewProps> = ({
  theme,
  isSubmitting,
  errorMessage,
  onClearError,
  onSubmit,
}) => {
  const isDark = theme === 'dark';
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || errorMessage;

  const toggleAuthMode = () => {
    setLocalError(null);
    onClearError?.();
    setAuthMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setLocalError(null);

    if (authMode === 'signup' && password !== confirmPassword) {
      setLocalError('Les mots de passe ne correspondent pas.');
      return;
    }

    await onSubmit(authMode, {
      emailOrUsername,
      password,
      name: fullName,
      username,
    });
  };

  return (
    <main
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 16px',
        animation: 'alterPageFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        key={authMode}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: authMode === 'signup' ? 440 : 410,
          borderRadius: 28,
          padding: '30px 28px 26px',
          animation: 'alterPageFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          backgroundColor: 'var(--alter-glass-bg)',
          backdropFilter: 'blur(36px) saturate(190%)',
          WebkitBackdropFilter: 'blur(36px) saturate(190%)',
          border: '1px solid var(--alter-glass-border)',
          boxShadow: 'var(--alter-card-shadow)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: 1.5,
            background: isDark
              ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,1), transparent)',
          }}
        />

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlterLogoA size={56} glow />
          </div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              margin: '0 0 6px 0',
              color: 'var(--alter-text-primary)',
            }}
          >
            {authMode === 'signin' ? 'Connexion' : 'Créer un compte'}
          </h2>
          <p style={{ fontSize: 13, margin: 0, color: 'var(--alter-text-secondary)' }}>
            {authMode === 'signin'
              ? 'Connectez-vous à votre compte pour continuer'
              : 'Inscrivez-vous pour commencer'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {authMode === 'signup' && (
            <>
              <InputField
                label="Nom"
                placeholder="Reggie"
                value={fullName}
                onChange={setFullName}
                theme={theme}
                required
              />
              <InputField
                label="Nom d'utilisateur"
                placeholder="reggiekun"
                hint="3 à 20 caractères, lettres, chiffres, points et tirets bas uniquement"
                value={username}
                onChange={setUsername}
                theme={theme}
                required
              />
            </>
          )}

          <InputField
            label={authMode === 'signin' ? "E-mail ou nom d'utilisateur" : 'Adresse e-mail'}
            type={authMode === 'signin' ? 'text' : 'email'}
            placeholder={
              authMode === 'signin'
                ? "Entrez votre e-mail ou nom d'utilisateur"
                : 'reggie.fils-aime@alter.network'
            }
            value={emailOrUsername}
            onChange={setEmailOrUsername}
            theme={theme}
          />

          <div>
            <InputField
              label="Mot de passe"
              type="password"
              placeholder={authMode === 'signin' ? 'Entrez votre mot de passe' : 'Créez un mot de passe'}
              hint={authMode === 'signup' ? 'Au moins 8 caractères' : undefined}
              value={password}
              onChange={setPassword}
              theme={theme}
            />
            {authMode === 'signin' && (
              <div style={{ textAlign: 'right', marginTop: 4 }}>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: 11,
                    color: '#FF6B00',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Mot de passe oublié ?
                </button>
              </div>
            )}
          </div>

          {authMode === 'signup' && (
            <>
              <InputField
                label="Confirmer le mot de passe"
                type="password"
                placeholder="Confirmez votre mot de passe"
                value={confirmPassword}
                onChange={setConfirmPassword}
                theme={theme}
                required
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(255, 107, 0, 0.12)' : 'rgba(255, 107, 0, 0.08)',
                  border: isDark ? '1px solid rgba(255, 107, 0, 0.28)' : '1px solid rgba(255, 107, 0, 0.2)',
                  color: isDark ? '#FED7AA' : '#C2410C',
                  fontSize: 11,
                  lineHeight: 1.4,
                }}
              >
                <IconMail />
                <span>Nous vous enverrons un e-mail de confirmation après votre inscription pour valider votre compte.</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 11,
                    cursor: 'pointer',
                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#475569',
                  }}
                >
                  <input type="checkbox" required style={{ accentColor: '#FF6B00' }} />
                  <span>Je confirme avoir au moins 13 ans.</span>
                </label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 11,
                    cursor: 'pointer',
                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#475569',
                  }}
                >
                  <input type="checkbox" required style={{ accentColor: '#FF6B00' }} />
                  <span>
                    J'accepte les{' '}
                    <span style={{ color: '#FF6B00', fontWeight: 600 }}>Conditions d'utilisation</span> et reconnais la{' '}
                    <span style={{ color: '#FF6B00', fontWeight: 600 }}>Politique de confidentialité</span>.
                  </span>
                </label>
              </div>
            </>
          )}

          {displayError && (
            <div
              role="alert"
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: isDark ? '#FCA5A5' : '#DC2626',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              marginTop: 8,
              width: '100%',
              height: 42,
              borderRadius: 12,
              backgroundColor: '#FF6B00',
              backgroundImage: 'linear-gradient(135deg, #FF7A00 0%, #FF5100 100%)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 4px 18px rgba(255, 107, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.38)',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              cursor: isSubmitting ? 'wait' : 'pointer',
              opacity: isSubmitting ? 0.75 : 1,
              transition: 'transform 0.16s ease, box-shadow 0.16s ease',
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.transform = 'translateY(-1.5px)';
                e.currentTarget.style.boxShadow = '0 6px 24px rgba(255, 107, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.45)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 18px rgba(255, 107, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.38)';
            }}
          >
            {isSubmitting
              ? 'Connexion en cours...'
              : authMode === 'signin'
                ? 'Se connecter'
                : 'Créer un compte'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--alter-text-secondary)' }}>
            {authMode === 'signin' ? "Vous n'avez pas de compte ? " : 'Vous avez déjà un compte ? '}
            <button
              type="button"
              onClick={toggleAuthMode}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#FF6B00',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {authMode === 'signin' ? "S'inscrire" : 'Se connecter'}
            </button>
          </span>
        </div>

        <div
          style={{
            marginTop: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            fontSize: 11,
            color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#64748b',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, color: isDark ? 'rgba(255, 255, 255, 0.75)' : '#334155' }}>
              ALTER
            </span>
            <span>•</span>
            <span>© {new Date().getFullYear()} Tous droits réservés</span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AuthView;
