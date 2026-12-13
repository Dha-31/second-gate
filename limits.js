(() => {
  'use strict';

  // Qantas Disability Access Facilitation Plan, September 2026, §7.7(a),
  // Table 1, p. 43. Adjusted dimensions in cm, ordered width, height, length.
  const models = {
    'Dash 8': [85, 130, 115],
    B737: [100, 84, 125],
    A330: [150, 160, 150],
    A380: [150, 160, 150],
    B787: [150, 160, 150],
    A220: [79, 79, 113]
  };
  Object.values(models).forEach(Object.freeze);
  Object.freeze(models);
  const axes = ['width', 'height', 'length'];

  function measurements(dims) {
    return axes.map((_, i) => {
      const text = String(dims[i] ?? '').trim().replace(',', '.');
      if (!/^(?:\d+\.?\d*|\.\d+)$/.test(text)) return null;
      const cm = Number(text);
      return cm > 0 && Number.isFinite(cm) ? cm : null;
    });
  }

  function compare(size, carrier, model) {
    const limits = ['Qantas','QantasLink'].includes(carrier) && Object.hasOwn(models, model)
      ? [...models[model]] : [null, null, null];
    const margins = limits.map((limit, i) => {
      if (limit === null || size[i] === null) return null;
      return Number((limit - size[i]).toPrecision(12));
    });
    // A known conflict remains actionable even if another axis is missing.
    const status = margins.some(m => m !== null && m < 0) ? 'over'
      : margins.includes(null) ? 'unknown' : 'within';
    return { limits, margins, status };
  }

  function check(dims, leg) {
    const size = measurements(dims);
    return {
      old: compare(size, leg.confirmed === false ? null : leg.carrier, leg.before),
      current: compare(size, leg.confirmed === false ? null : leg.carrier, leg.after)
    };
  }

  function message(dims, leg) {
    const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ') || 'unconfirmed';
    const size = measurements(dims);
    const { current } = check(dims, leg);
    const lines = [
      'Hello, could you please reconfirm the transport arrangements for my powered wheelchair?',
      '',
      'Flight or route: ' + clean(leg.route),
      'Operating carrier: ' + clean(leg.carrier),
      'Original aircraft: ' + clean(leg.before),
      'Current aircraft: ' + clean(leg.after),
      'Wheelchair in transport configuration: ' + axes.map((axis, i) =>
        axis + ' ' + (size[i] === null ? 'unconfirmed' : size[i] + ' cm')).join(', ') + '.',
      ''
    ];
    if (current.limits[0] === null) {
      lines.push('Please confirm the aircraft and the applicable mobility aid limits.');
    } else {
      lines.push('The Qantas Disability Access Facilitation Plan (September 2026, section 7.7, Table 1) lists ' +
        current.limits.join(' × ') + ' cm (width × height × length) for the ' + clean(leg.after) + '.');
      current.margins.forEach((margin, i) => {
        if (margin !== null && margin < 0) {
          lines.push('My wheelchair exceeds the listed ' + axes[i] + ' limit by ' + (-margin) + ' cm.');
        }
      });
    }
    lines.push('', 'Can you confirm whether my chair can travel on this flight, including any weight, battery and handling requirements? If it cannot, what alternatives are available? Thank you.');
    return lines.join('\n');
  }

  globalThis.Gate = Object.freeze({ models, check, message, measurements });
})();
