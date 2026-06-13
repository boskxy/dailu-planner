/* Imperium — App layout + render */

function ImperiumApp() {
  const [mobileTab, setMobileTab] = React.useState('timeline');
  const railRef = React.useRef(null);

  // When a non-timeline tab is tapped, scroll the rail to that section
  React.useEffect(() => {
    if (mobileTab === 'timeline' || !railRef.current) return;
    const sectionMap = {
      pulse:       'pulse',
      objectives:  'objectives',
      nonneg:      'nonneg',
      more:        'distractions',
    };
    const sectionId = sectionMap[mobileTab];
    if (!sectionId) return;
    // Brief delay lets CSS class toggle make rail visible before measuring
    setTimeout(() => {
      const container = railRef.current;
      if (!container) return;
      const el = container.querySelector('[data-rail-section="' + sectionId + '"]');
      if (el) container.scrollTop = Math.max(0, el.offsetTop - 8);
    }, 60);
  }, [mobileTab]);

  const tabs = [
    { value: 'timeline',   label: 'Schedule' },
    { value: 'pulse',      label: 'Pulse'    },
    { value: 'objectives', label: 'Goals'    },
    { value: 'nonneg',     label: 'Non-Negs' },
    { value: 'more',       label: 'More'     },
  ];

  const showRail = mobileTab !== 'timeline';

  return React.createElement(PlannerProvider, null,
    React.createElement('div', { className: 'imp-app' },
      React.createElement(PlannerHeader, null),

      /* Mobile tab bar — only visible on small screens via CSS */
      React.createElement('div', { className: 'imp-mobile-tabs' },
        tabs.map(t => React.createElement('button', {
          key: t.value,
          className: 'imp-mob-tab' + (mobileTab === t.value ? ' active' : ''),
          onClick: () => setMobileTab(t.value),
        }, t.label)),
      ),

      /* Main two-column grid */
      React.createElement('div', { className: 'imp-main' },
        React.createElement('div', {
          className: 'imp-timeline-col' + (showRail ? ' mob-hide' : ''),
        }, React.createElement(PlannerTimeline, null)),

        React.createElement('div', {
          className: 'imp-rail-col' + (showRail ? ' mob-show' : ''),
          ref: railRef,
        }, React.createElement(PlannerRail, null)),
      ),
    ),
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  React.createElement(ImperiumApp, null)
);
