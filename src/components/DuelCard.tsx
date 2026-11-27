import React from 'react';

export type DuelCardKind = 'M' | 'A' | 'E' | 'D' | 'G' | 'X' | 'Y' | 'BACK';

interface DuelCardProps {
  kind: DuelCardKind;
  /** Tamanho visual da carta na arena */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Destaque ativo (carta sendo lida / no cabeçote / no topo da Chain) */
  active?: boolean;
  /** Estado de erro (rejeitada / não casou) */
  error?: boolean;
  /** Estado de pareamento / sucesso */
  matched?: boolean;
  /** Número do elo na Chain (ex.: 1, 2, 3) */
  chainLink?: number;
  /** Etiqueta customizada no canto (ex.: "m", "X", "Y") */
  badge?: string;
  /** Título / tooltip */
  title?: string;
  onClick?: () => void;
}

function CardArtwork({ kind }: { kind: Exclude<DuelCardKind, 'BACK'> }) {
  switch (kind) {
    case 'D':
    case 'X':
      // Dragão Branco / Cósmico
      return (
        <svg viewBox="0 0 80 64" className="yg-card-svg" aria-hidden="true">
          <defs>
            <linearGradient id="drgBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f2b66" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            <linearGradient id="drgWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="55%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>
          <rect width="80" height="64" fill="url(#drgBg)" />
          <circle cx="40" cy="28" r="22" fill="#38bdf8" opacity="0.22" />
          {/* Asas */}
          <path
            d="M40 34 L8 12 L16 32 L6 38 L28 42 Z"
            fill="url(#drgWing)"
            stroke="#bae6fd"
            strokeWidth="1.2"
          />
          <path
            d="M40 34 L72 12 L64 32 L74 38 L52 42 Z"
            fill="url(#drgWing)"
            stroke="#bae6fd"
            strokeWidth="1.2"
          />
          {/* Corpo e cabeça do Dragão */}
          <path
            d="M40 12 L48 24 L45 48 L40 56 L35 48 L32 24 Z"
            fill="#f8fafc"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <polygon points="36,22 39,25 36,26" fill="#0ea5e9" />
          <polygon points="44,22 41,25 44,26" fill="#0ea5e9" />
          <path d="M32 14 L38 20 M48 14 L42 20" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'G':
    case 'Y':
      // Guerreiro Flamejante / Cavaleiro
      return (
        <svg viewBox="0 0 80 64" className="yg-card-svg" aria-hidden="true">
          <defs>
            <linearGradient id="warBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#431407" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
            <linearGradient id="warBlade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <rect width="80" height="64" fill="url(#warBg)" />
          <circle cx="40" cy="30" r="20" fill="#fb923c" opacity="0.22" />
          {/* Espadas cruzadas */}
          <line x1="16" y1="12" x2="64" y2="52" stroke="url(#warBlade)" strokeWidth="4" strokeLinecap="round" />
          <line x1="64" y1="12" x2="16" y2="52" stroke="url(#warBlade)" strokeWidth="4" strokeLinecap="round" />
          {/* Escudo central */}
          <path
            d="M40 12 L56 18 L54 36 C53 45 46 51 40 54 C34 51 27 45 26 36 L24 18 Z"
            fill="#1c1917"
            stroke="#fbbf24"
            strokeWidth="2.2"
          />
          <path d="M40 19 L40 46 M31 30 L49 30" stroke="#fb923c" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'M':
      // Carta Magia (Círculo Arcano)
      return (
        <svg viewBox="0 0 80 64" className="yg-card-svg" aria-hidden="true">
          <defs>
            <radialGradient id="splBg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#042f2e" />
            </radialGradient>
          </defs>
          <rect width="80" height="64" fill="url(#splBg)" />
          <circle cx="40" cy="32" r="22" fill="none" stroke="#99f6e4" strokeWidth="1.8" />
          <circle cx="40" cy="32" r="15" fill="none" stroke="#5eead4" strokeWidth="1.2" strokeDasharray="3 2" />
          <polygon
            points="40,12 56,43 24,43"
            fill="none"
            stroke="#f0fdfa"
            strokeWidth="1.6"
          />
          <polygon
            points="40,52 56,21 24,21"
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.4"
          />
          <circle cx="40" cy="32" r="5" fill="#ccfbf1" />
        </svg>
      );

    case 'A':
      // Carta Armadilha (Espelho / Prisma)
      return (
        <svg viewBox="0 0 80 64" className="yg-card-svg" aria-hidden="true">
          <defs>
            <radialGradient id="trpBg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#3b0764" />
            </radialGradient>
          </defs>
          <rect width="80" height="64" fill="url(#trpBg)" />
          <polygon
            points="40,8 66,32 40,56 14,32"
            fill="rgba(255,255,255,0.08)"
            stroke="#f5d0fe"
            strokeWidth="2"
          />
          <polygon
            points="40,16 55,32 40,48 25,32"
            fill="rgba(240,171,252,0.22)"
            stroke="#f0abfc"
            strokeWidth="1.5"
          />
          <path d="M12 32 L68 32 M40 8 L40 56" stroke="#fae8ff" strokeWidth="1" opacity="0.7" />
          <circle cx="40" cy="32" r="4.5" fill="#ffffff" />
        </svg>
      );

    case 'E':
      // Efeito de Monstro (Orbe Elétrico)
      return (
        <svg viewBox="0 0 80 64" className="yg-card-svg" aria-hidden="true">
          <defs>
            <radialGradient id="effBg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#451a03" />
            </radialGradient>
          </defs>
          <rect width="80" height="64" fill="url(#effBg)" />
          <path
            d="M44 8 L26 34 L39 34 L34 56 L55 28 L42 28 Z"
            fill="#fef3c7"
            stroke="#f97316"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

const CARD_META: Record<
  Exclude<DuelCardKind, 'BACK'>,
  {
    name: string;
    tag: string;
    frameClass: string;
    stars?: number;
    atk?: string;
    def?: string;
    paired?: boolean;
  }
> = {
  D: {
    name: 'DRAGÃO',
    tag: 'D',
    frameClass: 'yg-frame-dragon',
    stars: 8,
    atk: '3000',
    def: '2500',
  },
  G: {
    name: 'GUERREIRO',
    tag: 'G',
    frameClass: 'yg-frame-warrior',
    stars: 4,
    atk: '1800',
    def: '1500',
  },
  X: {
    name: 'DRAGÃO ✓',
    tag: 'X',
    frameClass: 'yg-frame-dragon yg-frame-paired',
    stars: 8,
    atk: '3000',
    def: '2500',
    paired: true,
  },
  Y: {
    name: 'GUERREIRO ✓',
    tag: 'Y',
    frameClass: 'yg-frame-warrior yg-frame-paired',
    stars: 4,
    atk: '1800',
    def: '1500',
    paired: true,
  },
  M: {
    name: 'MAGIA',
    tag: 'M',
    frameClass: 'yg-frame-spell',
  },
  A: {
    name: 'ARMADILHA',
    tag: 'A',
    frameClass: 'yg-frame-trap',
  },
  E: {
    name: 'EFEITO',
    tag: 'E',
    frameClass: 'yg-frame-effect',
  },
};

export const DuelCard: React.FC<DuelCardProps> = ({
  kind,
  size = 'md',
  active = false,
  error = false,
  matched = false,
  chainLink,
  badge,
  title,
  onClick,
}) => {
  if (kind === 'BACK') {
    return (
      <div
        className={`yg-card yg-size-${size} yg-frame-back ${active ? 'yg-active' : ''}`}
        title={title ?? 'Carta virada para baixo'}
        onClick={onClick}
      >
        <div className="yg-back-oval" />
      </div>
    );
  }

  const meta = CARD_META[kind];
  const isPaired = meta.paired || matched;

  return (
    <div
      className={`yg-card yg-size-${size} ${meta.frameClass} ${
        active ? 'yg-active' : ''
      } ${error ? 'yg-error' : ''} ${isPaired ? 'yg-matched' : ''} ${
        onClick ? 'yg-clickable' : ''
      }`}
      title={title ?? `${meta.name} (${meta.tag})`}
      onClick={onClick}
    >
      {/* Topo: Nome + símbolo */}
      <div className="yg-card-header">
        <span className="yg-card-name">{meta.name}</span>
        <span className="yg-card-sym">{badge ?? meta.tag}</span>
      </div>

      {/* Estrelas (só para monstros) */}
      {meta.stars && (
        <div className="yg-card-stars" aria-hidden="true">
          {'★'.repeat(Math.min(meta.stars, 4))}
        </div>
      )}

      {/* Arte SVG */}
      <div className="yg-card-art">
        <CardArtwork kind={kind} />
        {isPaired && (
          <div className="yg-paired-seal">
            <span>{kind === 'X' ? 'X' : kind === 'Y' ? 'Y' : '✓'}</span>
          </div>
        )}
        {error && (
          <div className="yg-error-seal">
            <span>✗</span>
          </div>
        )}
      </div>

      {/* Rodapé ATK/DEF ou tipo */}
      {meta.atk ? (
        <div className="yg-card-stats">
          <span>ATK {meta.atk}</span>
        </div>
      ) : (
        <div className="yg-card-type-bar">
          {kind === 'M' ? 'SPELL' : kind === 'A' ? 'TRAP' : 'EFFECT'}
        </div>
      )}

      {/* Badge de elo da Chain (CL 1, CL 2...) */}
      {chainLink !== undefined && (
        <div className="yg-chain-link" title={`Chain Link ${chainLink}`}>
          CL{chainLink}
        </div>
      )}
    </div>
  );
};
