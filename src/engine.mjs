/*
 * Decimal figure-wheel arithmetic prototype.
 * Model: digitwise parallel give-off, wrap warning, anticipation, concurrent carry,
 * and illustrative return of the source wheels. Neither geometry nor exact cam
 * schedule is claimed to reproduce a particular Babbage drawing.
 */
export class FigureWheel {
  constructor(digit = 0) {
    if (!Number.isInteger(digit) || digit < 0 || digit > 9) throw Error('Invalid decimal detent');
    this.digit = digit;
    this.turns = digit;
  }
  step(direction = 1) {
    if (direction !== 1 && direction !== -1) throw Error('Wheel motion must be one detent');
    const old = this.digit;
    this.turns += direction;
    this.digit = direction > 0 ? (old === 9 ? 0 : old + 1) : (old === 0 ? 9 : old - 1);
    return direction === 1 ? old === 9 : old === 0;
  }
}
export function parseDigits(value, width) {
  const str = String(value);
  if (!/^[0-9]+$/.test(str) || str.length > width) throw Error('Enter 1–' + width + ' decimal digits.');
  return str.padStart(width, '0').split('').reverse().map(Number);
}
export class MillAdder {
  constructor(width = 6, a = '27', b = '15') {
    if (!Number.isInteger(width) || width < 1 || width > 40) throw Error('Unsupported width');
    this.width = width; this.load(a, b);
  }
  load(a, b, direction=1) {
    this.direction=direction;
    const ad = parseDigits(a, this.width), bd = parseDigits(b, this.width);
    this.a = ad.map(d => new FigureWheel(d));
    this.b = bd.map(d => new FigureWheel(d));
    this.originalB = bd.slice();
    this.warning = Array(this.width).fill(false);
    this.incoming = Array(this.width).fill(false);
    this.propagate = Array(this.width).fill(false);
    this.phase = 'ready'; this.ticks = 0; this.overflow = false;
    this.last = {label:'Ready', detail:'Figure wheels are set to their input detents.', active:[]};
    return this.snapshot();
  }
  advance() {
    if (this.phase === 'done') return this.snapshot();
    this.ticks++;
    const n = this.width;
    let active = [];
    if (this.phase === 'ready' || this.phase === 'transfer') {
      if (this.b.some(w=>w.digit!==0)) {
        this.phase = 'transfer';
        for (let i=0;i<n;i++) if (this.b[i].digit!==0) {
          this.b[i].step(-1);
          if (this.a[i].step(this.direction)) this.warning[i] = true;
          active.push(i);
        }
        this.last = {label:'Give-off pulse',detail:'Each engaged source wheel moves back one detent; the corresponding accumulator wheel advances one. A 9→0 wrap sets its carry warning.',active};
      } else {
        this.phase = 'warn';
        active = this.warning.flatMap((w,i)=>w?[i]:[]);
        this.last = {label:'Carry warnings',detail: active.length ? 'Wrapped accumulator wheels have raised carry warnings.' : 'No accumulator wheel wrapped during the transfer.',active};
      }
    } else if (this.phase === 'warn') {
      this.phase = 'anticipate';
      // A carry warning at place i generates a carry into i+1.
      // A wheel at 9 relays a carry even if it did not wrap during addition.
      // This is a logical anticipation sweep, NOT sequential wheel movement.
      let signal = false;
      for (let i=0;i<n;i++) {
        this.incoming[i] = signal;
        this.propagate[i] = signal && this.a[i].digit === (this.direction===1?9:0);
        signal = this.warning[i] || this.propagate[i];
        if(this.incoming[i] || this.warning[i]) active.push(i);
      }
      this.overflow = signal;
      this.last = {label:'Anticipate carries',detail:'Carry sectors are selected before any carry wheel moves. A selected 9 relays the signal to the next cage.',active};
    } else if (this.phase === 'anticipate') {
      this.phase = 'carry';
      for (let i=0;i<n;i++) if (this.incoming[i]) { this.a[i].step(this.direction); active.push(i); }
      this.last = {label:'Apply carries',detail:'All selected accumulator wheels advance one detent in the same modeled phase.',active};
    } else if (this.phase === 'carry' || this.phase === 'restore') {
      if(this.b.some((w,i)=>w.digit!==this.originalB[i])) {
        this.phase='restore';
        for(let i=0;i<n;i++) if(this.b[i].digit!==this.originalB[i]) {this.b[i].step(1);active.push(i);}
        this.last={label:'Return source',detail:'The source axis returns to its original detents; the accumulator remains isolated.',active};
      } else {
        this.phase='done';
        this.last={label:'Complete',detail:this.overflow?'Result has wrapped at the register width. The overflow flag is set.':'The accumulator contains the result. The source axis has been restored.',active:[]};
      }
    }
    return this.snapshot();
  }
  snapshot() {
    const words = wheels => wheels.slice().reverse().map(w=>w.digit).join('');
    return {phase:this.phase,ticks:this.ticks,a:words(this.a),b:words(this.b),
      aDigits:this.a.map(w=>w.digit),bDigits:this.b.map(w=>w.digit),
      aTurns:this.a.map(w=>w.turns),bTurns:this.b.map(w=>w.turns),
      warning:this.warning.slice(),incoming:this.incoming.slice(),propagate:this.propagate.slice(),
      overflow:this.overflow,last:{...this.last,active:this.last.active.slice()}};
  }
}
