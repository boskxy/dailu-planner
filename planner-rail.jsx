/* Imperium — Right rail: Pulse, Key Objectives, Non-Negotiables, Idea Inbox, Distractions, Shutdown */

const { Card: DSCard, Badge: DSBadge, SegmentBar: DSSegmentBar } = window.KineticDuskDesignSystem_e8907c;

/* ── Completion ring (used by Non-Negotiables header) ── */
function NNRing({ checked, total }) {
  if (total === 0) return null;
  const r = 9, circ = 2 * Math.PI * r;
  const pct = checked / total;
  const allDone = checked === total;
  return React.createElement('svg', {
    width: 22, height: 22, style: { marginLeft: 'auto', flexShrink: 0 },
    'aria-label': checked + '/' + total + ' done',
  },
    React.createElement('circle', { cx:11, cy:11, r, fill:'none', stroke:'var(--accent-rest)', strokeWidth:2 }),
    pct > 0 && React.createElement('circle', {
      cx:11, cy:11, r, fill:'none',
      stroke: allDone ? 'var(--accent-pulse)' : 'var(--accent-ember)',
      strokeWidth: 2,
      strokeDasharray: (circ * pct).toFixed(2) + ' ' + (circ * (1 - pct)).toFixed(2),
      strokeLinecap: 'round',
      transform: 'rotate(-90 11 11)',
      style: { transition: 'stroke-dasharray 0.4s var(--ease-out)' },
    }),
  );
}

/* ── Pulse card ─────────────────────────────────────── */
function PulseCard() {
  const { day, routines, curDate } = usePlanner();
  const lines = React.useMemo(() => {
    if (!day) return ['Plan your first block to start the day'];
    const msgs = [];
    const activeRoutines = routines.filter(r => r.streak > 0);
    if (activeRoutines.length > 0) {
      const best = activeRoutines.reduce((a, b) => a.streak > b.streak ? a : b);
      msgs.push(best.title + ' streak: ' + best.streak + ' days 🔥');
    }
    const prevKey = addDays(curDate, -1);
    const prev    = PlannerStore.get('day:' + prevKey);
    if (prev) {
      msgs.push('Yesterday: ' + computeScore(prev.blocks) + '% done' +
        (prev.distractions > 0 ? ' · ' + prev.distractions + ' distraction' + (prev.distractions > 1 ? 's' : '') : ''));
    }
    const ideas = PlannerStore.get('ideas') || [];
    if (ideas.length > 0) msgs.push(ideas.length + ' idea' + (ideas.length > 1 ? 's' : '') + ' in inbox');
    if (msgs.length === 0) msgs.push('Plan your first block to start the day');
    return msgs.slice(0, 2);
  }, [day, routines, curDate]);

  return React.createElement(DSCard, { padding:'var(--sp-4)', style:{ marginBottom:'var(--sp-3)' } },
    React.createElement('div', { className:'imp-card-head' },
      React.createElement('span', { className:'imp-card-icon' }, '⚡'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, 'Pulse'),
    ),
    lines.map((line, i) => React.createElement('div', {
      key: i,
      className: 'kd-body',
      style: { marginTop: i === 0 ? 'var(--sp-2)' : 'var(--sp-1)', fontSize:13 },
    }, line)),
  );
}

/* ── Focus Timer card ──────────────────────────────── */
function FocusTimerCard() {
  const TIMER_KEY = 'imp-focus-timer';
  const PRESETS   = [25, 45, 60, 90];
  const { day }   = usePlanner();

  const [phase,         setPhase]         = React.useState('idle');
  const [remaining,     setRemaining]     = React.useState(0);
  const [durationMin,   setDurationMin]   = React.useState(25);
  const [linkedBlockId, setLinkedBlockId] = React.useState(null);
  const [customInput,   setCustomInput]   = React.useState('');

  const endTsRef      = React.useRef(null);
  const pauseRemRef   = React.useRef(null);
  const lbIdRef       = React.useRef(null);
  const durRef        = React.useRef(25);
  const dayRef        = React.useRef(day);
  const tickRef       = React.useRef(null);
  const flashRef      = React.useRef(null);
  const onCompleteRef = React.useRef(null);

  React.useEffect(() => { dayRef.current = day; }, [day]);
  React.useEffect(() => { lbIdRef.current = linkedBlockId; }, [linkedBlockId]);
  React.useEffect(() => { durRef.current = durationMin; }, [durationMin]);

  /* Current block overlapping the now-line */
  const currentBlock = React.useMemo(() => {
    if (!day) return null;
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    return day.blocks.find(b => {
      const bs = START_HOUR * 60 + b.startSlot * 30;
      return nowMin >= bs && nowMin < bs + b.span * 30;
    }) || null;
  }, [day]);

  const linkedBlock = React.useMemo(() =>
    (linkedBlockId && day) ? (day.blocks.find(b => b.id === linkedBlockId) || null) : null,
  [linkedBlockId, day]);

  /* ── Audio: ascending perfect fifth C5 → G5 ─────── */
  const playChime = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      [[523.25, 0, 1.2], [783.99, 0.44, 1.55]].forEach(function(note) {
        var freq = note[0], dt = note[1], dur = note[2];
        var osc = ac.createOscillator(), g = ac.createGain();
        osc.connect(g); g.connect(ac.destination);
        osc.type = 'sine'; osc.frequency.value = freq;
        var t = ac.currentTime + dt;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.start(t); osc.stop(t + dur + 0.05);
      });
    } catch(e) { /* audio unavailable */ }
  };

  /* ── Tab flash ───────────────────────────────────── */
  const stopFlash = () => {
    if (flashRef.current) { clearInterval(flashRef.current); flashRef.current = null; }
    document.title = document.title.replace(/^\u23f0 TIME'S UP \u2014 /, '');
  };
  const startFlash = () => {
    stopFlash();
    var alt = false;
    var base = document.title.replace(/^\u23f0 TIME'S UP \u2014 /, '');
    flashRef.current = setInterval(function() {
      alt = !alt;
      document.title = alt ? '\u23f0 TIME\u2019S UP \u2014 Imperium' : base;
    }, 800);
  };

  /* ── Notification ────────────────────────────────── */
  const sendNotif = (blockTitle) => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try { new Notification('Focus session complete', { body: blockTitle || 'Time to take a break.' }); }
    catch(e) {}
  };

  /* ── Complete ─────────────────────────────────────── */
  const handleComplete = () => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    var bid   = lbIdRef.current;
    var d     = dayRef.current;
    var title = (bid && d) ? ((d.blocks.find(b => b.id === bid) || {}).title || null) : null;
    setPhase('complete'); setRemaining(0);
    PlannerStore.set(TIMER_KEY, { phase: 'complete', linkedBlockId: bid, durationMin: durRef.current });
    playChime();
    startFlash();
    sendNotif(title);
    if (bid) window.dispatchEvent(new CustomEvent('imp-pulse-block', { detail: { blockId: bid } }));
  };
  onCompleteRef.current = handleComplete;

  /* ── Tick ─────────────────────────────────────────── */
  const startTick = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(function() {
      var ts = endTsRef.current;
      if (!ts) return;
      var rem = Math.max(0, ts - Date.now());
      setRemaining(Math.round(rem / 1000));
      if (rem <= 0) { clearInterval(tickRef.current); tickRef.current = null; onCompleteRef.current && onCompleteRef.current(); }
    }, 500);
  };

  /* ── Restore from storage ────────────────────────── */
  React.useEffect(() => {
    var s = PlannerStore.get(TIMER_KEY);
    if (!s) return;
    var dur = s.durationMinutes || s.durationMin || 25;

    if (s.paused && s.pauseRemainingMs != null) {
      pauseRemRef.current = s.pauseRemainingMs;
      lbIdRef.current = s.linkedBlockId || null;
      durRef.current  = dur;
      setPhase('paused');
      setRemaining(Math.round(s.pauseRemainingMs / 1000));
      setDurationMin(dur);
      setLinkedBlockId(s.linkedBlockId || null);
      return;
    }

    if (s.endTimestamp && s.endTimestamp > Date.now()) {
      endTsRef.current = s.endTimestamp;
      lbIdRef.current  = s.linkedBlockId || null;
      durRef.current   = dur;
      setPhase('running');
      setDurationMin(dur);
      setLinkedBlockId(s.linkedBlockId || null);
      startTick();
      return;
    }

    if (s.phase === 'complete') {
      lbIdRef.current = s.linkedBlockId || null;
      durRef.current  = dur;
      setPhase('complete');
      setLinkedBlockId(s.linkedBlockId || null);
      setDurationMin(dur);
      startFlash();
      return;
    }

    PlannerStore.del(TIMER_KEY);
  }, []); // mount-only

  /* ── Cleanup ─────────────────────────────────────── */
  React.useEffect(() => () => {
    if (tickRef.current) clearInterval(tickRef.current);
    stopFlash();
  }, []); // mount-only

  /* ── Actions ─────────────────────────────────────── */
  const startTimer = (minutes, blockId) => {
    if (phase === 'running' || phase === 'paused') {
      if (!window.confirm('End current focus session and start a new one?')) return;
      if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    }
    stopFlash();
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    var dur = Math.max(1, Math.min(180, parseInt(String(minutes), 10) || 25));
    var end = Date.now() + dur * 60 * 1000;
    endTsRef.current = end; lbIdRef.current = blockId || null; durRef.current = dur;
    setPhase('running'); setDurationMin(dur); setLinkedBlockId(blockId || null); setRemaining(dur * 60);
    PlannerStore.set(TIMER_KEY, { endTimestamp: end, durationMinutes: dur, linkedBlockId: blockId || null, paused: false, pauseRemainingMs: null });
    startTick();
  };

  const pauseTimer = () => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    var rem = Math.max(0, (endTsRef.current || Date.now()) - Date.now());
    pauseRemRef.current = rem;
    setPhase('paused'); setRemaining(Math.round(rem / 1000));
    PlannerStore.set(TIMER_KEY, { paused: true, pauseRemainingMs: rem, durationMinutes: durRef.current, linkedBlockId: lbIdRef.current, endTimestamp: endTsRef.current });
  };

  const resumeTimer = () => {
    var end = Date.now() + (pauseRemRef.current || 0);
    endTsRef.current = end;
    setPhase('running');
    PlannerStore.set(TIMER_KEY, { endTimestamp: end, durationMinutes: durRef.current, linkedBlockId: lbIdRef.current, paused: false, pauseRemainingMs: null });
    startTick();
  };

  const stopTimer = () => {
    if (!window.confirm('End focus session?')) return;
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    stopFlash();
    endTsRef.current = null; pauseRemRef.current = null; lbIdRef.current = null;
    setPhase('idle'); setLinkedBlockId(null); setRemaining(0);
    PlannerStore.del(TIMER_KEY);
  };

  const dismiss = () => {
    stopFlash();
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    endTsRef.current = null; pauseRemRef.current = null; lbIdRef.current = null;
    setPhase('idle'); setLinkedBlockId(null); setRemaining(0);
    PlannerStore.del(TIMER_KEY);
  };

  const startBreak = () => {
    stopFlash();
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    endTsRef.current = null; pauseRemRef.current = null;
    PlannerStore.del(TIMER_KEY);
    var dur = 5, end = Date.now() + dur * 60 * 1000;
    endTsRef.current = end; lbIdRef.current = null; durRef.current = dur;
    setPhase('running'); setDurationMin(dur); setLinkedBlockId(null); setRemaining(dur * 60);
    PlannerStore.set(TIMER_KEY, { endTimestamp: end, durationMinutes: dur, linkedBlockId: null, paused: false, pauseRemainingMs: null });
    startTick();
  };

  /* ── Helpers ─────────────────────────────────────── */
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const pct = durationMin > 0 ? Math.min(1, 1 - remaining / (durationMin * 60)) : 0;
  const prefRM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Running / Paused ────────────────────────────── */
  if (phase === 'running' || phase === 'paused') {
    return React.createElement(DSCard, {
      padding: 'var(--sp-4)',
      style: { marginBottom: 'var(--sp-3)', position: 'relative', overflow: 'hidden' },
    },
      React.createElement('div', { className: 'imp-card-head', style: { marginBottom: 'var(--sp-2)' } },
        React.createElement('span', { className: 'imp-card-icon' }, '\u23f1'),
        React.createElement('span', { className: 'kd-title', style: { fontSize: 14 } },
          phase === 'paused' ? 'Focus Timer \u00b7 Paused' : 'Focus Timer',
        ),
      ),
      React.createElement('div', { style: { textAlign: 'center', padding: 'var(--sp-1) 0 var(--sp-2)' } },
        React.createElement('div', {
          style: {
            fontSize: 54, fontWeight: 600, lineHeight: 1, letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
            color: phase === 'paused' ? 'var(--text-secondary)' : 'var(--accent-ember)',
            textShadow: phase === 'paused' ? 'none' : '0 0 28px rgba(255,90,31,0.35)',
            transition: prefRM ? 'none' : 'color 0.3s',
          },
        }, fmt(remaining)),
        React.createElement('div', {
          style: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, fontStyle: phase === 'paused' ? 'italic' : 'normal' },
        }, phase === 'paused' ? 'Paused' : (linkedBlock ? linkedBlock.title : 'Focus session')),
      ),
      React.createElement('div', { style: { display: 'flex', gap: 'var(--sp-2)', justifyContent: 'center', marginBottom: 'var(--sp-1)' } },
        phase === 'running'
          ? React.createElement('button', { className: 'imp-pill-btn', onClick: pauseTimer }, 'Pause')
          : React.createElement('button', { className: 'imp-pill-btn primary', onClick: resumeTimer }, 'Resume'),
        React.createElement('button', { className: 'imp-pill-btn danger', onClick: stopTimer }, 'Stop'),
      ),
      React.createElement('div', { style: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.06)' } },
        React.createElement('div', {
          style: {
            height: '100%', background: 'var(--accent-ember)', borderRadius: '0 2px 2px 0',
            width: (pct * 100).toFixed(1) + '%',
            transition: prefRM ? 'none' : 'width 0.6s linear',
          },
        }),
      ),
    );
  }

  /* ── Complete ────────────────────────────────────── */
  if (phase === 'complete') {
    return React.createElement(DSCard, {
      padding: 'var(--sp-4)',
      style: {
        marginBottom: 'var(--sp-3)',
        animation: prefRM ? 'none' : 'imp-nudge 2s ease-in-out infinite',
      },
    },
      React.createElement('div', { className: 'imp-card-head', style: { marginBottom: 'var(--sp-3)' } },
        React.createElement('span', { className: 'imp-card-icon' }, '\u23f1'),
        React.createElement('span', { className: 'kd-title', style: { fontSize: 14 } }, 'Focus Timer'),
      ),
      React.createElement('div', { style: { textAlign: 'center', paddingBottom: 'var(--sp-3)' } },
        React.createElement('div', { style: { fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--accent-ember)' } }, 'DONE'),
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 } },
          linkedBlock ? linkedBlock.title : (durationMin + ' min session complete'),
        ),
      ),
      React.createElement('div', { style: { display: 'flex', gap: 'var(--sp-2)', justifyContent: 'center' } },
        React.createElement('button', { className: 'imp-pill-btn', onClick: startBreak }, 'Start break (5m)'),
        React.createElement('button', { className: 'imp-pill-btn primary', onClick: dismiss }, 'Dismiss'),
      ),
    );
  }

  /* ── Idle ────────────────────────────────────────── */
  return React.createElement(DSCard, { padding: 'var(--sp-4)', style: { marginBottom: 'var(--sp-3)' } },
    React.createElement('div', { className: 'imp-card-head' },
      React.createElement('span', { className: 'imp-card-icon' }, '\u23f1'),
      React.createElement('span', { className: 'kd-title', style: { fontSize: 14 } }, 'Focus Timer'),
    ),

    currentBlock && React.createElement('div', {
      style: {
        display: 'inline-flex', alignItems: 'center', gap: 5,
        background: 'rgba(255,90,31,0.10)', border: '1px solid rgba(255,90,31,0.22)',
        borderRadius: 'var(--r-pill)', padding: '3px 10px',
        fontSize: 11, color: 'var(--accent-ember)', marginTop: 'var(--sp-2)', maxWidth: '100%',
      },
    },
      React.createElement('span', null, '\u25c9'),
      React.createElement('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 } }, currentBlock.title),
    ),

    React.createElement('div', { style: { display: 'flex', gap: 'var(--sp-1)', flexWrap: 'wrap', marginTop: 'var(--sp-2)' } },
      PRESETS.map(min => React.createElement('button', {
        key: min, className: 'imp-pill-btn',
        style: { fontSize: 12, padding: '5px 12px' },
        onClick: () => startTimer(min, currentBlock ? currentBlock.id : null),
      }, min + 'm')),
    ),

    React.createElement('div', { style: { display: 'flex', gap: 'var(--sp-2)', alignItems: 'center', marginTop: 'var(--sp-2)' } },
      React.createElement('input', {
        className: 'imp-add-input',
        type: 'number', min: 1, max: 180,
        placeholder: 'Custom min\u2026',
        value: customInput,
        onChange: (e) => setCustomInput(e.target.value),
        onKeyDown: (e) => {
          if (e.key === 'Enter' && customInput.trim()) {
            startTimer(customInput, currentBlock ? currentBlock.id : null);
            setCustomInput('');
          }
        },
        style: { maxWidth: 110, padding: '5px 10px' },
      }),
      customInput.trim() ? React.createElement('button', {
        className: 'imp-pill-btn primary',
        style: { fontSize: 12, padding: '5px 12px' },
        onClick: () => { startTimer(customInput, currentBlock ? currentBlock.id : null); setCustomInput(''); },
      }, 'Start') : null,
    ),

    React.createElement('div', {
      style: { fontSize: 11, color: 'var(--text-tertiary)', marginTop: 'var(--sp-2)', letterSpacing: '0.03em' },
    }, 'Tap a duration to start'),
  );
}

/* ── Key Objectives card ────────────────────────────── */
function ObjectivesCard() {
  const { day, toggleObjective, addObjective, removeObjective, updateObjective, setHighlightObj } = usePlanner();
  const [newText, setNewText] = React.useState('');
  if (!day) return null;
  const objs = day.objectives;

  return React.createElement(DSCard, { padding:'var(--sp-4)', style:{ marginBottom:'var(--sp-3)' } },
    React.createElement('div', { className:'imp-card-head' },
      React.createElement('span', { className:'imp-card-icon' }, '◎'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, 'Key Objectives'),
    ),
    React.createElement('div', { className:'imp-obj-list' },
      objs.map((o, idx) => React.createElement('div', {
        key: o.id,
        className: 'imp-obj-item' + (o.checked ? ' done' : ''),
        onMouseEnter: () => setHighlightObj(o.id),
        onMouseLeave: () => setHighlightObj(null),
      },
        React.createElement('span', { className:'imp-obj-num kd-micro' }, idx + 1),
        React.createElement('button', {
          className: 'imp-obj-check' + (o.checked ? ' done' : ''),
          onClick: () => toggleObjective(o.id),
        }, o.checked && React.createElement('span', null, '✓')),
        React.createElement('input', {
          className: 'imp-obj-text' + (o.checked ? ' strikethrough' : ''),
          value: o.text,
          onChange: (e) => updateObjective(o.id, { text: e.target.value }),
        }),
        React.createElement('button', {
          className: 'imp-obj-del',
          onClick: () => removeObjective(o.id),
          'aria-label': 'Remove objective',
        }, '✕'),
      )),
    ),
    objs.length < 3 && React.createElement('div', { className:'imp-obj-add' },
      React.createElement('input', {
        className: 'imp-add-input', value: newText,
        onChange: (e) => setNewText(e.target.value),
        onKeyDown: (e) => { if (e.key === 'Enter' && newText.trim()) { addObjective(newText); setNewText(''); } },
        placeholder: 'Add objective…',
      }),
    ),
  );
}

/* ── Non-Negotiables card ───────────────────────────── */
function NonNegotiablesCard() {
  const { nonNegs, day, toggleNonNeg, addNonNeg, removeNonNeg, renameNonNeg } = usePlanner();
  const [newText, setNewText] = React.useState('');
  if (!day) return null;

  const checked = nonNegs.filter(nn => day.nonNegChecked?.[nn.id]).length;
  const total   = nonNegs.length;

  return React.createElement(DSCard, { padding:'var(--sp-4)', style:{ marginBottom:'var(--sp-3)' } },
    React.createElement('div', { className:'imp-card-head' },
      React.createElement('span', { className:'imp-card-icon' }, '◻'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, 'Non-Negotiables'),
      React.createElement(NNRing, { checked, total }),
    ),

    React.createElement('div', { className:'imp-nn-list' },
      nonNegs.map(nn => {
        const isDone = !!day.nonNegChecked?.[nn.id];
        return React.createElement('div', { key: nn.id, className:'imp-nn-item' },
          React.createElement('button', {
            className: 'imp-obj-check' + (isDone ? ' done' : ''),
            onClick: () => toggleNonNeg(nn.id),
            'aria-label': isDone ? 'Uncheck' : 'Check',
          }, isDone && React.createElement('span', null, '✓')),
          React.createElement('input', {
            className: 'imp-obj-text' + (isDone ? ' strikethrough' : ''),
            value: nn.title,
            onChange: (e) => renameNonNeg(nn.id, e.target.value),
          }),
          nn.streak > 0 && React.createElement('span', { className:'imp-nn-streak' }, '🔥 ' + nn.streak),
          React.createElement('button', {
            className: 'imp-obj-del imp-nn-del',
            onClick: () => removeNonNeg(nn.id),
            'aria-label': 'Remove',
          }, '✕'),
        );
      }),
    ),

    nonNegs.length < 8 && React.createElement('div', { className:'imp-obj-add', style:{ marginTop:'var(--sp-2)' } },
      React.createElement('input', {
        className: 'imp-add-input', value: newText,
        onChange: (e) => setNewText(e.target.value),
        onKeyDown: (e) => {
          if (e.key === 'Enter' && newText.trim()) { addNonNeg(newText); setNewText(''); }
        },
        placeholder: 'Add item…',
      }),
    ),
  );
}

/* ── Idea Inbox card ────────────────────────────────── */
function IdeaInboxCard() {
  const { ideas, addIdea, removeIdea } = usePlanner();
  const [newText, setNewText] = React.useState('');

  return React.createElement(DSCard, { padding:'var(--sp-4)', style:{ marginBottom:'var(--sp-3)' } },
    React.createElement('div', { className:'imp-card-head' },
      React.createElement('span', { className:'imp-card-icon' }, '💡'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, 'Idea Inbox'),
    ),
    React.createElement('div', { className:'imp-idea-add' },
      React.createElement('input', {
        className: 'imp-add-input', value: newText,
        onChange: (e) => setNewText(e.target.value),
        onKeyDown: (e) => { if (e.key === 'Enter' && newText.trim()) { addIdea(newText); setNewText(''); } },
        placeholder: 'Capture an idea…',
      }),
      React.createElement('button', {
        className: 'imp-add-btn',
        onClick: () => { if (newText.trim()) { addIdea(newText); setNewText(''); } },
        disabled: !newText.trim(),
      }, '＋'),
    ),
    ideas.length > 0 && React.createElement('div', { className:'imp-idea-list' },
      ideas.map(idea => React.createElement('div', { key: idea.id, className:'imp-idea-item' },
        React.createElement('span', { className:'imp-idea-dot' }),
        React.createElement('span', { className:'imp-idea-text' }, idea.text),
        React.createElement('button', {
          className: 'imp-idea-del',
          onClick: () => removeIdea(idea.id),
          'aria-label': 'Remove idea',
        }, '✕'),
      )),
    ),
  );
}

/* ── Distractions card ──────────────────────────────── */
function DistractionsCard() {
  const { day, incrementDistraction, decrementDistraction } = usePlanner();
  const [flash, setFlash] = React.useState(false);
  if (!day) return null;
  const count = day.distractions || 0;
  const handleTap = () => { incrementDistraction(); setFlash(true); setTimeout(() => setFlash(false), 300); };

  return React.createElement(DSCard, { padding:'var(--sp-4)', style:{ marginBottom:'var(--sp-3)' } },
    React.createElement('div', { className:'imp-card-head' },
      React.createElement('span', { className:'imp-card-icon' }, '⊘'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, 'Distractions'),
    ),
    React.createElement('button', {
      className: 'imp-distraction-tap' + (flash ? ' flash' : ''),
      onClick: handleTap,
    },
      React.createElement('span', { className:'imp-distraction-count' }, count),
      React.createElement('span', { className:'imp-distraction-label kd-micro' }, 'TAP TO LOG'),
    ),
    count > 0 && React.createElement('button', { className:'imp-distraction-undo', onClick: decrementDistraction }, 'Undo'),
  );
}

/* ── Shutdown card ──────────────────────────────────── */
function ShutdownCard() {
  const { day, updateShutdown, curDate } = usePlanner();
  const [expanded, setExpanded] = React.useState(false);
  if (!day) return null;
  const sd     = day.shutdown;
  const isToday = curDate === todayKey();
  const now    = new Date();
  const shouldNudge = isToday && now.getHours() >= 20 && now.getMinutes() >= 30 && !sd.closed;

  const catHours = React.useMemo(() => {
    if (!day) return [];
    const totals = {};
    day.blocks.forEach(b => { const h = (b.span * 30) / 60; totals[b.category] = (totals[b.category] || 0) + h; });
    return CAT_KEYS.filter(k => totals[k] > 0).map(k => ({ key:k, hours:totals[k], color:CATEGORIES[k].color, label:CATEGORIES[k].label }));
  }, [day]);
  const totalHours = catHours.reduce((s, c) => s + c.hours, 0);

  const handleNumberChange = (field, value) => updateShutdown({ [field]: value === '' ? null : Number(value) });
  const handleImprove = (idx, value) => {
    const imps = [...(sd.improvements || ['','',''])];
    imps[idx] = value;
    updateShutdown({ improvements: imps });
  };
  const handleStepper = (field, delta) => updateShutdown({ [field]: Math.max(0, (sd[field] || 0) + delta) });

  return React.createElement(DSCard, {
    padding: 'var(--sp-4)',
    style: { marginBottom: 'var(--sp-3)' },
    className: shouldNudge ? 'imp-nudge' : '',
  },
    React.createElement('button', {
      className: 'imp-shutdown-toggle',
      onClick: () => setExpanded(!expanded),
    },
      React.createElement('span', { className:'imp-card-icon' }, sd.closed ? '✓' : '☾'),
      React.createElement('span', { className:'kd-title', style:{ fontSize:14 } }, sd.closed ? 'Day Closed' : 'Close Out the Day'),
      React.createElement('span', { className:'imp-chevron' + (expanded ? ' open' : '') }, '▾'),
    ),

    expanded && React.createElement('div', { className:'imp-shutdown-body' },
      totalHours > 0 && React.createElement('div', { className:'imp-cat-bar-wrap' },
        React.createElement('div', { className:'imp-cat-bar' },
          catHours.map(c => React.createElement('div', { key:c.key, className:'imp-cat-bar-seg', style:{ flex:c.hours, background:c.color }, title:c.label+': '+c.hours.toFixed(1)+'h' })),
        ),
        React.createElement('div', { className:'imp-cat-bar-labels' },
          catHours.map(c => React.createElement('span', { key:c.key, className:'kd-micro', style:{ color:c.color } }, c.label+' '+c.hours.toFixed(1)+'h')),
        ),
      ),

      React.createElement('div', { className:'imp-sd-numbers' },
        ['hours','focus','output'].map(field => React.createElement('div', { key:field, className:'imp-sd-num-group' },
          React.createElement('label', { className:'kd-micro' }, field.toUpperCase()),
          React.createElement('input', {
            type:'number', className:'imp-sd-input',
            value: sd[field] == null ? '' : sd[field],
            onChange: (e) => handleNumberChange(field, e.target.value),
            placeholder:'0',
          }),
        )),
      ),

      React.createElement('div', { className:'imp-sd-section' },
        React.createElement('label', { className:'kd-micro' }, 'HOW COULD I IMPROVE?'),
        (sd.improvements || ['','','']).map((imp, idx) => React.createElement('input', {
          key:idx, className:'imp-sd-text-input', value:imp,
          onChange: (e) => handleImprove(idx, e.target.value),
          placeholder: 'Improvement ' + (idx + 1) + '…',
        })),
      ),

      React.createElement('div', { className:'imp-sd-steppers' },
        [['callsBooked','Calls Booked'],['callsConducted','Calls Conducted']].map(([field, label]) =>
          React.createElement('div', { key:field, className:'imp-sd-stepper' },
            React.createElement('label', { className:'kd-micro' }, label.toUpperCase()),
            React.createElement('div', { className:'imp-stepper-controls' },
              React.createElement('button', { className:'imp-stepper-btn', onClick: () => handleStepper(field,-1) }, '−'),
              React.createElement('span',  { className:'imp-stepper-val' }, sd[field] || 0),
              React.createElement('button', { className:'imp-stepper-btn', onClick: () => handleStepper(field,+1) }, '＋'),
            ),
          ),
        ),
      ),

      !sd.closed
        ? React.createElement('button', { className:'imp-close-day-btn', onClick: () => updateShutdown({ closed:true }) }, 'Close Day')
        : React.createElement('div', { className:'imp-day-closed' }, React.createElement(DSBadge, { tone:'good', icon:'✓' }, 'Day Closed')),
    ),
  );
}

/* ── Right rail container ───────────────────────────── */
function PlannerRail() {
  const { carry, acceptCarry, dismissCarry } = usePlanner();

  return React.createElement('div', { className:'imp-rail' },
    carry && React.createElement('div', { className:'imp-carry' },
      React.createElement('span', { className:'kd-body' }, carry.length + ' unfinished from yesterday — pull them in?'),
      React.createElement('div', { className:'imp-carry-actions' },
        React.createElement('button', { className:'imp-pill-btn primary', onClick:acceptCarry }, 'Pull In'),
        React.createElement('button', { className:'imp-pill-btn',         onClick:dismissCarry }, 'Skip'),
      ),
    ),

    React.createElement('div', { 'data-rail-section':'pulse' },       React.createElement(PulseCard, null)),
    React.createElement('div', { 'data-rail-section':'focus-timer' }, React.createElement(FocusTimerCard, null)),
    React.createElement('div', { 'data-rail-section':'objectives' },  React.createElement(ObjectivesCard, null)),
    React.createElement('div', { 'data-rail-section':'nonneg' },      React.createElement(NonNegotiablesCard, null)),
    /* IdeaInboxCard hidden — component + storage intact, restore by uncommenting:
    React.createElement('div', { 'data-rail-section':'ideas' },       React.createElement(IdeaInboxCard, null)), */
    React.createElement('div', { 'data-rail-section':'distractions' },React.createElement(DistractionsCard, null)),
    React.createElement('div', { 'data-rail-section':'shutdown' },    React.createElement(ShutdownCard, null)),
  );
}

Object.assign(window, { PlannerRail });
