"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const KEY = "casefile.ambience.v1";

/** Rain against a window and a low room tone, synthesised with Web Audio (no audio files). */
function startAmbience(ctx: AudioContext): () => void {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Rain: two seconds of looping noise, band-limited to a soft hiss.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brownish
      d[i] = last * 3.2 + white * 0.08;
    }
  }
  const rain = ctx.createBufferSource();
  rain.buffer = buf;
  rain.loop = true;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 350;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 5200;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0.55;
  rain.connect(hp).connect(lp).connect(rainGain).connect(master);

  // Slow swell in the rain, like gusts of wind.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.18;
  lfo.connect(lfoGain).connect(rainGain.gain);

  // Room tone: two detuned low sines, barely audible.
  const drones = [55, 82.6].map((f) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = 0.035;
    o.connect(g).connect(master);
    o.start();
    return o;
  });

  rain.start();
  lfo.start();
  master.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 2.5);

  return () => {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    setTimeout(() => {
      [rain, lfo, ...drones].forEach((n) => n.stop());
      master.disconnect();
    }, 700);
  };
}

export function AmbienceToggle() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const play = () => {
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    void ctx.resume();
    stopRef.current?.();
    stopRef.current = startAmbience(ctx);
  };

  const toggle = () => {
    const next = !on;
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (next) play();
    else {
      stopRef.current?.();
      stopRef.current = null;
    }
  };

  // Browsers only allow audio after a user gesture: if the player left sound on,
  // resume it on their first click or key press.
  useEffect(() => {
    let wanted = false;
    try {
      wanted = localStorage.getItem(KEY) === "1";
    } catch {
      /* ignore */
    }
    if (!wanted) return;
    setOn(true);
    const resume = () => {
      if (!stopRef.current) play();
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      stopRef.current?.();
      void ctxRef.current?.close();
    },
    [],
  );

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Slå stemningslyd fra" : "Slå stemningslyd til"}
      title={on ? "Stemningslyd: til" : "Stemningslyd: fra"}
      data-testid="ambience-toggle"
      className={`focus-ring grid h-10 w-10 place-items-center rounded-[4px] sm:h-8 sm:w-8 ${on ? "text-signal-300" : "text-ink-400 hover:text-ink-200"}`}
    >
      {on ? <Volume2 size={15} /> : <VolumeX size={15} />}
    </button>
  );
}
