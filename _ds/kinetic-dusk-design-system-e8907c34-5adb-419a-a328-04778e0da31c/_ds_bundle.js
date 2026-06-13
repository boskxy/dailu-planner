/* @ds-bundle: {"format":3,"namespace":"KineticDuskDesignSystem_e8907c","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"IconButton","sourcePath":"components/actions/IconButton.jsx"},{"name":"PillField","sourcePath":"components/actions/PillField.jsx"},{"name":"MetricCard","sourcePath":"components/data/MetricCard.jsx"},{"name":"MetricFooter","sourcePath":"components/data/MetricCard.jsx"},{"name":"NavRail","sourcePath":"components/data/NavRail.jsx"},{"name":"SegmentBar","sourcePath":"components/data/SegmentBar.jsx"},{"name":"Avatar","sourcePath":"components/surfaces/Avatar.jsx"},{"name":"Badge","sourcePath":"components/surfaces/Badge.jsx"},{"name":"Card","sourcePath":"components/surfaces/Card.jsx"},{"name":"Identity","sourcePath":"components/surfaces/Identity.jsx"}],"sourceHashes":{"components/actions/Button.jsx":"f9663d96833b","components/actions/IconButton.jsx":"0a9ce09388c7","components/actions/PillField.jsx":"04ba9cad0871","components/data/MetricCard.jsx":"2b6dd9f69e46","components/data/NavRail.jsx":"5478416932c4","components/data/SegmentBar.jsx":"67bce36f333c","components/surfaces/Avatar.jsx":"708591eae170","components/surfaces/Badge.jsx":"6951c56aacba","components/surfaces/Card.jsx":"2215d4a66858","components/surfaces/Identity.jsx":"cba4ccba8340","ui_kits/dashboard/Dashboard.jsx":"4e7d4f2d2c58","ui_kits/dashboard/charts.jsx":"5df2420954b8"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.KineticDuskDesignSystem_e8907c = window.KineticDuskDesignSystem_e8907c || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/actions/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Button — pill-shaped action. Everything interactive is a pill.
 * Variants: solid (default), glass, inverse (top priority), accent (one "go" per view).
 */
function Button({
  variant = 'solid',
  size = 'md',
  icon = null,
  disabled = false,
  type = 'button',
  onClick,
  style,
  children,
  ...rest
}) {
  const [pressed, setPressed] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const sizes = {
    sm: {
      padding: '7px 14px',
      fontSize: 12
    },
    md: {
      padding: '10px 18px',
      fontSize: 13
    },
    lg: {
      padding: '13px 24px',
      fontSize: 14
    }
  };
  const variants = {
    solid: {
      background: 'var(--bg-deep)',
      color: 'var(--text-primary)',
      border: `1px solid ${hover ? 'var(--stroke-strong)' : 'var(--stroke-hairline)'}`,
      boxShadow: 'var(--shadow-pop)'
    },
    glass: {
      background: hover ? 'var(--surface-2)' : 'var(--surface-1)',
      color: 'var(--text-primary)',
      border: '1px solid var(--stroke-hairline)',
      backdropFilter: 'blur(var(--glass-blur))',
      WebkitBackdropFilter: 'blur(var(--glass-blur))'
    },
    inverse: {
      background: hover ? '#fff' : 'var(--text-primary)',
      color: 'var(--text-inverse)',
      border: '1px solid transparent',
      fontWeight: 600
    },
    accent: {
      background: 'var(--accent-ember)',
      color: '#fff',
      border: '1px solid transparent',
      fontWeight: 600,
      filter: hover ? 'brightness(1.08)' : 'none'
    }
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPressed(false);
    },
    onMouseDown: () => setPressed(true),
    onMouseUp: () => setPressed(false),
    style: {
      fontFamily: 'var(--font-ui)',
      fontWeight: 500,
      borderRadius: 'var(--r-pill)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--sp-2)',
      whiteSpace: 'nowrap',
      opacity: disabled ? 0.4 : 1,
      transform: pressed && !disabled ? 'scale(0.97)' : 'scale(1)',
      transition: 'transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), filter var(--dur-fast) var(--ease-out)',
      ...sizes[size],
      ...variants[variant],
      ...style
    }
  }, rest), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      fontSize: '1.1em'
    }
  }, icon), children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/actions/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * IconButton — 42px circular glass button for nav rails and toolbars.
 * Active state inverts to aged white with a dark glyph.
 */
function IconButton({
  active = false,
  size = 42,
  disabled = false,
  label,
  onClick,
  style,
  children,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": label,
    "aria-pressed": active,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPressed(false);
    },
    onMouseDown: () => setPressed(true),
    onMouseUp: () => setPressed(false),
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: disabled ? 'not-allowed' : 'pointer',
      fontFamily: 'var(--font-ui)',
      fontSize: Math.round(size * 0.4),
      background: active ? 'var(--text-primary)' : hover ? 'var(--surface-2)' : 'var(--surface-1)',
      color: active ? 'var(--text-inverse)' : 'var(--text-primary)',
      border: '1px solid var(--stroke-hairline)',
      backdropFilter: 'blur(var(--glass-blur))',
      WebkitBackdropFilter: 'blur(var(--glass-blur))',
      opacity: disabled ? 0.4 : 1,
      transform: pressed && !disabled ? 'scale(0.97)' : 'scale(1)',
      transition: 'transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/actions/PillField.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * PillField — glass pill showing a label/value with an optional leading icon
 * and trailing chevron. Used for date ranges, filters, and inline pickers.
 */
function PillField({
  icon = null,
  label,
  value,
  chevron = true,
  onClick,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const interactive = Boolean(onClick);
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--sp-2)',
      background: hover && interactive ? 'var(--surface-2)' : 'var(--surface-1)',
      border: '1px solid var(--stroke-hairline)',
      borderRadius: 'var(--r-pill)',
      padding: '10px 16px',
      fontFamily: 'var(--font-ui)',
      fontSize: 13,
      color: 'var(--text-secondary)',
      cursor: interactive ? 'pointer' : 'default',
      backdropFilter: 'blur(var(--glass-blur))',
      WebkitBackdropFilter: 'blur(var(--glass-blur))',
      transition: 'background var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, rest), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex'
    }
  }, icon), label && /*#__PURE__*/React.createElement("span", null, label), value && /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text-primary)',
      fontWeight: 500
    }
  }, value), chevron && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-tertiary)',
      marginLeft: 2
    }
  }, "\u25BE"));
}
Object.assign(__ds_scope, { PillField });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/PillField.jsx", error: String((e && e.message) || e) }); }

// components/data/NavRail.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * NavRail — vertical stack of circular glass icon buttons, 12px gap.
 * The active item inverts to aged white.
 * items: [{ id, label, icon }]
 */
function NavRail({
  items = [],
  activeId,
  onSelect,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("nav", _extends({
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--sp-3)',
      ...style
    }
  }, rest), items.map(it => /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    key: it.id,
    label: it.label,
    active: it.id === activeId,
    onClick: onSelect ? () => onSelect(it.id) : undefined
  }, it.icon)));
}
Object.assign(__ds_scope, { NavRail });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/NavRail.jsx", error: String((e && e.message) || e) }); }

// components/data/SegmentBar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * SegmentBar — a labelled row of rounded discrete segments.
 * Charts are built from segments, never continuous fills.
 * states: array of 'on' | 'dim' | 'off' (off = --accent-rest).
 */
function SegmentBar({
  label,
  states = [],
  color = 'var(--accent-ember)',
  height = 12,
  labelWidth = 80,
  style,
  ...rest
}) {
  const fill = s => s === 'on' ? color : s === 'dim' ? 'var(--accent-ember-soft)' : 'var(--accent-rest)';
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'grid',
      gridTemplateColumns: label != null ? `${labelWidth}px 1fr` : '1fr',
      alignItems: 'center',
      gap: 'var(--sp-3)',
      ...style
    }
  }, rest), label != null && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--fs-micro)',
      color: 'var(--text-tertiary)',
      textAlign: 'right',
      letterSpacing: 'var(--ls-wide)',
      textTransform: 'uppercase'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4
    }
  }, states.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      height,
      flex: 1,
      borderRadius: 4,
      background: fill(s)
    }
  }))));
}
Object.assign(__ds_scope, { SegmentBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/SegmentBar.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Avatar — round image/initials with a strong-stroke ring.
 * Falls back to an olive gradient + initials when no src given.
 */
function Avatar({
  src,
  name = '',
  size = 42,
  style,
  ...rest
}) {
  const initials = name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      border: '1px solid var(--stroke-strong)',
      background: src ? `center / cover no-repeat url(${src})` : 'linear-gradient(135deg, #8A7B52, #4C5240)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-primary)',
      fontFamily: 'var(--font-ui)',
      fontWeight: 600,
      fontSize: Math.round(size * 0.36),
      flexShrink: 0,
      overflow: 'hidden',
      ...style
    }
  }, rest), !src && initials);
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Badge — small pill for trends, status, and counts.
 * tone: neutral | good (lime) | warn (amber) | alert (ember).
 * Positive trends are lime; heart/alert deltas are ember.
 */
function Badge({
  tone = 'neutral',
  icon = null,
  style,
  children,
  ...rest
}) {
  const tones = {
    neutral: {
      color: 'var(--text-secondary)',
      bg: 'var(--surface-2)',
      bd: 'var(--stroke-hairline)'
    },
    good: {
      color: 'var(--accent-pulse)',
      bg: 'rgba(201,217,74,0.12)',
      bd: 'rgba(201,217,74,0.30)'
    },
    warn: {
      color: 'var(--accent-signal)',
      bg: 'rgba(240,182,47,0.12)',
      bd: 'rgba(240,182,47,0.30)'
    },
    alert: {
      color: 'var(--accent-ember)',
      bg: 'var(--accent-ember-soft)',
      bd: 'rgba(255,90,31,0.34)'
    }
  };
  const t = tones[tone] || tones.neutral;
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      fontFamily: 'var(--font-ui)',
      fontSize: 'var(--fs-caption)',
      fontWeight: 500,
      lineHeight: 1,
      color: t.color,
      background: t.bg,
      border: `1px solid ${t.bd}`,
      borderRadius: 'var(--r-pill)',
      padding: '5px 10px',
      ...style
    }
  }, rest), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex'
    }
  }, icon), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Badge.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Card — the core glass surface. Surface-1 fill, 24px backdrop blur,
 * hairline border, shadow-card, 24px radius and padding.
 */
function Card({
  as: Tag = 'div',
  solid = false,
  padding = 'var(--sp-5)',
  hover = false,
  style,
  children,
  ...rest
}) {
  const [isHover, setHover] = React.useState(false);
  return /*#__PURE__*/React.createElement(Tag, _extends({
    onMouseEnter: hover ? () => setHover(true) : undefined,
    onMouseLeave: hover ? () => setHover(false) : undefined,
    style: {
      background: solid ? 'var(--surface-solid)' : 'var(--surface-1)',
      backdropFilter: solid ? undefined : 'blur(var(--glass-blur))',
      WebkitBackdropFilter: solid ? undefined : 'blur(var(--glass-blur))',
      border: `1px solid ${isHover ? 'var(--stroke-strong)' : 'var(--stroke-hairline)'}`,
      borderRadius: 'var(--r-card)',
      boxShadow: 'var(--shadow-card)',
      padding,
      transition: 'border-color var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Card.jsx", error: String((e && e.message) || e) }); }

// components/data/MetricCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * MetricCard — the core unit. Anatomy:
 * [icon chip + title + period] → chart slot → metric line → trend → footer.
 */
function MetricCard({
  icon,
  title,
  period,
  children,
  // chart zone
  metric,
  unit,
  metricColor = 'var(--text-primary)',
  trend,
  // { text, tone: 'up'|'alert'|'muted', glyph }
  footer,
  // optional <MetricFooter/> or any node
  style,
  ...rest
}) {
  const trendColor = trend ? trend.tone === 'up' ? 'var(--accent-pulse)' : trend.tone === 'alert' ? 'var(--accent-ember)' : 'var(--text-secondary)' : null;
  return /*#__PURE__*/React.createElement(__ds_scope.Card, _extends({
    style: style
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--sp-3)',
      marginBottom: 'var(--sp-4)'
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 'var(--r-chip)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #3A3B30, #23241C)',
      border: '1px solid var(--stroke-hairline)',
      fontSize: 15,
      flexShrink: 0
    }
  }, icon), title && /*#__PURE__*/React.createElement("div", {
    className: "kd-title"
  }, title), period && /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      fontSize: 'var(--fs-micro)',
      color: 'var(--text-tertiary)',
      letterSpacing: 'var(--ls-wide)',
      textTransform: 'uppercase'
    }
  }, period)), children, metric != null && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 'var(--sp-2)',
      marginTop: 'var(--sp-3)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--fs-metric)',
      fontWeight: 600,
      letterSpacing: 'var(--ls-tight)',
      lineHeight: 'var(--lh-tight)',
      color: metricColor
    }
  }, metric), unit && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--fs-title)',
      fontWeight: 500,
      color: 'var(--text-secondary)'
    }
  }, unit)), trend && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      marginTop: 'var(--sp-1)',
      color: trendColor,
      fontSize: 'var(--fs-caption)',
      fontWeight: 500
    }
  }, trend.glyph && /*#__PURE__*/React.createElement("span", null, trend.glyph), trend.text), footer);
}

/**
 * MetricFooter — hairline-topped row: left stat · center pill · right stat.
 */
function MetricFooter({
  left,
  center,
  right
}) {
  const Stat = ({
    value,
    label,
    align
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: align
    }
  }, /*#__PURE__*/React.createElement("b", {
    style: {
      display: 'block',
      fontSize: 'var(--fs-title)',
      fontWeight: 600,
      color: 'var(--text-primary)'
    }
  }, value), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--fs-micro)',
      color: 'var(--text-tertiary)',
      letterSpacing: 'var(--ls-wide)',
      textTransform: 'uppercase'
    }
  }, label));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: 'var(--sp-4)',
      paddingTop: 'var(--sp-4)',
      borderTop: '1px solid var(--stroke-hairline)'
    }
  }, left && /*#__PURE__*/React.createElement(Stat, _extends({}, left, {
    align: "left"
  })), center, right && /*#__PURE__*/React.createElement(Stat, _extends({}, right, {
    align: "right"
  })));
}
Object.assign(__ds_scope, { MetricCard, MetricFooter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/MetricCard.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Identity.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Identity — avatar + name (13/600) over role (micro, tertiary).
 */
function Identity({
  name,
  role,
  src,
  size = 42,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--sp-3)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Avatar, {
    src: src,
    name: name,
    size: size
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      lineHeight: 1.25
    }
  }, /*#__PURE__*/React.createElement("b", {
    style: {
      display: 'block',
      fontSize: 13,
      fontWeight: 600,
      color: 'var(--text-primary)'
    }
  }, name), role && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--fs-micro)',
      color: 'var(--text-tertiary)',
      letterSpacing: 'var(--ls-wide)',
      textTransform: 'uppercase'
    }
  }, role)));
}
Object.assign(__ds_scope, { Identity });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Identity.jsx", error: String((e && e.message) || e) }); }

// ui_kits/dashboard/Dashboard.jsx
try { (() => {
// Kinetic Dusk — Wellness dashboard screen. Composes DS primitives.
const {
  Button,
  IconButton,
  PillField,
  NavRail,
  MetricCard,
  MetricFooter,
  SegmentBar,
  Card,
  Identity,
  Badge
} = window.KineticDuskDesignSystem_e8907c;
function Toolbar({
  onSync
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--sp-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(PillField, {
    icon: "\u2315",
    label: "Search",
    value: "metrics",
    chevron: false
  }), /*#__PURE__*/React.createElement(PillField, {
    icon: "\uD83D\uDCC5",
    value: "15 \u2013 28 July, 2026"
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "solid"
  }, "Create a Report"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    onClick: onSync
  }, "Sync Now"));
}
function Hero({
  greeting,
  prompt
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "kd-hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-hero-inner"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 600,
      color: 'var(--text-primary)'
    }
  }, greeting), /*#__PURE__*/React.createElement("div", {
    className: "kd-prompt"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kd-caret"
  }), prompt)));
}
function Dashboard() {
  const [active, setActive] = React.useState('home');
  const [synced, setSynced] = React.useState(false);
  const nav = [{
    id: 'home',
    label: 'Home',
    icon: '⌂'
  }, {
    id: 'profile',
    label: 'Profile',
    icon: '◉'
  }, {
    id: 'stats',
    label: 'Stats',
    icon: '▥'
  }, {
    id: 'reports',
    label: 'Reports',
    icon: '▤'
  }, {
    id: 'wellness',
    label: 'Wellness',
    icon: '❋'
  }];
  return /*#__PURE__*/React.createElement("div", {
    className: "kd-app"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "kd-rail"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-logo",
    "aria-label": "Kinetic Dusk"
  }, "\u25D1"), /*#__PURE__*/React.createElement(NavRail, {
    items: nav,
    activeId: active,
    onSelect: setActive
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto'
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    label: "Settings"
  }, "\u2699"))), /*#__PURE__*/React.createElement("main", {
    className: "kd-main"
  }, /*#__PURE__*/React.createElement("header", {
    className: "kd-topbar"
  }, /*#__PURE__*/React.createElement(Identity, {
    name: "Alvie Wahed",
    role: "Product Manager"
  }), /*#__PURE__*/React.createElement(Toolbar, {
    onSync: () => setSynced(true)
  })), /*#__PURE__*/React.createElement(Hero, {
    greeting: "Hey Alvie, need help?",
    prompt: "Just ask me anything"
  }), /*#__PURE__*/React.createElement("section", {
    className: "kd-grid"
  }, /*#__PURE__*/React.createElement(MetricCard, {
    className: "span4",
    icon: "\uD83C\uDFC3",
    title: "Activity",
    period: "Last 7 days",
    metric: "19,840",
    unit: "steps",
    style: {
      gridColumn: 'span 4'
    },
    footer: null
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 7,
      marginBottom: 'var(--sp-2)'
    }
  }, /*#__PURE__*/React.createElement(SegmentBar, {
    label: "Browsing",
    states: ['off', 'on', 'off', 'on', 'dim', 'off']
  }), /*#__PURE__*/React.createElement(SegmentBar, {
    label: "Conversation",
    states: ['on', 'off', 'on', 'on', 'off', 'dim']
  }), /*#__PURE__*/React.createElement(SegmentBar, {
    label: "Phone",
    states: ['on', 'dim', 'on', 'off', 'on', 'off']
  })), /*#__PURE__*/React.createElement("div", {
    className: "kd-axis"
  }, /*#__PURE__*/React.createElement("span", null, "08"), /*#__PURE__*/React.createElement("span", null, "12"), /*#__PURE__*/React.createElement("span", null, "18"), /*#__PURE__*/React.createElement("span", null, "22"))), /*#__PURE__*/React.createElement(MetricCard, {
    icon: "\uD83C\uDF19",
    title: "Sleep",
    period: "Last 7 days",
    metric: /*#__PURE__*/React.createElement("span", null, "7", /*#__PURE__*/React.createElement("span", {
      className: "kd-unit"
    }, "h"), " 45", /*#__PURE__*/React.createElement("span", {
      className: "kd-unit"
    }, "m")),
    trend: {
      text: '+18m from last week',
      tone: 'up',
      glyph: '↗'
    },
    style: {
      gridColumn: 'span 4'
    }
  }, /*#__PURE__*/React.createElement(SleepLine, null)), /*#__PURE__*/React.createElement(MetricCard, {
    icon: "\uD83E\uDD0D",
    title: "Heart",
    period: "Last 7 days",
    metric: "63",
    unit: "BPM",
    trend: {
      text: '♥ Avg Resting Heart Rate',
      tone: 'alert'
    },
    style: {
      gridColumn: 'span 4'
    }
  }, /*#__PURE__*/React.createElement(HeartWeek, null)), /*#__PURE__*/React.createElement(Card, {
    style: {
      gridColumn: 'span 4',
      gridRow: 'span 2',
      textAlign: 'center',
      overflow: 'hidden',
      position: 'relative',
      background: 'linear-gradient(180deg, rgba(19,20,16,0.55), rgba(19,20,16,0.85)), radial-gradient(100% 80% at 50% 20%, #4A4D38, #20221A)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-micro",
    style: {
      marginBottom: 'var(--sp-2)'
    }
  }, "Speed"), /*#__PURE__*/React.createElement(TickGauge, {
    value: 50
  }), /*#__PURE__*/React.createElement("div", {
    className: "kd-metric-xl",
    style: {
      marginTop: -56
    }
  }, "50%"), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '70%',
      margin: 'var(--sp-3) auto 0'
    }
  }, /*#__PURE__*/React.createElement(WaveSparkline, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--sp-5)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-title"
  }, "Balanced Energy & Recovery State"), /*#__PURE__*/React.createElement("div", {
    className: "kd-micro",
    style: {
      marginTop: 4
    }
  }, "Overall Health Stability Index"))), /*#__PURE__*/React.createElement(MetricCard, {
    title: "Wellness Score",
    style: {
      gridColumn: 'span 4'
    },
    footer: /*#__PURE__*/React.createElement(MetricFooter, {
      left: {
        value: '7.2h',
        label: 'Sleep Avg'
      },
      center: /*#__PURE__*/React.createElement(Button, {
        size: "sm",
        variant: "glass"
      }, "\u25A5 Insights"),
      right: {
        value: '82%',
        label: 'Recovery'
      }
    })
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      margin: 'var(--sp-2) 0 var(--sp-3)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-metric",
    style: {
      color: 'var(--accent-ember)'
    }
  }, "87"), /*#__PURE__*/React.createElement("div", {
    className: "kd-caption",
    style: {
      color: 'var(--text-primary)'
    }
  }, "Good Condition"), /*#__PURE__*/React.createElement("div", {
    className: "kd-micro",
    style: {
      marginTop: 2
    }
  }, "+5 vs weekly average")), /*#__PURE__*/React.createElement(WaveSparkline, null)), /*#__PURE__*/React.createElement(MetricCard, {
    title: "Focus Activity",
    style: {
      gridColumn: 'span 4'
    },
    footer: /*#__PURE__*/React.createElement(MetricFooter, {
      left: {
        value: '42 min',
        label: 'Avg Session'
      },
      center: /*#__PURE__*/React.createElement(Button, {
        size: "sm",
        variant: "glass"
      }, "\u25A5 Insights"),
      right: {
        value: '14.5h',
        label: 'Deep Work'
      }
    })
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 'var(--sp-3)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kd-metric",
    style: {
      color: 'var(--accent-ember)'
    }
  }, "73"), /*#__PURE__*/React.createElement("div", {
    className: "kd-caption",
    style: {
      color: 'var(--text-primary)'
    }
  }, "Focus Score"), /*#__PURE__*/React.createElement("div", {
    className: "kd-micro",
    style: {
      marginTop: 2
    }
  }, "Deep Work 14.5h")), /*#__PURE__*/React.createElement(Waveform, {
    peak: 30
  }))), synced && /*#__PURE__*/React.createElement("div", {
    className: "kd-toast",
    role: "status"
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "good",
    icon: "\u2713"
  }, "Synced"), /*#__PURE__*/React.createElement("span", null, "All metrics up to date \xB7 just now"), /*#__PURE__*/React.createElement("button", {
    className: "kd-toast-x",
    onClick: () => setSynced(false),
    "aria-label": "Dismiss"
  }, "\u2715"))));
}
window.Dashboard = Dashboard;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/dashboard/Dashboard.jsx", error: String((e && e.message) || e) }); }

// ui_kits/dashboard/charts.jsx
try { (() => {
// Kinetic Dusk — dashboard chart primitives (segments, not fills).
// Exported to window for the UI kit screens.

function TickGauge({
  value = 50
}) {
  const total = 40;
  const filled = Math.round(value / 100 * total);
  const ticks = [];
  for (let i = 0; i <= total; i++) {
    const a = (-90 + i * 4.5) * Math.PI / 180;
    const r1 = 70,
      r2 = 84;
    ticks.push(/*#__PURE__*/React.createElement("line", {
      key: i,
      x1: Math.sin(a) * r1,
      y1: -Math.cos(a) * r1,
      x2: Math.sin(a) * r2,
      y2: -Math.cos(a) * r2,
      stroke: i <= filled ? '#F2F1EB' : 'rgba(242,241,235,0.25)',
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }));
  }
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 200 110",
    width: "100%",
    role: "img",
    "aria-label": `Gauge at ${value} percent`
  }, /*#__PURE__*/React.createElement("g", {
    transform: "translate(100,100)"
  }, ticks, /*#__PURE__*/React.createElement("polygon", {
    points: "0,-52 4,-40 -4,-40",
    fill: "#fff"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "0,-28 4,-40 -4,-40",
    fill: "#fff",
    opacity: "0.55"
  })));
}
function SleepLine() {
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 240 70",
    width: "100%",
    height: "70",
    role: "img",
    "aria-label": "Sleep stages stepped line"
  }, /*#__PURE__*/React.createElement("line", {
    x1: "0",
    y1: "69",
    x2: "240",
    y2: "69",
    stroke: "rgba(255,255,255,0.08)"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4 60 L50 60 Q58 60 58 50 L58 42 Q58 34 66 34 L120 34 Q128 34 128 26 L128 20 Q128 12 136 12 L236 12",
    fill: "none",
    stroke: "var(--accent-pulse)",
    strokeWidth: "2.5",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4 66 L70 66 Q78 66 78 56 L78 50 Q78 42 86 42 L150 42 Q158 42 158 32 L158 28 Q158 20 166 20 L236 20",
    fill: "none",
    stroke: "var(--accent-signal)",
    strokeWidth: "2.5",
    strokeLinecap: "round"
  }));
}
function WaveSparkline() {
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 240 50",
    width: "100%",
    height: "50",
    role: "img",
    "aria-label": "Overlapping wave sparklines"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M0 25 C 30 5, 60 45, 90 25 S 150 5, 180 25 S 230 45, 240 25",
    fill: "none",
    stroke: "var(--accent-ember)",
    strokeWidth: "1.8"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M0 25 C 30 45, 60 5, 90 25 S 150 45, 180 25 S 230 5, 240 25",
    fill: "none",
    stroke: "rgba(242,241,235,0.35)",
    strokeWidth: "1.4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M0 28 C 40 12, 80 40, 120 24 S 200 10, 240 28",
    fill: "none",
    stroke: "rgba(240,182,47,0.45)",
    strokeWidth: "1.2"
  }));
}
function Waveform({
  peak = 30
}) {
  const lines = [];
  for (let i = 0; i < 60; i++) {
    const h = 6 + Math.abs(Math.sin(i * 0.55)) * 30 * (0.4 + i * 37 % 100 / 100 * 0.6);
    lines.push(/*#__PURE__*/React.createElement("line", {
      key: i,
      x1: i * 4 + 2,
      x2: i * 4 + 2,
      y1: 22 - h / 2,
      y2: 22 + h / 2,
      stroke: i === peak ? '#FF5A1F' : `rgba(242,241,235,${0.18 + h / 36 * 0.4})`,
      strokeWidth: "2",
      strokeLinecap: "round"
    }));
  }
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 240 44",
    width: "100%",
    height: "44",
    role: "img",
    "aria-label": "Focus session waveform"
  }, lines);
}
function HeartWeek({
  data = [2, 3, 2, 4, 1, 0, 0]
}) {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'flex-end',
      height: 56,
      marginBottom: 'var(--sp-2)'
    }
  }, data.map((n, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column-reverse',
      gap: 4
    }
  }, Array.from({
    length: 5
  }).map((_, j) => /*#__PURE__*/React.createElement("div", {
    key: j,
    style: {
      height: 11,
      borderRadius: 3.5,
      background: j < n ? 'var(--accent-signal)' : 'var(--accent-rest)'
    }
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      flex: 1,
      textAlign: 'center',
      fontSize: 'var(--fs-micro)',
      color: 'var(--text-tertiary)'
    }
  }, d))));
}
Object.assign(window, {
  TickGauge,
  SleepLine,
  WaveSparkline,
  Waveform,
  HeartWeek
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/dashboard/charts.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.PillField = __ds_scope.PillField;

__ds_ns.MetricCard = __ds_scope.MetricCard;

__ds_ns.MetricFooter = __ds_scope.MetricFooter;

__ds_ns.NavRail = __ds_scope.NavRail;

__ds_ns.SegmentBar = __ds_scope.SegmentBar;

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.Identity = __ds_scope.Identity;

})();
