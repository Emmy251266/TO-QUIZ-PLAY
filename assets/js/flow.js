/* TO-Quiz shared clock. The host screen and every phone use this same file,
   so they change screens at the same moment even when phones have no data. */
window.TOQUIZ_FLOW = (function () {
  const T = { lead: 15000, popup: 2500, read: 4000, reveal: 5000 };

  // Which screen should be showing at time `now`?
  function at(quiz, startAt, now) {
    let t = now - startAt;
    if (t < 0) return { phase: 'lead', i: 0, left: -t, dur: T.lead };
    for (let i = 0; i < quiz.length; i++) {
      const answer = (Number(quiz[i].time) || 20) * 1000;
      for (const [phase, dur] of [['popup', T.popup], ['read', T.read], ['answer', answer], ['reveal', T.reveal]]) {
        if (t < dur) return { phase, i, left: dur - t, dur };
        t -= dur;
      }
    }
    return { phase: 'end', i: quiz.length - 1, left: 0, dur: 0 };
  }

  // Difference between this device's clock and the web server's clock, in ms.
  async function clockOffset() {
    let low = -Infinity;
    let high = Infinity;
    for (let n = 0; n < 8; n++) {
      try {
        const t0 = Date.now();
        const res = await fetch(`config.js?clock=${t0}`, { method: 'HEAD', cache: 'no-store' });
        const t1 = Date.now();
        const server = Date.parse(res.headers.get('date'));
        if (server) {
          low = Math.max(low, server - t1);
          high = Math.min(high, server + 1000 - t0);
        }
      } catch (err) {
        break;
      }
      await new Promise((r) => setTimeout(r, 170));
    }
    return Number.isFinite(low) && Number.isFinite(high) ? Math.round((low + high) / 2) : 0;
  }

  const SHAPES = ['M12 4L3 20h18L12 4z', 'M12 3l9 9-9 9-9-9 9-9z', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M5 5h14v14H5z'];

  function shape(i) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', SHAPES[i]);
    svg.append(path);
    return svg;
  }

  return { T, at, clockOffset, shape };
})();
