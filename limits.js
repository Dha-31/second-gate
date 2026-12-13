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

  function compare(size, model, supplied) {
    const limits = Object.hasOwn(models, model)
      ? [...models[model]] : measurements(supplied || []);
    const margins = limits.map((limit, i) => {
      if (limit === null || size[i] === null) return null;
      return Number((limit - size[i]).toPrecision(12));
    });
    // A known conflict remains actionable even if another axis is missing.
    const status = margins.some(m => m !== null && m < 0) ? 'over'
      : margins.includes(null) ? 'unknown' : 'within';
    return { limits, margins, status };
  }

  function check(dims, leg, supplied) {
    const size = measurements(dims);
    const applicable = leg.confirmed === true && leg.domestic === true &&
      ['Qantas', 'QantasLink'].includes(leg.carrier);
    return {
      old: compare(size, applicable ? leg.before : null),
      current: compare(size, applicable ? leg.after : null, applicable ? null : supplied)
    };
  }

  function classify({ old, current }) {
    return current.margins.map((now, i) => {
      const prior = old.margins[i];
      if (prior === null || now === null) return 'unknown';
      if (now < 0) return prior < 0 ? 'persistent' : 'new';
      if (prior < 0) return 'resolved';
      return now === prior ? 'unchanged' : 'within';
    });
  }

  function changes(dims, leg) {
    return classify(check(dims, leg));
  }

  function alternatives(dims, leg) {
    const { current } = check(dims, leg);
    if (current.status !== 'over' || current.margins.includes(null)) return [];
    const size = measurements(dims);
    return Object.keys(models).filter(model => compare(size, model).status === 'within');
  }

  const descriptions = {
    new: 'new conflict',
    persistent: 'existing conflict remains',
    resolved: 'previous conflict cleared',
    unchanged: 'unchanged',
    within: 'within both limits',
    unknown: 'change unknown'
  };

  function marginText(value) {
    if (value === null) return 'unknown';
    return (value > 0 ? '+' : '') + value + ' cm';
  }

  function message(dims, leg, helper=false) {
    const owner=helper?'the traveller’s':'my';
    const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ') || 'unconfirmed';
    const size = measurements(dims);
    const result = check(dims, leg);
    const { old, current } = result;
    const lines = [
      (helper?'Hello, I am writing on behalf of the traveller. Could':'Hello, could')+
        ' you please reconfirm the transport arrangements for '+owner+' powered wheelchair?',
      '',
      'Flight or route: ' + clean(leg.route),
      'Current operating carrier: ' + clean(leg.carrier),
      'Original aircraft: ' + clean(leg.before),
      'Current aircraft: ' + clean(leg.after),
      'Wheelchair in transport configuration: ' + axes.map((axis, i) =>
        axis + ' ' + (size[i] === null ? 'unconfirmed' : size[i] + ' cm')).join(', ') + '.',
      ''
    ];
    if (!leg.carrier || leg.carrier==='Other – unconfirmed') {
      lines.push('Which airline will operate this flight, and how can I reach its assistance team?');
    }
    if (old.limits[0] === null && current.limits[0] === null) {
      lines.push('I could not verify a change in limits. Please confirm the aircraft and the applicable mobility aid limits.');
    } else {
      lines.push('Qantas Disability Access Facilitation Plan (September 2026, section 7.7, Table 1), width × height × length:');
      const limitText = entry => entry.limits[0] === null ? 'unknown' : entry.limits.join(' × ') + ' cm';
      lines.push('Original limits: ' + limitText(old) + '. Current limits: ' + limitText(current) + '.');
      if (old.limits[0] === null || current.limits[0] === null) {
        lines.push('I cannot compare both aircraft. Please confirm the missing limits.');
      }
      lines.push('', 'Margins (limit minus chair size), original to current:');
      classify(result).forEach((change, i) => {
        const now = current.margins[i];
        const axis = axes[i];
        const label = axis[0].toUpperCase() + axis.slice(1);
        const conflict = now !== null && now < 0 ? (helper?' The traveller’s':' My')+' chair exceeds the current ' + axis + ' limit by ' + (-now) + ' cm.' : '';
        lines.push(label + ': ' + marginText(old.margins[i]) + ' to ' + marginText(now) +
          ' (' + descriptions[change] + ').' + conflict);
      });
    }
    lines.push('', 'Can you confirm whether '+owner+' chair can travel on this flight, including any weight, battery and handling requirements? If it cannot, what alternatives are available? Thank you.');
    return lines.join('\n');
  }

  globalThis.Gate = Object.freeze({ models, check, changes, alternatives, message, measurements });
})();
