/* Imperium — Timeline: vertical time grid, blocks, now-line, block creation/editing */

const { Card, Button, Badge } = window.KineticDuskDesignSystem_e8907c;

/* ── Portal: renders children at document.body ─────── */
function Portal({ children }) {
  const elRef = React.useRef(null);
  if (!elRef.current) elRef.current = document.createElement('div');
  React.useEffect(() => {
    const el = elRef.current;
    document.body.appendChild(el);
    return () => { if (el.parentNode) el.parentNode.removeChild(el); };
  }, []);
  return ReactDOM.createPortal(children, elRef.current);
}

/* Compute fixed position for a portal popover anchored to a block rect */
function computePopoverPos(rect) {
  const W = 278, H = 460;
  const vw = window.innerWidth, vh = window.innerHeight;
  // Prefer right of block; fall back to left
  let left = rect.right + 10;
  if (left + W > vw - 8) left = rect.left - W - 10;
  if (left < 8) left = Math.max(8, Math.min(rect.left, vw - W - 8));
  // Clamp vertically
  let top = rect.top;
  if (top + H > vh - 8) top = vh - H - 8;
  if (top < 8) top = 8;
  return { left, top };
}

function PlannerTimeline() {
  const {
    curDate, day, saveDay,
    toggleBlock, addBlock, updateBlock, removeBlock,
    routines, saveRoutines, highlightObj,
    saveTemplate, applyTemplate, copyYesterday,
  } = usePlanner();

  const [editingId,    setEditingId]    = React.useState(null);
  const [popoverInfo,  setPopoverInfo]  = React.useState(null); // { blockId, rect }
  const [showRoutines, setShowRoutines] = React.useState(false);
  const [showTemplates,setShowTemplates]= React.useState(false);
  const [pulseBlockId, setPulseBlockId] = React.useState(null); // timer-completion ember pulse
  const scrollRef    = React.useRef(null);
  const gridRef      = React.useRef(null);
  const touchStateRef= React.useRef(null); // shared drag / resize touch state
  const isToday      = curDate === todayKey();

  // Auto-scroll to now-line on today
  React.useEffect(() => {
    if (!isToday || !scrollRef.current) return;
    const now = new Date();
    const minSince7 = (now.getHours() - START_HOUR) * 60 + now.getMinutes();
    const px = (minSince7 / 30) * SLOT_H;
    scrollRef.current.scrollTop = Math.max(0, px - scrollRef.current.clientHeight / 3);
  }, [isToday, curDate]);

  // Close popover when the timeline scrolls
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const close = () => setPopoverInfo(null);
    el.addEventListener('scroll', close, { passive: true });
    return () => el.removeEventListener('scroll', close);
  }, []);

  // Ember pulse on linked block when focus timer completes
  React.useEffect(() => {
    const handler = (e) => {
      const bid = e.detail && e.detail.blockId;
      if (!bid) return;
      setPulseBlockId(bid);
      setTimeout(() => setPulseBlockId(prev => prev === bid ? null : prev), 2400);
    };
    window.addEventListener('imp-pulse-block', handler);
    return () => window.removeEventListener('imp-pulse-block', handler);
  }, []);

  // Non-passive touchmove on the grid so we can preventDefault during drags
  React.useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const preventScroll = (e) => {
      const ts = touchStateRef.current;
      if (ts && ts.active) e.preventDefault();
    };
    grid.addEventListener('touchmove', preventScroll, { passive: false });
    return () => grid.removeEventListener('touchmove', preventScroll);
  }, []);

  // Slot occupancy map
  const occupied = React.useMemo(() => {
    const map = {};
    if (!day) return map;
    day.blocks.forEach(b => {
      for (let s = b.startSlot; s < b.startSlot + b.span; s++) map[s] = b.id;
    });
    return map;
  }, [day]);

  // Click empty slot → create block
  const handleSlotClick = (slot) => {
    if (occupied[slot]) return;
    const nb = { id: uid(), title: '', startSlot: slot, span: 1, checked: false, category: 'life', recurringRuleId: null, objectiveId: null };
    addBlock(nb);
    setEditingId(nb.id);
  };

  // ── Mouse resize ─────────────────────────────────────
  const handleResizeStart = (blockId, e) => {
    e.preventDefault(); e.stopPropagation();
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    const startY = e.clientY, origSpan = block.span;
    const onMove = (me) => {
      const dy = me.clientY - startY;
      const newSpan = Math.max(1, Math.min(origSpan + Math.round(dy / SLOT_H), TOTAL_SLOTS - block.startSlot));
      let ok = true;
      for (let s = block.startSlot + origSpan; s < block.startSlot + newSpan; s++) {
        if (occupied[s] && occupied[s] !== blockId) { ok = false; break; }
      }
      if (ok) updateBlock(blockId, { span: newSpan });
    };
    const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // ── Mouse block drag ──────────────────────────────────
  const handleBlockDragStart = (blockId, e) => {
    if (e.target.closest('.imp-resize-handle') || e.target.closest('.imp-block-check') || e.target.closest('input')) return;
    e.preventDefault();
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    const startY = e.clientY, origSlot = block.startSlot;
    const onMove = (me) => {
      const dy = me.clientY - startY;
      let newSlot = Math.max(0, Math.min(origSlot + Math.round(dy / SLOT_H), TOTAL_SLOTS - block.span));
      let ok = true;
      for (let s = newSlot; s < newSlot + block.span; s++) {
        if (occupied[s] && occupied[s] !== blockId) { ok = false; break; }
      }
      if (ok && newSlot !== block.startSlot) updateBlock(blockId, { startSlot: newSlot });
    };
    const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // ── Touch block drag (long-press 350ms) ───────────────
  const handleBlockTouchStart = React.useCallback((blockId, e) => {
    if (e.target.closest('.imp-resize-handle') || e.target.closest('.imp-block-check') || e.target.closest('input') || e.target.closest('.imp-popover')) return;
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    const startY = e.touches[0].clientY;
    const timer = setTimeout(() => {
      const ts = touchStateRef.current;
      if (ts && ts.blockId === blockId && ts.type === 'drag') {
        ts.active = true;
        if (navigator.vibrate) navigator.vibrate(10);
      }
    }, 350);
    touchStateRef.current = { type: 'drag', blockId, origSlot: block.startSlot, startY, active: false, timer };
  }, [day]);

  const handleBlockTouchMove = React.useCallback((blockId, e) => {
    const ts = touchStateRef.current;
    if (!ts || ts.blockId !== blockId || ts.type !== 'drag') return;
    const dy = e.touches[0].clientY - ts.startY;
    if (!ts.active) {
      if (Math.abs(dy) > 8) { clearTimeout(ts.timer); touchStateRef.current = null; }
      return;
    }
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    const newSlot = Math.max(0, Math.min(ts.origSlot + Math.round(dy / SLOT_H), TOTAL_SLOTS - block.span));
    if (newSlot === block.startSlot) return;
    let ok = true;
    for (let s = newSlot; s < newSlot + block.span; s++) {
      if (occupied[s] && occupied[s] !== blockId) { ok = false; break; }
    }
    if (ok) updateBlock(blockId, { startSlot: newSlot });
  }, [day, occupied, updateBlock]);

  const handleBlockTouchEnd = React.useCallback((blockId) => {
    const ts = touchStateRef.current;
    if (ts && ts.blockId === blockId) { clearTimeout(ts.timer); touchStateRef.current = null; }
  }, []);

  // ── Touch resize ─────────────────────────────────────
  const handleResizeTouchStart = React.useCallback((blockId, e) => {
    e.stopPropagation();
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    touchStateRef.current = { type: 'resize', blockId, origSpan: block.span, startY: e.touches[0].clientY, active: true, timer: null };
  }, [day]);

  const handleResizeTouchMove = React.useCallback((blockId, e) => {
    const ts = touchStateRef.current;
    if (!ts || ts.blockId !== blockId || ts.type !== 'resize') return;
    const block = day.blocks.find(b => b.id === blockId);
    if (!block) return;
    const dy    = e.touches[0].clientY - ts.startY;
    const newSpan = Math.max(1, Math.min(ts.origSpan + Math.round(dy / SLOT_H), TOTAL_SLOTS - block.startSlot));
    let ok = true;
    for (let s = block.startSlot + ts.origSpan; s < block.startSlot + newSpan; s++) {
      if (occupied[s] && occupied[s] !== blockId) { ok = false; break; }
    }
    if (ok && newSpan !== block.span) updateBlock(blockId, { span: newSpan });
  }, [day, occupied, updateBlock]);

  const handleResizeTouchEnd = React.useCallback((blockId) => {
    const ts = touchStateRef.current;
    if (ts && ts.blockId === blockId && ts.type === 'resize') touchStateRef.current = null;
  }, []);

  if (!day) return null;

  return React.createElement('div', { className: 'imp-timeline-wrap' },

    /* ── Timeline header ── */
    React.createElement('div', { className: 'imp-tl-header' },
      React.createElement('span', { className: 'kd-title' }, 'Schedule'),
      React.createElement('div', { className: 'imp-tl-actions' },
        React.createElement('button', { className: 'imp-pill-btn', onClick: () => setShowRoutines(true) }, '↻ Routines'),
        React.createElement('div', { style: { position: 'relative' } },
          React.createElement('button', { className: 'imp-pill-btn', onClick: () => setShowTemplates(!showTemplates) }, '◇ Templates ▾'),
          showTemplates && React.createElement('div', { className: 'imp-dropdown' },
            React.createElement('button', { onClick: () => { copyYesterday(); setShowTemplates(false); } }, 'Copy Yesterday'),
            React.createElement('button', { onClick: () => { applyTemplate(); setShowTemplates(false); } }, 'Apply Ideal Day'),
            React.createElement('button', { onClick: () => { saveTemplate(); setShowTemplates(false); } }, 'Save Today as Ideal Day'),
          ),
        ),
      ),
    ),

    /* ── Scrollable grid ── */
    React.createElement('div', { className: 'imp-tl-scroll', ref: scrollRef },
      React.createElement('div', {
        className: 'imp-tl-grid',
        ref: gridRef,
        style: { height: TOTAL_SLOTS * SLOT_H },
      },

        /* Slot lines + time labels */
        Array.from({ length: TOTAL_SLOTS }, (_, i) => {
          const isOccupied = !!occupied[i];
          return React.createElement('div', {
            key: 'slot-' + i,
            className: 'imp-slot' + (isOccupied ? ' occupied' : ''),
            style: { top: i * SLOT_H, height: SLOT_H },
            onClick: () => !isOccupied && handleSlotClick(i),
          },
            React.createElement('span', { className: 'imp-slot-time kd-micro' }, slotToTime(i)),
          );
        }),

        /* Blocks */
        day.blocks.map(block => {
          const cat         = CATEGORIES[block.category] || CATEGORIES.life;
          const isEditing   = editingId   === block.id;
          const isHighlighted = (highlightObj && block.objectiveId === highlightObj) || pulseBlockId === block.id;
          const isPast      = isToday && isSlotPast(block.startSlot + block.span - 1);
          const isCurrent   = isToday && isSlotCurrent(block.startSlot, block.span);

          return React.createElement('div', {
            key: block.id,
            className: 'imp-block'
              + (block.checked  ? ' checked'     : '')
              + (isHighlighted  ? ' highlighted'  : '')
              + (isPast         ? ' past'         : '')
              + (isCurrent      ? ' current'      : ''),
            style: { top: block.startSlot * SLOT_H + 1, height: block.span * SLOT_H - 2, borderLeftColor: cat.color },
            onMouseDown:  (e) => handleBlockDragStart(block.id, e),
            onTouchStart: (e) => handleBlockTouchStart(block.id, e),
            onTouchMove:  (e) => handleBlockTouchMove(block.id, e),
            onTouchEnd:   ()  => handleBlockTouchEnd(block.id),
            onTouchCancel:()  => handleBlockTouchEnd(block.id),
          },
            React.createElement('div', { className: 'imp-block-tick', style: { background: cat.color } }),

            /* Checkbox */
            React.createElement('button', {
              className: 'imp-block-check' + (block.checked ? ' done' : ''),
              onClick: (e) => { e.stopPropagation(); toggleBlock(block.id); },
              'aria-label': block.checked ? 'Uncheck' : 'Check',
            }, block.checked && React.createElement('span', { className: 'imp-check-icon' }, '✓')),

            /* Title or inline edit */
            isEditing
              ? React.createElement(InlineEdit, {
                  value: block.title,
                  onSave:   (v) => { updateBlock(block.id, { title: v }); setEditingId(null); },
                  onCancel: ()  => { if (!block.title) removeBlock(block.id); setEditingId(null); },
                  autoFocus: true,
                })
              : React.createElement('div', {
                  className: 'imp-block-title',
                  onClick: (e) => {
                    e.stopPropagation();
                    if (popoverInfo?.blockId === block.id) { setPopoverInfo(null); return; }
                    const blockEl = e.currentTarget.closest('.imp-block');
                    setPopoverInfo({ blockId: block.id, rect: blockEl.getBoundingClientRect() });
                  },
                },
                  React.createElement('span', { className: block.checked ? 'imp-strikethrough' : '' }, block.title || 'Untitled'),
                  block.recurringRuleId && React.createElement('span', { className: 'imp-recurring-badge' }, '↻'),
                ),

            /* Time label */
            React.createElement('span', { className: 'imp-block-time kd-micro' },
              slotToLabel(block.startSlot) + (block.span > 1 ? ' – ' + slotToLabel(block.startSlot + block.span) : ''),
            ),

            /* Resize handle */
            React.createElement('div', {
              className: 'imp-resize-handle',
              onMouseDown:  (e) => handleResizeStart(block.id, e),
              onTouchStart: (e) => handleResizeTouchStart(block.id, e),
              onTouchMove:  (e) => handleResizeTouchMove(block.id, e),
              onTouchEnd:   ()  => handleResizeTouchEnd(block.id),
              onTouchCancel:()  => handleResizeTouchEnd(block.id),
            }),

            /* Block popover — rendered in a body portal */
            popoverInfo?.blockId === block.id && React.createElement(BlockPopover, {
              block,
              onClose:    () => setPopoverInfo(null),
              anchorRect: popoverInfo.rect,
            }),
          );
        }),

        /* Now line */
        isToday && React.createElement(NowLine, null),
      ),
    ),

    showRoutines && React.createElement(RoutinesSheet, { onClose: () => setShowRoutines(false) }),
  );
}

/* ── Now-line ───────────────────────────────────────── */
function NowLine() {
  const [pos, setPos] = React.useState(getNowPos);
  React.useEffect(() => {
    const iv = setInterval(() => setPos(getNowPos()), 60000);
    return () => clearInterval(iv);
  }, []);
  if (pos < 0 || pos > TOTAL_SLOTS * SLOT_H) return null;
  return React.createElement('div', { className: 'imp-now-line', style: { top: pos } },
    React.createElement('div', { className: 'imp-now-dot' }),
  );
}

function getNowPos() {
  const now = new Date();
  return ((now.getHours() - START_HOUR) * 60 + now.getMinutes()) / 30 * SLOT_H;
}

function isSlotPast(slot) {
  const now = new Date();
  return (now.getHours() * 60 + now.getMinutes()) > (START_HOUR * 60 + (slot + 1) * 30);
}

function isSlotCurrent(startSlot, span) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const bs = START_HOUR * 60 + startSlot * 30;
  return nowMin >= bs && nowMin < bs + span * 30;
}

/* ── Inline title editor ────────────────────────────── */
function InlineEdit({ value, onSave, onCancel, autoFocus }) {
  const [text, setText] = React.useState(value);
  const ref = React.useRef(null);
  React.useEffect(() => { if (autoFocus && ref.current) ref.current.focus(); }, [autoFocus]);
  const handleKey = (e) => {
    if (e.key === 'Enter')  onSave(text);
    if (e.key === 'Escape') onCancel();
  };
  return React.createElement('input', {
    ref, className: 'imp-inline-input', value: text,
    onChange: (e) => setText(e.target.value),
    onKeyDown: handleKey,
    onBlur: () => text ? onSave(text) : onCancel(),
    onClick: (e) => e.stopPropagation(),
    placeholder: 'Block title…',
  });
}

/* ── Block detail popover (renders via body portal) ─── */
function BlockPopover({ block, onClose, anchorRect }) {
  const { updateBlock, removeBlock, day, routines, saveRoutines } = usePlanner();
  const [title,      setTitle]     = React.useState(block.title);
  const [cat,        setCat]       = React.useState(block.category);
  const [pos,        setPos]       = React.useState(() => computePopoverPos(anchorRect));

  const [repeat, setRepeat] = React.useState(() => {
    if (!block.recurringRuleId) return 'off';
    const rule = routines.find(r => r.id === block.recurringRuleId);
    if (!rule) return 'off';
    return rule.repeat === 'custom' ? 'custom' : rule.repeat;
  });

  const [customDays, setCustomDays] = React.useState(() => {
    if (!block.recurringRuleId) return [];
    const rule = routines.find(r => r.id === block.recurringRuleId);
    return (rule && rule.repeat === 'custom') ? (rule.customDays || []) : [];
  });

  // Recompute position on window resize
  React.useEffect(() => {
    const onResize = () => setPos(computePopoverPos(anchorRect));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [anchorRect]);

  // Close on outside click
  React.useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('[data-block-popover]')) onClose();
    };
    const t = setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handler); };
  }, [onClose]);

  const toggleCustomDay = (dow) => {
    setCustomDays(prev => prev.includes(dow) ? prev.filter(d => d !== dow) : [...prev, dow]);
  };

  const saveChanges = () => {
    updateBlock(block.id, { title, category: cat });
    if (repeat === 'custom') {
      if (!block.recurringRuleId) {
        const rId = uid();
        saveRoutines(prev => [...prev, {
          id: rId, title, startSlot: block.startSlot, span: block.span,
          category: cat, repeat: 'custom', customDays, streak: 0, lastCheckedDate: null,
        }]);
        updateBlock(block.id, { recurringRuleId: rId, title, category: cat });
      } else {
        saveRoutines(prev => prev.map(r =>
          r.id === block.recurringRuleId ? { ...r, title, repeat: 'custom', customDays, category: cat } : r
        ));
        updateBlock(block.id, { title, category: cat });
      }
    } else if (repeat !== 'off' && !block.recurringRuleId) {
      const rId = uid();
      saveRoutines(prev => [...prev, {
        id: rId, title, startSlot: block.startSlot, span: block.span,
        category: cat, repeat, streak: 0, lastCheckedDate: null,
      }]);
      updateBlock(block.id, { recurringRuleId: rId, title, category: cat });
    } else if (repeat === 'off' && block.recurringRuleId) {
      saveRoutines(prev => prev.filter(r => r.id !== block.recurringRuleId));
      updateBlock(block.id, { recurringRuleId: null, title, category: cat });
    } else if (block.recurringRuleId) {
      saveRoutines(prev => prev.map(r =>
        r.id === block.recurringRuleId ? { ...r, title, repeat, category: cat } : r
      ));
      updateBlock(block.id, { title, category: cat });
    }
    onClose();
  };

  const objectives = day ? day.objectives : [];

  return React.createElement(Portal, null,
    React.createElement('div', {
      'data-block-popover': '1',
      className: 'imp-popover',
      style: {
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        right: 'auto',
        margin: 0,
        width: 278,
        maxHeight: '82vh',
        overflowY: 'auto',
        zIndex: 1000,
      },
      onClick:    (e) => e.stopPropagation(),
      onMouseDown:(e) => e.stopPropagation(),
    },
      /* Title */
      React.createElement('div', { className: 'imp-pop-row' },
        React.createElement('input', {
          className: 'imp-pop-title', value: title,
          onChange: (e) => setTitle(e.target.value),
          placeholder: 'Block title',
          autoFocus: true,
        }),
      ),

      /* Category */
      React.createElement('div', { className: 'imp-pop-row' },
        React.createElement('span', { className: 'imp-pop-label kd-micro' }, 'CATEGORY'),
        React.createElement('div', { className: 'imp-cat-pills' },
          CAT_KEYS.map(k => React.createElement('button', {
            key: k,
            className: 'imp-cat-pill' + (cat === k ? ' active' : ''),
            style: { '--cat-color': CATEGORIES[k].color },
            onClick: () => setCat(k),
          }, CATEGORIES[k].label)),
        ),
      ),

      /* Time */
      React.createElement('div', { className: 'imp-pop-row' },
        React.createElement('span', { className: 'imp-pop-label kd-micro' }, 'TIME'),
        React.createElement('span', { className: 'imp-pop-value' },
          slotToLabel(block.startSlot) + ' \u2013 ' + slotToLabel(block.startSlot + block.span) +
          ' (' + (block.span * 30) + 'min)',
        ),
      ),

      /* Repeat */
      React.createElement('div', { className: 'imp-pop-row' },
        React.createElement('span', { className: 'imp-pop-label kd-micro' }, 'REPEAT'),
        React.createElement('div', { className: 'imp-repeat-pills' },
          REPEAT_OPTIONS.map(opt => React.createElement('button', {
            key: opt.value,
            className: 'imp-repeat-pill' + (repeat === opt.value ? ' active' : ''),
            onClick: () => setRepeat(opt.value),
          }, opt.label)),
        ),
        repeat === 'custom' && React.createElement('div', { className: 'imp-weekday-chips' },
          DAYS_LETTER.map((letter, i) => {
            const dow  = DAYS_LETTER_DOW[i];
            const isOn = customDays.includes(dow);
            return React.createElement('button', {
              key: i,
              className: 'imp-wd-chip' + (isOn ? ' active' : ''),
              onClick: () => toggleCustomDay(dow),
              title: DAYS_SHORT[i],
            }, letter);
          }),
        ),
      ),

      /* Link to objective */
      objectives.length > 0 && React.createElement('div', { className: 'imp-pop-row' },
        React.createElement('span', { className: 'imp-pop-label kd-micro' }, 'LINK TO OBJECTIVE'),
        React.createElement('div', { className: 'imp-obj-links' },
          objectives.map(o => React.createElement('button', {
            key: o.id,
            className: 'imp-obj-link' + (block.objectiveId === o.id ? ' active' : ''),
            onClick: () => updateBlock(block.id, { objectiveId: block.objectiveId === o.id ? null : o.id }),
          }, o.text)),
        ),
      ),

      /* Footer */
      React.createElement('div', { className: 'imp-pop-footer' },
        React.createElement('button', {
          className: 'imp-pill-btn danger',
          onClick: () => { removeBlock(block.id); onClose(); },
        }, 'Delete'),
        React.createElement('button', { className: 'imp-pill-btn primary', onClick: saveChanges }, 'Save'),
      ),
    ),
  );
}

/* ── Routines manager sheet ─────────────────────────── */
function RoutinesSheet({ onClose }) {
  const { routines, saveRoutines } = usePlanner();

  const repeatLabel = (r) => {
    if (r.repeat === 'daily')    return 'Every day';
    if (r.repeat === 'weekdays') return 'Weekdays';
    if (r.repeat === 'weekends') return 'Weekends';
    if (r.repeat === 'custom' && Array.isArray(r.customDays) && r.customDays.length) {
      const names = ['Su','Mo','Tu','We','Th','Fr','Sa'];
      return r.customDays.map(d => names[d]).join(', ');
    }
    return 'Custom';
  };

  return React.createElement('div', { className: 'imp-sheet-overlay', onClick: onClose },
    React.createElement('div', { className: 'imp-sheet', onClick: (e) => e.stopPropagation() },
      React.createElement('div', { className: 'imp-sheet-head' },
        React.createElement('span', { className: 'kd-title' }, 'Routines'),
        React.createElement('button', { className: 'imp-sheet-close', onClick: onClose }, '✕'),
      ),
      routines.length === 0
        ? React.createElement('div', { className: 'imp-sheet-empty kd-body' }, "No routines yet. Create one from a block's detail popover.")
        : React.createElement('div', { className: 'imp-sheet-list' },
            routines.map(r => {
              const cat = CATEGORIES[r.category] || CATEGORIES.life;
              return React.createElement('div', { key: r.id, className: 'imp-routine-row' },
                React.createElement('div', { className: 'imp-routine-tick', style: { background: cat.color } }),
                React.createElement('div', { className: 'imp-routine-info' },
                  React.createElement('span', { className: 'imp-routine-title' }, r.title),
                  React.createElement('span', { className: 'imp-routine-meta kd-micro' },
                    slotToLabel(r.startSlot) + ' · ' + repeatLabel(r),
                  ),
                ),
                React.createElement('div', { className: 'imp-routine-streak' },
                  r.streak > 0 && React.createElement('span', null, '🔥 ' + r.streak),
                ),
                React.createElement('button', {
                  className: 'imp-routine-del',
                  onClick: () => saveRoutines(prev => prev.filter(x => x.id !== r.id)),
                  'aria-label': 'Delete routine',
                }, '✕'),
              );
            }),
          ),
    ),
  );
}

Object.assign(window, { PlannerTimeline });
