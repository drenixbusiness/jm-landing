'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { SCENE_ROUTES } from '@/lib/site';
import { isChristmas } from '@/christmas/config';

const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/i;

// GPU check. Creating a WebGL context on a machine without a GPU (software rendering) costs
// 0.7–1 s of CPU, so it runs in a worker on an OffscreenCanvas and never blocks the page.
const PROBE_SRC = `onmessage = () => {
  const r = { ok: false, gpu: '' };
  try {
    if (typeof OffscreenCanvas === 'undefined') { r.unsupported = true; }
    else {
      const c = new OffscreenCanvas(1, 1), a = { failIfMajorPerformanceCaveat: true };
      const gl = c.getContext('webgl2', a) || c.getContext('webgl', a);
      if (gl) {
        const i = gl.getExtension('WEBGL_debug_renderer_info');
        r.gpu = i ? String(gl.getParameter(i.UNMASKED_RENDERER_WEBGL)) : '';
        r.ok = true;
        const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      }
    }
  } catch (e) { r.err = String(e); }
  postMessage(r);
};`;

function probeMainThread() {
  try {
    const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const i = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = i ? String(gl.getParameter(i.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE_GL.test(gpu);
  } catch {
    return false;
  }
}

function hasRealGpu() {
  return new Promise((resolve) => {
    let worker, url;
    const done = (v) => {
      clearTimeout(timer);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      resolve(v);
    };
    // No answer in 4 s means a very slow (software) context: treat it as no GPU.
    const timer = setTimeout(() => done(false), 4000);
    try {
      url = URL.createObjectURL(new Blob([PROBE_SRC], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = ({ data }) => {
        // Old browsers without OffscreenCanvas WebGL (Safari < 17) all run on real GPUs.
        if (data.unsupported) done(probeMainThread());
        else done(data.ok && !SOFTWARE_GL.test(data.gpu));
      };
      worker.onerror = () => done(probeMainThread());
      worker.postMessage(0);
    } catch {
      done(probeMainThread());
    }
  });
}

// Which version of the scene this device should get:
//   'off'  — no 3D at all (no GPU / software WebGL, Save-Data, 2G, ~1 GB RAM): the static background stays.
//   'lite' — 3D without the 2.7–3 MB truck model (3G): the procedural tractor is drawn instead.
//   'full' — everything.
async function sceneTier() {
  const conn = navigator.connection;
  const net = conn?.effectiveType || '';
  if (conn?.saveData || /2g/.test(net)) return 'off';
  if (matchMedia('(prefers-reduced-data: reduce)').matches) return 'off';
  if (navigator.deviceMemory && navigator.deviceMemory < 2) return 'off';
  if (!(await hasRealGpu())) return 'off';
  return net === '3g' ? 'lite' : 'full';
}

// The scene is decoration, so it never competes with loading the page: it boots on the visitor's
// first scroll / touch / mouse move / key press, or 6 s after load if they just sit and read.
const ENGAGE_EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
function whenEngaged(fn) {
  let fired = false, timer = 0;
  const go = () => {
    if (fired) return;
    fired = true;
    clearTimeout(timer);
    for (const e of ENGAGE_EVENTS) removeEventListener(e, go, { capture: true });
    // Run in idle time so the interaction itself paints first.
    if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 1000 });
    else setTimeout(fn, 50);
  };
  const arm = () => {
    for (const e of ENGAGE_EVENTS) addEventListener(e, go, { capture: true, passive: true });
    timer = setTimeout(go, 6000);
  };
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm, { once: true });
}

// One persistent WebGL canvas for the whole site. It is created on the first 3D page,
// paused (and hidden) on solid pages like the truck catalog, and re-targeted to the
// current page's sections on every client-side navigation.
export default function SceneBackground({ glbUrl, signFont }) {
  const pathname = usePathname();
  const cfg = SCENE_ROUTES[pathname];
  const canvasRef = useRef(null);
  const ctl = useRef(null);
  const starting = useRef(false);
  const unmounted = useRef(false);
  const disabled = useRef(false); // tier 'off', or the watchdog found the device too slow
  const cfgRef = useRef(cfg);
  const [live, setLive] = useState(false);
  cfgRef.current = cfg;

  useEffect(() => {
    document.documentElement.dataset.scene = cfg ? 'on' : 'off';
    if (!cfg) {
      ctl.current?.setPaused(true);
      return;
    }
    if (ctl.current) {
      ctl.current.setPaused(false);
      // Wait for the new page's sections to be laid out.
      requestAnimationFrame(() => ctl.current?.setSections(cfg.ids, cfg.keys));
      return;
    }
    if (starting.current || disabled.current) return;
    starting.current = true;
    const params = new URLSearchParams(location.search);
    const tod = params.get('tod') || 'auto';
    const onSlow = () => {
      disabled.current = true;
      setLive(false);
      const stop = ctl.current;
      ctl.current = null;
      setTimeout(() => stop?.(), 1000); // after the canvas has faded out
    };
    const start = async () => {
      // ?scene=full|lite|off overrides the automatic choice (handy for testing).
      const tier = params.get('scene') || (await sceneTier());
      if (tier === 'off' || unmounted.current) {
        disabled.current = true;
        starting.current = false;
        return;
      }
      import('@/lib/scene')
        .then(({ initScene }) => {
          const c = cfgRef.current || cfg;
          const theme = isChristmas() ? 'christmas' : 'default';
          return initScene(canvasRef.current, {
            ids: c.ids, keys: c.keys, timeOfDay: tod, fontFamily: signFont, theme, onSlow,
            glbUrl: tier === 'full' ? glbUrl : null,
          });
        })
        .then((teardown) => {
          if (unmounted.current) return teardown();
          ctl.current = teardown;
          const c = cfgRef.current;
          if (!c) teardown.setPaused(true);
          else teardown.setSections(c.ids, c.keys);
          setLive(true);
        })
        .catch((err) => {
          console.warn('[scene] WebGL unavailable, showing static background', err);
        })
        .finally(() => { starting.current = false; });
    };
    // ?scene=... starts right after load (no waiting for interaction) so the scene can be tested.
    if (!params.get('scene')) whenEngaged(start);
    else if (document.readyState === 'complete') start();
    else addEventListener('load', () => start(), { once: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      ctl.current?.();
      ctl.current = null;
    };
  }, []);

  return (
    <div className="scene" data-active={cfg ? 'true' : 'false'} data-live={live ? 'true' : 'false'} aria-hidden="true">
      <canvas ref={canvasRef} className="scene__canvas" />
      <div className="scene__vignette" />
    </div>
  );
}
