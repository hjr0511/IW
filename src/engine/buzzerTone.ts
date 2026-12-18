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

/** 電磁式蜂鳴器：通電期間持續低頻蜂鳴，不是高音間歇嗶聲。 */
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

    const voice = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const flutter = ctx.createOscillator();
    const flutterGain = ctx.createGain();
    const mix = ctx.createGain();
    const overtoneGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    voice.type = 'square';
    voice.frequency.value = 480;
    overtone.type = 'square';
    overtone.frequency.value = 960;
    overtoneGain.gain.value = 0.22;
    flutter.type = 'sine';
    flutter.frequency.value = 32;
    flutterGain.gain.value = 18;
    mix.gain.value = 0.05;
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;

    flutter.connect(flutterGain);
    flutterGain.connect(voice.frequency);
    voice.connect(mix);
    overtone.connect(overtoneGain);
    overtoneGain.connect(mix);
    mix.connect(filter);
    filter.connect(ctx.destination);

    voice.start();
    overtone.start();
    flutter.start();
    stopNodes = () => {
      for (const node of [voice, overtone, flutter]) {
        try {
          node.stop();
        } catch {
          /* 已停止 */
        }
      }
      voice.disconnect();
      overtone.disconnect();
      flutter.disconnect();
      flutterGain.disconnect();
      overtoneGain.disconnect();
      mix.disconnect();
      filter.disconnect();
    };
    return true;
  };

  if (ctx.state === 'running') return Promise.resolve(begin());
  return ctx.resume().then(begin).catch(() => false);
}
