import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type FormEventHandler
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ParticleBackground from './ui/ParticleBackground';
import cms from './config/cms.sample.json';
import {
  variants,
  getHeadlineCopy,
  getCtaCopy,
  getSocialProofTitle
} from './config/variants';
import { track, ready } from './lib/analytics';
import {
  EV_MAP,
  computeProbWidth,
  formatCurrency,
  formatCountdown,
  getCountdownDeadline
} from './lib/utils';

const AMOUNTS = Object.keys(EV_MAP).map((value) => Number(value));

function useScrollEvent(thresholdPercent: number, callback: () => void) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let fired = false;
    const handler = () => {
      if (fired) return;
      const scrollTop = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        fired = true;
        callback();
        return;
      }
      const percent = (scrollTop / docHeight) * 100;
      if (percent >= thresholdPercent) {
        fired = true;
        callback();
        window.removeEventListener('scroll', handler);
      }
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [thresholdPercent, callback]);
}

function useSessionState<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const stored = window.sessionStorage.getItem(key);
      if (stored) return JSON.parse(stored) as T;
    } catch (err) {
      console.warn('Unable to access sessionStorage', err);
    }
    return initialValue;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(key, JSON.stringify(state));
    } catch (err) {
      console.warn('Unable to persist sessionStorage', err);
    }
  }, [key, state]);

  return [state, setState] as const;
}

const STREAK_POINTS = [70, 78, 84, 90];

function GradientBadge({ children }: { children: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 12px',
        borderRadius: 999,
        border: '1px solid rgba(233, 196, 106, 0.45)',
        background:
          'linear-gradient(135deg, rgba(233,196,106,0.3), rgba(9,13,18,0.7))',
        color: 'var(--accent-gold)',
        fontSize: 12,
        letterSpacing: 0.4
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden focusable="false">
        <path
          d="M12 2l3 6 6 .9-4.5 4.2 1 6-5.5-3-5.5 3 1-6L3 8.9 9 8z"
          fill="currentColor"
        />
      </svg>
      {children}
    </span>
  );
}

function GlassCard({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255,255,255,0.05)',
        background: 'linear-gradient(140deg, rgba(20,26,36,0.75), rgba(12,16,24,0.7))',
        boxShadow: '0 24px 40px rgba(5,9,15,0.45)',
        overflow: 'hidden',
        backdropFilter: 'blur(18px)',
        ...style
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          border: '1px solid rgba(255,255,255,0.04)'
        }}
      />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}

const shimmeringButtonStyle: CSSProperties = {
  position: 'relative',
  borderRadius: 'var(--radius-md)',
  padding: '16px 28px',
  border: '1px solid rgba(79, 177, 255, 0.45)',
  background:
    'linear-gradient(120deg, rgba(79,177,255,0.2), rgba(102, 233, 255, 0.05)), rgba(20,30,40,0.8)',
  color: 'var(--text-primary)',
  fontWeight: 600,
  overflow: 'hidden',
  boxShadow: '0 18px 30px rgba(11,18,28,0.5)',
  cursor: 'pointer',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease'
};

const shimmerOverlay: CSSProperties = {
  position: 'absolute',
  inset: 0,
  background:
    'linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.3) 50%, transparent 80%)',
  transform: 'translateX(-100%) rotate(10deg)',
  animation: 'shimmer 3.5s infinite',
  pointerEvents: 'none'
};

const shimmerKeyframes = `@keyframes shimmer { from { transform: translateX(-120%) rotate(10deg); } to { transform: translateX(120%) rotate(10deg); } }`;

function PhoneMock() {
  return (
    <div
      aria-hidden
      style={{
        position: 'relative',
        width: 240,
        height: 480,
        borderRadius: 36,
        background: 'linear-gradient(160deg, rgba(41,52,68,0.9), rgba(10,14,20,0.9))',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 35px 70px rgba(7, 12, 20, 0.6)',
        transform: 'rotate(-12deg)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      <div style={{ padding: '24px 20px 0', color: 'var(--text-secondary)', fontSize: 12 }}>
        Calshi Bot
      </div>
      <div style={{ padding: '0 20px', color: 'var(--text-primary)' }}>
        <div style={{ fontWeight: 600, fontSize: 26 }}>Streak watch</div>
        <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
          {STREAK_POINTS.map((value) => (
            <div
              key={value}
              style={{
                padding: '12px 14px',
                borderRadius: 16,
                background: 'rgba(18,24,32,0.7)',
                border: '1px solid rgba(255,255,255,0.05)'
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Day {value / 2}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>{value}% edge</span>
                <span
                  style={{
                    width: 56,
                    height: 6,
                    borderRadius: 999,
                    background:
                      'linear-gradient(90deg, rgba(79,177,255,0.4), rgba(79,177,255,0))'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: 20 }}>
        <div
          style={{
            borderRadius: 18,
            padding: '14px 16px',
            background: 'linear-gradient(140deg, rgba(79,177,255,0.4), rgba(10,12,18,0.6))'
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>Next trade</div>
          <div style={{ fontWeight: 600 }}>CPI Over 3.4%</div>
        </div>
      </div>
    </div>
  );
}

interface FaqState {
  id: string;
  open: boolean;
}

export default function App() {
  const [selectedAmount, setSelectedAmount] = useSessionState<number>('demo-amount', AMOUNTS[0]);
  const [probability, setProbability] = useState(62);
  const [faqState, setFaqState] = useState<FaqState[]>(() =>
    cms.faq.map((item) => ({ id: item.id, open: false }))
  );
  const [showSheet, setShowSheet] = useState(false);
  const countdownDeadline = useMemo(() => getCountdownDeadline(), []);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    ready();
    track('view_item');
  }, []);

  useScrollEvent(30, () => track('scroll_30'));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000 * 30);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const clamp = (value: number) => Math.min(98, Math.max(2, value));
    const base = 48 + selectedAmount / 2.6;
    setProbability(clamp(base));
  }, [selectedAmount]);

  const probabilityWidth = computeProbWidth(probability);
  const evValue = EV_MAP[selectedAmount];

  const socialProofTitle = getSocialProofTitle(variants.socialProof);
  const headlineCopy = getHeadlineCopy(variants.headline);
  const ctaCopy = getCtaCopy(variants.primaryCta);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const style = document.createElement('style');
    style.innerHTML = shimmerKeyframes;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const faqTracked = useRef(new Set<string>());

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    track('demo_interaction', { amount });
  };

  const handlePrimaryCta = () => {
    track('cta_click_preorder', { cta: variants.primaryCta });
    track('begin_checkout', { source: 'hero' });
    setShowSheet(true);
  };

  const handleFaqToggle = (id: string) => {
    setFaqState((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, open: !entry.open } : entry))
    );
    if (!faqTracked.current.has(id)) {
      faqTracked.current.add(id);
      track('faq_open', { id });
    }
  };

  const handleEmailSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    track('generate_lead', { email });
    event.currentTarget.reset();
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert('Thanks! We will be in touch shortly.');
    }
  };

  const handleCompletePreorder = () => {
    setShowSheet(false);
    track('purchase', { placeholder: true });
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert('Preorder placeholder recorded. We will notify you before launch.');
    }
  };

  const countdownRemaining = Math.max(0, countdownDeadline - now);

  return (
    <div style={{ position: 'relative', overflowX: 'clip' }}>
      <style>{shimmerKeyframes}</style>
      <ParticleBackground />
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backdropFilter: 'blur(16px)',
          background: 'linear-gradient(180deg, rgba(16,22,29,0.95), rgba(16,22,29,0.6))',
          borderBottom: '1px solid rgba(79,177,255,0.18)'
        }}
      >
        <nav
          aria-label="Primary"
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(79,177,255,0.35), rgba(12,15,22,0.9))',
                border: '1px solid rgba(79,177,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden focusable="false">
                <path
                  d="M4 5h16l-1.5 12.5a2 2 0 0 1-2 1.5H7.5a2 2 0 0 1-2-1.5L4 5z"
                  fill="rgba(79,177,255,0.35)"
                  stroke="rgba(79,177,255,0.7)"
                  strokeWidth="1.4"
                />
                <path
                  d="M9 9l3 3 6-6"
                  stroke="rgba(233,196,106,0.8)"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 1 }}>
                CALSHI BOT
              </div>
              <strong style={{ fontSize: 18 }}>Founders Launch</strong>
            </div>
          </div>
          <button
            onClick={handlePrimaryCta}
            style={{
              ...shimmeringButtonStyle,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12
            }}
            aria-label="Begin preorder flow"
          >
            <span>{ctaCopy}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: 'var(--accent-gold)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden focusable="false">
                <path
                  d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.5-4.8-2.6-4.8 2.6.9-5.5L4.2 8.7l5.4-.8z"
                  fill="rgba(233,196,106,0.5)"
                />
              </svg>
              Founders batch
            </span>
            <span style={shimmerOverlay} aria-hidden />
          </button>
        </nav>
      </header>

      <main>
        <section
          style={{
            position: 'relative',
            maxWidth: 1200,
            margin: '0 auto',
            padding: '80px 20px 64px',
            display: 'grid',
            gap: 48,
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'grid', gap: 20 }}>
            <GradientBadge>Founders preorder — limited wave</GradientBadge>
            <h1 style={{ fontSize: 42, margin: 0 }}>{headlineCopy}</h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 540, fontSize: 18 }}>
              Calshi Bot pairs probabilistic models with streak framing so you compound disciplined edge. Preview the automation
              flow and lock your founders pricing today.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                alignItems: 'center'
              }}
            >
              <button
                onClick={handlePrimaryCta}
                style={{ ...shimmeringButtonStyle, minWidth: 220 }}
                aria-label="Preorder Calshi Bot"
              >
                {ctaCopy}
                <span style={shimmerOverlay} aria-hidden />
              </button>
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 999,
                  border: '1px solid rgba(79,177,255,0.2)',
                  background: 'rgba(12,18,26,0.6)'
                }}
              >
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    border: '1px solid rgba(233,196,106,0.45)',
                    color: 'var(--accent-gold)',
                    fontSize: 12
                  }}
                >
                  $100 credit
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Payout boost on first wave
                </span>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                alignItems: 'center',
                color: 'var(--text-secondary)'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
                  <path
                    d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm-1 13-4-4 1.4-1.4L11 12.2l4.6-4.6L17 9z"
                    fill="rgba(98,255,188,0.6)"
                  />
                </svg>
                Ethical probability framing
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
                  <path
                    d="M4 5h16v14H4z"
                    fill="none"
                    stroke="rgba(79,177,255,0.5)"
                    strokeWidth="1.4"
                  />
                  <path d="M4 9h16" stroke="rgba(79,177,255,0.5)" strokeWidth="1.4" />
                </svg>
                Demo only — no real orders
              </span>
            </div>
          </div>
          <div style={{ position: 'relative', justifySelf: 'center' }}>
            <motion.div
              initial={{ rotate: -12, y: 24 }}
              animate={{ rotate: -8, y: 0 }}
              transition={{ type: 'spring', stiffness: 50, damping: 14 }}
            >
              <PhoneMock />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              style={{
                position: 'absolute',
                inset: 'auto auto 24px -40px',
                padding: '12px 18px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(12, 18, 24, 0.82)',
                border: '1px solid rgba(79,177,255,0.2)'
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Live streak preview</div>
              <strong style={{ fontSize: 20 }}>+3 days in the money</strong>
            </motion.div>
          </div>
        </section>

        <section
          aria-labelledby="demo-strip"
          style={{
            padding: '40px 20px 60px',
            background:
              'linear-gradient(180deg, rgba(9,12,18,0.8) 0%, rgba(12,16,24,0.9) 100%)',
            borderTop: '1px solid rgba(79,177,255,0.12)',
            borderBottom: '1px solid rgba(79,177,255,0.12)'
          }}
        >
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gap: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <h2 id="demo-strip" style={{ margin: 0, fontSize: 28 }}>
                Preview how the bot frames expected value
              </h2>
              <span style={{ alignSelf: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                Demo only — no real orders. Probabilities clamp at 2%–98%.
              </span>
            </div>
            <GlassCard>
              <div style={{ padding: 28, display: 'grid', gap: 24 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {AMOUNTS.map((amount) => {
                    const active = amount === selectedAmount;
                    return (
                      <button
                        key={amount}
                        onClick={() => handleAmountSelect(amount)}
                        aria-pressed={active}
                        aria-label={`Preview ${amount} dollar position`}
                        style={{
                          padding: '12px 18px',
                          borderRadius: 'var(--radius-md)',
                          border: active
                            ? '1px solid rgba(79,177,255,0.7)'
                            : '1px solid rgba(79,177,255,0.25)',
                          background: active
                            ? 'linear-gradient(135deg, rgba(79,177,255,0.26), rgba(12,18,26,0.8))'
                            : 'rgba(10, 15, 22, 0.6)',
                          color: 'inherit',
                          cursor: 'pointer'
                        }}
                      >
                        ${amount}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Estimated probability</div>
                  <div
                    style={{
                      width: '100%',
                      height: 14,
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(79,177,255,0.2)',
                      overflow: 'hidden'
                    }}
                    role="progressbar"
                    aria-valuenow={probabilityWidth}
                    aria-valuemin={2}
                    aria-valuemax={98}
                    aria-label="Probability bar"
                  >
                    <div
                      style={{
                        width: `${probabilityWidth}%`,
                        height: '100%',
                        background:
                          'linear-gradient(90deg, rgba(79,177,255,0.9), rgba(98,255,188,0.6))'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>2%</span>
                    <span>{probabilityWidth}%</span>
                    <span>98%</span>
                  </div>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gap: 12,
                    background: 'rgba(12, 18, 26, 0.7)',
                    padding: '20px 24px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(79,177,255,0.2)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Expected value</div>
                      <strong style={{ fontSize: 24 }}>{formatCurrency(evValue)}</strong>
                    </div>
                    <div>
                      <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Projected payout</div>
                      <strong style={{ fontSize: 24 }}>{formatCurrency(selectedAmount + evValue)}</strong>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 14 }}>
                    Locking your preorder keeps payout boosts active through your streak — so the longer you stay disciplined, the
                    more the bot leans into profitable setups.
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        <section
          style={{
            padding: '72px 20px',
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gap: 36
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 280 }}>
              <h2 style={{ margin: 0, fontSize: 32 }}>Why founders preorder converts</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>
                Keep your streak momentum with an account tuned for professional prediction market traders. Metallic finish,
                founders badge, and transparent countdown keep the experience premium — never manipulative.
              </p>
            </div>
            {variants.countdownEnabled && (
              <GlassCard style={{ padding: 24, minWidth: 260 }}>
                <div style={{ display: 'grid', gap: 8 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Founders wave ends in</span>
                  <strong style={{ fontSize: 28 }}>{formatCountdown(countdownRemaining)}</strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                    Countdown auto-adjusts if the next wave opens sooner.
                  </span>
                </div>
              </GlassCard>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gap: 24,
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))'
            }}
          >
            <GlassCard>
              <div style={{ padding: 28, display: 'grid', gap: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: 24 }}>Founders Preorder</h3>
                  <GradientBadge>Metallic gold tier</GradientBadge>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span style={{ textDecoration: 'line-through', color: 'var(--text-secondary)' }}>
                    {formatCurrency(cms.pricing.msrp)}
                  </span>
                  <strong style={{ fontSize: 36 }}>{formatCurrency(cms.pricing.founders)}</strong>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: 'linear-gradient(135deg, rgba(233,196,106,0.45), rgba(9,13,18,0.6))',
                      color: '#0b0f14',
                      fontWeight: 600,
                      fontSize: 12
                    }}
                  >
                    {Math.round(((cms.pricing.msrp - cms.pricing.founders) / cms.pricing.msrp) * 100)}% off
                  </span>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {cms.pricing.benefits.map((benefit) => (
                    <li key={benefit} style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden focusable="false">
                        <path
                          d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1 14-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9z"
                          fill="rgba(98,255,188,0.7)"
                        />
                      </svg>
                      {benefit}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handlePrimaryCta}
                  style={{ ...shimmeringButtonStyle, justifyContent: 'center' }}
                  aria-label="Begin preorder from pricing"
                >
                  {ctaCopy}
                  <span style={shimmerOverlay} aria-hidden />
                </button>
              </div>
            </GlassCard>

            <GlassCard>
              <div style={{ padding: 28, display: 'grid', gap: 18 }}>
                <h3 style={{ margin: 0, fontSize: 24 }}>{socialProofTitle}</h3>
                <div style={{ display: 'grid', gap: 16 }}>
                  {(variants.socialProof === 'metrics' ? cms.metrics : cms.testimonials).map((entry) => (
                    <div key={'label' in entry ? entry.label : entry.name}>
                      {'quote' in entry ? (
                        <blockquote style={{ margin: 0, color: 'var(--text-secondary)' }}>
                          “{entry.quote}”
                          <footer style={{ marginTop: 8, fontSize: 14 }}>
                            — {entry.name}, {entry.role}
                          </footer>
                        </blockquote>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 28 }}>{entry.value}</strong>
                          <span style={{ color: 'var(--text-secondary)' }}>{entry.label}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>
          </div>

          <div
            style={{
              display: 'grid',
              gap: 16,
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              alignItems: 'stretch'
            }}
          >
            {[{
              title: 'Secure checkout',
              description: 'AES-256 encrypted. We do not store payment details.'
            },
            {
              title: 'Refresh guarantee',
              description: 'If data quality slips, founders get prorated credits.'
            },
            {
              title: 'Limited wave',
              description: 'We onboard in batches to ensure every trader gets attention.'
            }].map((item) => (
              <GlassCard key={item.title} style={{ padding: 20 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden focusable="false">
                    <path
                      d="M12 2L4 6v6c0 5.25 3.45 10.74 8 12 4.55-1.26 8-6.75 8-12V6z"
                      fill="rgba(79,177,255,0.2)"
                      stroke="rgba(79,177,255,0.5)"
                      strokeWidth="1.3"
                    />
                  </svg>
                  <div>
                    <strong>{item.title}</strong>
                    <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>{item.description}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

        <section
          style={{
            padding: '72px 20px',
            background: 'linear-gradient(180deg, rgba(10,14,20,0.8), rgba(9,12,18,0.95))',
            borderTop: '1px solid rgba(79,177,255,0.14)'
          }}
        >
          <div
            style={{
              maxWidth: 1200,
              margin: '0 auto',
              display: 'grid',
              gap: 48,
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'
            }}
          >
            <div style={{ display: 'grid', gap: 18 }}>
              <h2 style={{ margin: 0, fontSize: 28 }}>Frequently asked</h2>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                Transparent answers before you preorder. Each FAQ opens once per session for analytics.
              </p>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {cms.faq.map((item) => {
                const open = faqState.find((entry) => entry.id === item.id)?.open;
                return (
                  <GlassCard key={item.id}>
                    <button
                      onClick={() => handleFaqToggle(item.id)}
                      aria-expanded={open}
                      aria-controls={`faq-${item.id}`}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '20px 24px',
                        background: 'transparent',
                        border: 'none',
                        color: 'inherit',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 16,
                        cursor: 'pointer'
                      }}
                    >
                      {item.question}
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden focusable="false">
                        <path
                          d="M12 15l-5-5h10z"
                          fill="rgba(79,177,255,0.6)"
                          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s ease' }}
                        />
                      </svg>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={`faq-${item.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div style={{ padding: '0 24px 24px', color: 'var(--text-secondary)' }}>{item.answer}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </section>

        <section
          style={{
            padding: '64px 20px',
            maxWidth: 800,
            margin: '0 auto',
            display: 'grid',
            gap: 24
          }}
        >
          <h2 style={{ margin: 0, fontSize: 28 }}>Stay in the loop</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Not ready to preorder? Join the waitlist and we’ll send signal breakdowns and launch windows.
          </p>
          <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <label htmlFor="email" className="visually-hidden">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@desk"
              style={{
                flex: 1,
                minWidth: 220,
                padding: '16px 18px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(79,177,255,0.2)',
                background: 'rgba(12,18,26,0.6)',
                color: 'inherit'
              }}
            />
            <button type="submit" style={{ ...shimmeringButtonStyle }}>
              Join waitlist
              <span style={shimmerOverlay} aria-hidden />
            </button>
          </form>
        </section>
      </main>

      <footer
        style={{
          padding: '32px 20px',
          borderTop: '1px solid rgba(79,177,255,0.1)',
          background: 'rgba(9,12,18,0.9)',
          color: 'var(--text-secondary)'
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between' }}>
          <span>© {new Date().getFullYear()} Calshi Bot</span>
          <span>Ethical streak-based probabilities. No fake urgency.</span>
        </div>
      </footer>

      <AnimatePresence>
        {showSheet && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Preorder preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(5,8,12,0.75)',
              display: 'grid',
              placeItems: 'center',
              padding: 20,
              zIndex: 30
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              style={{
                width: '100%',
                maxWidth: 420,
                background: 'rgba(12,18,26,0.96)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(79,177,255,0.25)',
                padding: 28,
                display: 'grid',
                gap: 18
              }}
            >
              <h2 style={{ margin: 0 }}>Preorder preview</h2>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                This is a placeholder preview. You’ll complete checkout securely once Calshi Bot opens to founders.
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Preorder credit</span>
                  <strong>{formatCurrency(100)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Founders price</span>
                  <strong>{formatCurrency(cms.pricing.founders)}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowSheet(false)}
                  style={{
                    padding: '12px 18px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'transparent',
                    color: 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
                <button onClick={handleCompletePreorder} style={{ ...shimmeringButtonStyle }}>
                  Complete preorder (placeholder)
                  <span style={shimmerOverlay} aria-hidden />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
