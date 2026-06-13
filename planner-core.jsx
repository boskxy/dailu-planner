/* Imperium — Core data layer, context, hooks, utilities, seed data */
const { useState, useEffect, useCallback, useRef, createContext, useContext, useMemo } = React;

/* ── Constants ──────────────────────────────────────── */
const TOTAL_SLOTS = 30;        // 07:00–21:30 in 30-min steps
const START_HOUR  = 7;
const SLOT_H      = 44;        // px per slot

const CATEGORIES = {
  client: { label: 'Client', color: '#FF5A1F', soft: 'rgba(255,90,31,0.22)' },
  agency: { label: 'Agency', color: '#F0B62F', soft: 'rgba(240,182,47,0.22)' },
  music:  { label: 'Music',  color: '#829BC3', soft: 'rgba(130,155,195,0.22)' },
  life:   { label: 'Life',   color: '#C9D94A', soft: 'rgba(201,217,74,0.22)' },
};
const CAT_KEYS = Object.keys(CATEGORIES);

const DAYS_SHORT  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const DAYS_LETTER = ['M','T','W','T','F','S','S'];
// Mon–Sun mapped to JS getDay() values (0=Sun,1=Mon,…,6=Sat)
const DAYS_LETTER_DOW = [1, 2, 3, 4, 5, 6, 0];

const REPEAT_OPTIONS = [
  { value: 'off',      label: 'Off' },
  { value: 'daily',    label: 'Every Day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekends', label: 'Weekends' },
  { value: 'custom',   label: 'Custom' },
];

/* ── Utilities ──────────────────────────────────────── */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function todayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

function fmtDateKey(d) {
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

function parseDateKey(k) {
  const [y,m,d] = k.split('-').map(Number);
  return new Date(y, m-1, d);
}

function fmtDateFull(k) {
  const d = parseDateKey(k);
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return days[d.getDay()] + ', ' + months[d.getMonth()] + ' ' + d.getDate();
}

function slotToTime(slot) {
  const totalMin = START_HOUR * 60 + slot * 30;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0');
}

function slotToLabel(slot) {
  const totalMin = START_HOUR * 60 + slot * 30;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return h12 + (m > 0 ? ':' + String(m).padStart(2,'0') : '') + ' ' + ampm;
}

function getGreeting() {
  return 'Good evening, Bosky';
}

function getMonday(dateKey) {
  const d = parseDateKey(dateKey);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(mon.getDate() + diff);
  return mon;
}

function addDays(dateKey, n) {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + n);
  return fmtDateKey(d);
}

function computeScore(blocks) {
  if (!blocks || blocks.length === 0) return 0;
  return Math.round(blocks.filter(b => b.checked).length / blocks.length * 100);
}

function getDayOfWeek(dateKey) {
  return parseDateKey(dateKey).getDay(); // 0=Sun
}

function routineApplies(routine, dateKey) {
  const dow = getDayOfWeek(dateKey);
  if (routine.repeat === 'daily') return true;
  if (routine.repeat === 'weekdays') return dow >= 1 && dow <= 5;
  if (routine.repeat === 'weekends') return dow === 0 || dow === 6;
  if (routine.repeat === 'custom' && Array.isArray(routine.customDays)) {
    return routine.customDays.includes(dow);
  }
  if (Array.isArray(routine.repeat)) return routine.repeat.includes(dow);
  return false;
}

/* ── Seed data ──────────────────────────────────────── */
const SEED_ROUTINES = [
  { id:'r1', title:'Wake up',       startSlot:1,  span:1, category:'life', repeat:'daily',    streak:12, lastCheckedDate:'2026-06-09' },
  { id:'r2', title:'Gym',           startSlot:8,  span:3, category:'life', repeat:'weekdays', streak:8,  lastCheckedDate:'2026-06-09' },
  { id:'r3', title:'Plan tomorrow', startSlot:26, span:1, category:'life', repeat:'daily',    streak:5,  lastCheckedDate:'2026-06-09' },
];

const SEED_NON_NEGS = [
  { id:'nn1', title:'Trojan messages',              streak:0, lastDone:null },
  { id:'nn2', title:'LinkedIn connection requests', streak:0, lastDone:null },
  { id:'nn3', title:'FB requests',                  streak:0, lastDone:null },
];

function createSeedDay() {
  return {
    blocks: [
      { id:'b1',  title:'Wake up',              startSlot:1,  span:1, checked:false, category:'life',   recurringRuleId:'r1', objectiveId:null },
      { id:'b2',  title:'Breakfast & Reading',   startSlot:5,  span:1, checked:false, category:'life',   recurringRuleId:null, objectiveId:null },
      { id:'b3',  title:'Helena Engagement',     startSlot:6,  span:2, checked:false, category:'client', recurringRuleId:null, objectiveId:'o1' },
      { id:'b4',  title:'Gym',                   startSlot:8,  span:3, checked:false, category:'life',   recurringRuleId:'r2', objectiveId:'o3' },
      { id:'b5',  title:'Lunch',                 startSlot:12, span:1, checked:false, category:'life',   recurringRuleId:null, objectiveId:null },
      { id:'b6',  title:'LinkedIn content',      startSlot:14, span:3, checked:false, category:'agency', recurringRuleId:null, objectiveId:'o2' },
      { id:'b7',  title:'DMs & Follow-ups',      startSlot:17, span:3, checked:false, category:'client', recurringRuleId:null, objectiveId:null },
      { id:'b8',  title:'Break',                 startSlot:22, span:1, checked:false, category:'life',   recurringRuleId:null, objectiveId:null },
      { id:'b9',  title:'Service delivery work', startSlot:23, span:3, checked:false, category:'agency', recurringRuleId:null, objectiveId:null },
      { id:'b10', title:'Plan tomorrow',         startSlot:26, span:1, checked:false, category:'life',   recurringRuleId:'r3', objectiveId:null },
      { id:'b11', title:'Dinner',                startSlot:28, span:1, checked:false, category:'life',   recurringRuleId:null, objectiveId:null },
    ],
    objectives: [
      { id:'o1', text:'Close Helena engagement proposal',         checked:false },
      { id:'o2', text:'Publish LinkedIn article on agency growth', checked:false },
      { id:'o3', text:'Hit 30 min gym session',                   checked:false },
    ],
    nonNegChecked: {},
    distractions: 0,
    shutdown: { hours:null, focus:null, output:null, improvements:['','',''], callsBooked:0, callsConducted:0, closed:false },
    score: 0,
  };
}

const SEED_IDEAS = [
  { id:'i1', text:'Research podcast booking platforms', createdAt:'2026-06-09T14:00:00Z' },
  { id:'i2', text:'Draft case study for portfolio',    createdAt:'2026-06-09T16:00:00Z' },
];

/* Remove (startSlot, title) duplicates; prefer routine-linked blocks. */
function dedupeBlocks(blocks) {
  const seen = new Map();
  const out  = [];
  for (const b of blocks) {
    const k = b.startSlot + '::' + (b.title || '').trim().toLowerCase();
    if (seen.has(k)) {
      const idx = seen.get(k);
      if (b.recurringRuleId && !out[idx].recurringRuleId) out[idx] = b;
    } else {
      seen.set(k, out.length);
      out.push(b);
    }
  }
  return out;
}

function materializeRoutines(dateKey, routines) {
  return dedupeBlocks((routines || []).filter(r => routineApplies(r, dateKey)).map(r => ({
    id: uid(), title: r.title, startSlot: r.startSlot, span: r.span,
    checked: false, category: r.category, recurringRuleId: r.id, objectiveId: null,
  })));
}

function createEmptyDay(dateKey, routines) {
  return {
    blocks: materializeRoutines(dateKey, routines),
    objectives: [],
    nonNegChecked: {},
    distractions: 0,
    shutdown: { hours:null, focus:null, output:null, improvements:['','',''], callsBooked:0, callsConducted:0, closed:false },
    score: 0,
  };
}

/* ── Context ────────────────────────────────────────── */
const PlannerCtx = createContext(null);

function PlannerProvider({ children }) {
  const [curDate,  _setCurDate] = useState(todayKey());
  const [day,      setDay]      = useState(null);
  const [routines, setRoutines] = useState(null);
  const [ideas,    setIdeas]    = useState(null);
  const [nonNegs,  setNonNegs]  = useState(null);
  const [carry,    setCarry]    = useState(null);
  const [highlightObj, setHighlightObj] = useState(null);
  const initRef = useRef(false);
  const dateRef = useRef(curDate);

  useEffect(() => { dateRef.current = curDate; }, [curDate]);

  // Init: load routines, ideas, non-negotiables
  useEffect(() => {
    let r = PlannerStore.get('routines');
    if (!r || r.length === 0) { r = SEED_ROUTINES; PlannerStore.set('routines', r); }
    setRoutines(r);

    let i = PlannerStore.get('ideas');
    if (!i) { i = SEED_IDEAS; PlannerStore.set('ideas', i); }
    setIdeas(i);

    let nn = PlannerStore.get('nonNegotiables');
    if (!nn || nn.length === 0) { nn = SEED_NON_NEGS; PlannerStore.set('nonNegotiables', nn); }
    setNonNegs(nn);

    initRef.current = true;
  }, []);

  // Load day when date or routines change
  useEffect(() => {
    if (!initRef.current || !routines) return;
    let data = PlannerStore.get('day:' + curDate);
    if (!data) {
      if (curDate === todayKey() && !PlannerStore.get('_seeded')) {
        data = createSeedDay();
        PlannerStore.set('_seeded', true);
      } else {
        data = createEmptyDay(curDate, routines);
      }
      PlannerStore.set('day:' + curDate, data);
      const prevKey  = addDays(curDate, -1);
      const prevData = PlannerStore.get('day:' + prevKey);
      if (prevData) {
        const unchecked = prevData.blocks.filter(b => !b.checked && !b.recurringRuleId);
        if (unchecked.length > 0) setCarry(unchecked);
      }
    }
    if (!data.nonNegChecked) data.nonNegChecked = {};
    /* Dedup on load — fixes any (startSlot, title) dupes already in storage */
    const deduped = dedupeBlocks(data.blocks);
    if (deduped.length !== data.blocks.length) {
      data.blocks = deduped;
      PlannerStore.set('day:' + curDate, data);
    }
    data.score = computeScore(data.blocks);
    setDay(data);
  }, [curDate, routines]);

  // ── Persist helpers ─────────────────────────────────
  const saveDay = useCallback((updater) => {
    setDay(prev => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? { ...updater(prev) } : { ...updater };
      next.score = computeScore(next.blocks);
      PlannerStore.set('day:' + dateRef.current, next);
      return next;
    });
  }, []);

  const saveRoutines = useCallback((updater) => {
    setRoutines(prev => {
      const next = typeof updater === 'function' ? updater(prev || []) : updater;
      PlannerStore.set('routines', next);
      return [...next];
    });
  }, []);

  const saveIdeas = useCallback((updater) => {
    setIdeas(prev => {
      const next = typeof updater === 'function' ? updater(prev || []) : updater;
      PlannerStore.set('ideas', next);
      return [...next];
    });
  }, []);

  const saveNonNegs = useCallback((updater) => {
    setNonNegs(prev => {
      const next = typeof updater === 'function' ? updater(prev || []) : updater;
      PlannerStore.set('nonNegotiables', next);
      return [...next];
    });
  }, []);

  const setCurDate = useCallback((dk) => {
    setCarry(null);
    _setCurDate(dk);
  }, []);

  // ── Block helpers ────────────────────────────────────
  const toggleBlock = useCallback((blockId) => {
    saveDay(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === blockId ? { ...b, checked: !b.checked } : b),
    }));
  }, [saveDay]);

  const addBlock = useCallback((block) => {
    saveDay(prev => ({ ...prev, blocks: [...prev.blocks, block] }));
  }, [saveDay]);

  const updateBlock = useCallback((blockId, updates) => {
    saveDay(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === blockId ? { ...b, ...updates } : b),
    }));
  }, [saveDay]);

  const removeBlock = useCallback((blockId) => {
    saveDay(prev => ({ ...prev, blocks: prev.blocks.filter(b => b.id !== blockId) }));
  }, [saveDay]);

  // ── Objective helpers ────────────────────────────────
  const toggleObjective = useCallback((objId) => {
    saveDay(prev => ({
      ...prev,
      objectives: prev.objectives.map(o => o.id === objId ? { ...o, checked: !o.checked } : o),
    }));
  }, [saveDay]);

  const updateObjective = useCallback((objId, updates) => {
    saveDay(prev => ({
      ...prev,
      objectives: prev.objectives.map(o => o.id === objId ? { ...o, ...updates } : o),
    }));
  }, [saveDay]);

  const addObjective = useCallback((text) => {
    if (!text.trim()) return;
    saveDay(prev => {
      if (prev.objectives.length >= 3) return prev;
      return { ...prev, objectives: [...prev.objectives, { id: uid(), text: text.trim(), checked: false }] };
    });
  }, [saveDay]);

  const removeObjective = useCallback((objId) => {
    saveDay(prev => ({ ...prev, objectives: prev.objectives.filter(o => o.id !== objId) }));
  }, [saveDay]);

  // ── Distractions ─────────────────────────────────────
  const incrementDistraction = useCallback(() => {
    saveDay(prev => ({ ...prev, distractions: (prev.distractions || 0) + 1 }));
  }, [saveDay]);

  const decrementDistraction = useCallback(() => {
    saveDay(prev => ({ ...prev, distractions: Math.max(0, (prev.distractions || 0) - 1) }));
  }, [saveDay]);

  // ── Shutdown ─────────────────────────────────────────
  const updateShutdown = useCallback((updates) => {
    saveDay(prev => ({ ...prev, shutdown: { ...prev.shutdown, ...updates } }));
  }, [saveDay]);

  // ── Ideas ────────────────────────────────────────────
  const addIdea = useCallback((text) => {
    if (!text.trim()) return;
    saveIdeas(prev => [...prev, { id: uid(), text: text.trim(), createdAt: new Date().toISOString() }]);
  }, [saveIdeas]);

  const removeIdea = useCallback((ideaId) => {
    saveIdeas(prev => prev.filter(i => i.id !== ideaId));
  }, [saveIdeas]);

  const ideaToBlock = useCallback((ideaId, startSlot) => {
    const idea = (ideas || []).find(i => i.id === ideaId);
    if (!idea) return;
    addBlock({ id: uid(), title: idea.text, startSlot, span: 1, checked: false, category: 'life', recurringRuleId: null, objectiveId: null });
    removeIdea(ideaId);
  }, [ideas, addBlock, removeIdea]);

  // ── Carry-forward ────────────────────────────────────
  const acceptCarry = useCallback(() => {
    if (!carry) return;
    saveIdeas(prev => [
      ...prev,
      ...carry.map(b => ({ id: uid(), text: b.title, createdAt: new Date().toISOString() })),
    ]);
    setCarry(null);
  }, [carry, saveIdeas]);

  const dismissCarry = useCallback(() => setCarry(null), []);

  // ── Templates ────────────────────────────────────────
  const saveTemplate = useCallback(() => {
    if (!day) return;
    PlannerStore.set('template:ideal', day.blocks.map(b => ({
      title: b.title, startSlot: b.startSlot, span: b.span,
      category: b.category, recurringRuleId: b.recurringRuleId,
    })));
  }, [day]);

  const applyTemplate = useCallback(() => {
    const tmpl = PlannerStore.get('template:ideal');
    if (!tmpl) return;
    saveDay(prev => ({
      ...prev,
      blocks: tmpl.map(t => ({ ...t, id: uid(), checked: false, objectiveId: null })),
    }));
  }, [saveDay]);

  const copyYesterday = useCallback(() => {
    const prevKey  = addDays(curDate, -1);
    const prevData = PlannerStore.get('day:' + prevKey);
    if (!prevData) return;
    saveDay(prev => ({
      ...prev,
      blocks: prevData.blocks.map(b => ({ ...b, id: uid(), checked: false })),
    }));
  }, [curDate, saveDay]);

  // ── Week scores ──────────────────────────────────────
  const getWeekScores = useCallback(() => {
    const mon = getMonday(curDate);
    const scores = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(d.getDate() + i);
      const dk = fmtDateKey(d);
      if (dk === curDate && day) {
        scores[dk] = computeScore(day.blocks);
      } else {
        const stored = PlannerStore.get('day:' + dk);
        scores[dk] = stored ? computeScore(stored.blocks) : -1;
      }
    }
    return scores;
  }, [curDate, day]);

  // ── Non-Negotiables helpers ──────────────────────────
  const toggleNonNeg = useCallback((nnId) => {
    const isChecked = !!(day?.nonNegChecked?.[nnId]);

    // Update this day's checked state
    saveDay(prev => ({
      ...prev,
      nonNegChecked: { ...(prev.nonNegChecked || {}), [nnId]: !isChecked },
    }));

    // Streak changes only apply when viewing today
    const today = todayKey();
    if (dateRef.current !== today) return;

    const yesterday = addDays(today, -1);
    saveNonNegs(prev => {
      const nn = prev.find(n => n.id === nnId);
      if (!nn) return prev;
      if (!isChecked) {
        // Checking — extend or start streak
        const newStreak = nn.lastDone === yesterday ? nn.streak + 1 : 1;
        return prev.map(n => n.id === nnId ? { ...n, streak: newStreak, lastDone: today } : n);
      } else {
        // Unchecking — roll back streak
        const newStreak   = Math.max(0, nn.streak - 1);
        const newLastDone = newStreak > 0 ? yesterday : null;
        return prev.map(n => n.id === nnId ? { ...n, streak: newStreak, lastDone: newLastDone } : n);
      }
    });
  }, [day, saveDay, saveNonNegs]);

  const addNonNeg = useCallback((title) => {
    if (!title.trim()) return;
    saveNonNegs(prev => {
      if (prev.length >= 8) return prev;
      return [...prev, { id: uid(), title: title.trim(), streak: 0, lastDone: null }];
    });
  }, [saveNonNegs]);

  const removeNonNeg = useCallback((nnId) => {
    saveNonNegs(prev => prev.filter(n => n.id !== nnId));
  }, [saveNonNegs]);

  const renameNonNeg = useCallback((nnId, title) => {
    saveNonNegs(prev => prev.map(n => n.id === nnId ? { ...n, title } : n));
  }, [saveNonNegs]);

  const score = day ? computeScore(day.blocks) : 0;

  const ctx = useMemo(() => ({
    curDate, setCurDate, day, saveDay, score,
    routines: routines || [], saveRoutines,
    ideas:    ideas    || [], saveIdeas,
    nonNegs:  nonNegs  || [], saveNonNegs,
    toggleNonNeg, addNonNeg, removeNonNeg, renameNonNeg,
    carry, acceptCarry, dismissCarry,
    highlightObj, setHighlightObj,
    toggleBlock, addBlock, updateBlock, removeBlock,
    toggleObjective, updateObjective, addObjective, removeObjective,
    incrementDistraction, decrementDistraction,
    updateShutdown,
    addIdea, removeIdea, ideaToBlock,
    saveTemplate, applyTemplate, copyYesterday,
    getWeekScores,
  }), [
    curDate, day, routines, ideas, nonNegs, carry, highlightObj, score,
    setCurDate, saveDay, saveRoutines, saveIdeas, saveNonNegs,
    toggleNonNeg, addNonNeg, removeNonNeg, renameNonNeg,
    acceptCarry, dismissCarry,
    toggleBlock, addBlock, updateBlock, removeBlock,
    toggleObjective, updateObjective, addObjective, removeObjective,
    incrementDistraction, decrementDistraction, updateShutdown,
    addIdea, removeIdea, ideaToBlock,
    saveTemplate, applyTemplate, copyYesterday, getWeekScores,
  ]);

  if (!day) return null;
  return React.createElement(PlannerCtx.Provider, { value: ctx }, children);
}

function usePlanner() { return useContext(PlannerCtx); }

/* ── Export to window ───────────────────────────────── */
Object.assign(window, {
  PlannerCtx, PlannerProvider, usePlanner,
  TOTAL_SLOTS, START_HOUR, SLOT_H, CATEGORIES, CAT_KEYS,
  DAYS_SHORT, DAYS_LETTER, DAYS_LETTER_DOW, REPEAT_OPTIONS,
  uid, todayKey, fmtDateKey, parseDateKey, fmtDateFull,
  slotToTime, slotToLabel, getGreeting, getMonday, addDays,
  computeScore, getDayOfWeek, routineApplies, dedupeBlocks,
});
