/* Imperium — Header band: hero gradient, greeting, date controls, week strip */

function PlannerHeader() {
  const { curDate, setCurDate, score, day, getWeekScores } = usePlanner();
  const hasCheck = day && day.blocks.some(b => b.checked);
  const [calOpen, setCalOpen] = React.useState(false);
  const isToday = curDate === todayKey();
  const weekScores = React.useMemo(() => getWeekScores(), [getWeekScores, day]);

  const goToPrev = () => setCurDate(addDays(curDate, -1));
  const goToNext = () => setCurDate(addDays(curDate, 1));
  const goToToday = () => setCurDate(todayKey());

  // Week strip days
  const monday = getMonday(curDate);
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    weekDays.push(fmtDateKey(d));
  }

  return React.createElement('div', { className: 'imp-header' },
    /* ── Header content ── */
    React.createElement('div', { className: 'imp-header-content' },

      /* Top row: title + controls */
      React.createElement('div', { className: 'imp-header-top' },
        /* Left: title + greeting */
        React.createElement('div', { className: 'imp-header-left' },
          React.createElement('div', { className: 'imp-header-title' }, 'Daily Planner'),
          React.createElement('div', { className: 'imp-header-date' }, fmtDateFull(curDate)),
          React.createElement('div', { className: 'imp-header-greeting' }, isToday ? getGreeting() : fmtDateFull(curDate) + ' review'),
        ),

        /* Right: date nav + score */
        React.createElement('div', { className: 'imp-header-right' },
          /* Date navigation */
          React.createElement('div', { className: 'imp-date-nav' },
            React.createElement('button', {
              className: 'imp-nav-chevron',
              onClick: goToPrev,
              'aria-label': 'Previous day',
            }, '‹'),
            React.createElement('div', { className: 'imp-date-picker-wrap' },
              React.createElement('button', {
                className: 'imp-date-btn',
                onClick: () => setCalOpen(!calOpen),
              },
                React.createElement('span', { style: { fontSize: 14 } }, '📅'),
                React.createElement('span', null, parseDateKey(curDate).getDate() + ' ' +
                  ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseDateKey(curDate).getMonth()]),
              ),
              calOpen && React.createElement(MiniCalendar, { curDate, setCurDate, onClose: () => setCalOpen(false) }),
            ),
            React.createElement('button', {
              className: 'imp-nav-chevron',
              onClick: goToNext,
              'aria-label': 'Next day',
            }, '›'),
          ),

          /* Today pill — only when NOT viewing today */
          !isToday && React.createElement('button', {
            className: 'imp-today-pill',
            onClick: goToToday,
          }, 'Today'),

          /* Day score */
          React.createElement('div', { className: 'imp-score' },
            React.createElement('span', {
              className: 'imp-score-num',
              style: { color: hasCheck ? 'var(--accent-ember)' : '#5F6058', transition: 'color 0.6s var(--ease-out)' },
            }, score),
            React.createElement('span', { className: 'imp-score-pct' }, '%'),
          ),
        ),
      ),

      /* Week strip */
      React.createElement('div', { className: 'imp-week-strip' },
        weekDays.map((dk, i) => {
          const isActive = dk === curDate;
          const isTodayChip = dk === todayKey();
          const sc = weekScores[dk] != null ? weekScores[dk] : -1;
          return React.createElement('button', {
            key: dk,
            className: 'imp-week-chip' + (isActive ? ' active' : '') + (isTodayChip ? ' today' : ''),
            onClick: () => setCurDate(dk),
          },
            React.createElement(WeekRing, { score: sc, active: isActive }),
            React.createElement('span', { className: 'imp-week-day' }, DAYS_SHORT[i]),
            React.createElement('span', { className: 'imp-week-num' }, parseDateKey(dk).getDate()),
          );
        }),
      ),
    ),
  );
}

/* ── Week score ring (SVG) ──────────────────────────── */
function WeekRing({ score, active }) {
  const r = 16, circ = 2 * Math.PI * r;
  const pct = score > 0 ? Math.min(score / 100, 1) : 0;
  const color = active ? 'var(--text-primary)' : 'var(--accent-ember)';

  return React.createElement('svg', {
    width: 38, height: 38, className: 'imp-week-ring',
  },
    React.createElement('circle', {
      cx: 19, cy: 19, r, fill: 'none',
      stroke: 'var(--accent-rest)', strokeWidth: 2,
    }),
    pct > 0 && React.createElement('circle', {
      cx: 19, cy: 19, r, fill: 'none',
      stroke: color, strokeWidth: 2,
      strokeDasharray: (circ * pct) + ' ' + (circ * (1 - pct)),
      strokeLinecap: 'round',
      transform: 'rotate(-90 19 19)',
      style: { transition: 'stroke-dasharray 0.6s var(--ease-out)' },
    }),
  );
}

/* ── Mini calendar popover ──────────────────────────── */
function MiniCalendar({ curDate, setCurDate, onClose }) {
  const [viewMonth, setViewMonth] = React.useState(() => {
    const d = parseDateKey(curDate);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const { year, month } = viewMonth;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDay === 0 ? 6 : firstDay - 1; // Mon-start

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => setViewMonth(v => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
  const nextMonth = () => setViewMonth(v => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });

  React.useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('.imp-cal')) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return React.createElement('div', { className: 'imp-cal' },
    React.createElement('div', { className: 'imp-cal-head' },
      React.createElement('button', { onClick: prevMonth, className: 'imp-cal-nav' }, '‹'),
      React.createElement('span', null, monthNames[month] + ' ' + year),
      React.createElement('button', { onClick: nextMonth, className: 'imp-cal-nav' }, '›'),
    ),
    React.createElement('div', { className: 'imp-cal-days' },
      DAYS_LETTER.map((d, i) => React.createElement('span', { key: i, className: 'imp-cal-dh' }, d)),
    ),
    React.createElement('div', { className: 'imp-cal-grid' },
      cells.map((d, i) => {
        if (d === null) return React.createElement('span', { key: 'e'+i });
        const dk = year + '-' + String(month+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
        const isActive = dk === curDate;
        const isNow = dk === todayKey();
        return React.createElement('button', {
          key: i,
          className: 'imp-cal-d' + (isActive ? ' sel' : '') + (isNow ? ' now' : ''),
          onClick: () => { setCurDate(dk); onClose(); },
        }, d);
      }),
    ),
  );
}

Object.assign(window, { PlannerHeader });
