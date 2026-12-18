let audioContext: AudioContext | null = null;
let stopNodes: (() => void) | null = null;
let token = 0;

function audio(): AudioContext | null {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  return audioContext;
}

function halt() {
  stopNodes?.();
  stopNodes = null;
}

/** 接觸器吸合或釋放時的短促機械撞擊聲。 */
export function playContactorClick(pullIn: boolean) {
  const ctx = audio();
  if (!ctx) return;

  const fire = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dur = pullIn ? 0.07 : 0.045;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    const decay = pullIn ? 700 : 420;
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / decay);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = pullIn ? 820 : 1600;
    filter.Q.value = 0.8;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = pullIn ? 0.42 : 0.2;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(pullIn ? 150 : 240, now);
    thump.frequency.exponentialRampToValueAtTime(pullIn ? 60 : 110, now + dur);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(pullIn ? 0.38 : 0.14, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + dur);
  };

  if (ctx.state === 'running') fire();
  else void ctx.resume().then(fire).catch(() => undefined);
}

/** 在點擊當下叫醒音訊，讓隨後的蜂鳴器可以出聲。 */
export function primeBuzzerAudio() {
  const ctx = audio();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

/** 過載蜂鳴器通電時發出間歇方波。回傳這次呼叫結束後是否正在鳴叫。 */
export function setBuzzerTone(on: boolean): Promise<boolean> {
  const mine = ++token;
  if (!on) {
    halt();
    return Promise.resolve(false);
  }

  const ctx = audio();
  if (!ctx) return Promise.resolve(false);

  const begin = () => {
    if (mine !== token) return stopNodes !== null;
    if (stopNodes) return true;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pulse = ctx.createOscillator();
    const pulseGain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 2400;
    gain.gain.value = 0.012;
    pulse.type = 'square';
    pulse.frequency.value = 4;
    pulseGain.gain.value = 0.012;
    pulse.connect(pulseGain);
    pulseGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    pulse.start();
    stopNodes = () => {
      try {
        osc.stop();
      } catch {
        /* 已停止 */
      }
      try {
        pulse.stop();
      } catch {
        /* 已停止 */
      }
      osc.disconnect();
      pulse.disconnect();
      pulseGain.disconnect();
      gain.disconnect();
    };
    return true;
  };

  if (ctx.state === 'running') return Promise.resolve(begin());
  return ctx.resume().then(begin).catch(() => false);
}
