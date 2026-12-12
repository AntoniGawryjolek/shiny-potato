/* Basik – detekcja wysokości dźwięku (YIN) + narzędzia do nut */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Pitch = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

  // "Eb1" -> numer MIDI (E1 = 28, A4 = 69)
  function parseNote(s) {
    const m = /^([A-Ga-g])([#b♯♭]?)(-?\d+)$/.exec(String(s).trim());
    if (!m) return null;
    let n = SEMI[m[1].toUpperCase()];
    if (m[2] === '#' || m[2] === '♯') n++;
    else if (m[2] === 'b' || m[2] === '♭') n--;
    return 12 * (parseInt(m[3], 10) + 1) + n;
  }
  function noteName(m, flats) {
    const pc = ((Math.round(m) % 12) + 12) % 12;
    return (flats ? FLAT : SHARP)[pc];
  }
  function noteOct(m) { return Math.floor(Math.round(m) / 12) - 1; }
  function midiToFreq(m, a4) { return (a4 || 440) * Math.pow(2, (m - 69) / 12); }
  function freqToMidi(f, a4) { return 69 + 12 * Math.log2(f / (a4 || 440)); }

  /**
   * YIN. buf = Float32Array z próbkami (time domain), sr = sample rate.
   * Zwraca {freq, clarity, rms} albo null gdy brak wyraźnego dźwięku.
   * Próbki są uśredniane (decymacja do ok. 12 kHz) – to w zupełności
   * wystarcza dla basu i jest bardzo tanie obliczeniowo.
   */
  function yin(buf, sr, o) {
    o = o || {};
    const fmin = o.fmin || 25, fmax = o.fmax || 500;
    const thr = o.threshold || 0.15, minRms = o.minRms || 0.006;

    let e = 0;
    for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i];
    const rms = Math.sqrt(e / buf.length);
    if (rms < minRms) return null;

    const ds = Math.max(1, Math.floor(sr / (o.targetRate || 12000)));
    const n = Math.floor(buf.length / ds);
    const x = new Float32Array(n);
    let mean = 0;
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < ds; j++) s += buf[i * ds + j];
      x[i] = s / ds;
      mean += x[i];
    }
    mean /= n;
    for (let i = 0; i < n; i++) x[i] -= mean;

    const rate = sr / ds;
    const W = Math.floor(n / 2);
    const tauMax = Math.min(Math.floor(rate / fmin), W - 1);
    const tauMin = Math.max(2, Math.floor(rate / fmax));
    if (tauMax <= tauMin + 2) return null;

    const cm = new Float32Array(tauMax + 2);
    cm[0] = 1;
    let run = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
      let sum = 0;
      for (let j = 0; j < W; j++) {
        const d = x[j] - x[j + tau];
        sum += d * d;
      }
      run += sum;
      cm[tau] = run > 0 ? (sum * tau) / run : 1;
    }

    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (cm[t] < thr) {
        while (t + 1 <= tauMax && cm[t + 1] < cm[t]) t++;
        tau = t;
        break;
      }
    }
    if (tau < 0) {
      let min = 1, mi = -1;
      for (let t = tauMin; t <= tauMax; t++) if (cm[t] < min) { min = cm[t]; mi = t; }
      if (mi < 0 || min > 0.3) return null;
      tau = mi;
    }

    let t0 = tau;
    if (tau > 1 && tau < tauMax) {
      const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1];
      const den = 2 * (a - 2 * b + c);
      if (den !== 0) t0 = tau + (a - c) / den;
    }
    return { freq: rate / t0, clarity: 1 - cm[tau], rms: rms };
  }

  return { parseNote, noteName, noteOct, midiToFreq, freqToMidi, yin, SHARP, FLAT };
});
