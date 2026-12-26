import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  dispose: Array<() => void>;
}

export interface SceneShellProps {
  ariaLabel: string;
  caption?: string;
  reducedMotion?: boolean;
  onFallback: () => void;
  setup: (ctx: ThreeSceneContext) => (elapsed: number) => void;
  updateKey: string;
}

/**
 * Lightweight, lazy-loaded isometric WebGL shell.
 * - Capped DPR (<= 2)
 * - No shadows or post-processing
 * - Pauses offscreen (IntersectionObserver) and when tab is hidden
 * - Disposes GPU resources and handles webglcontextlost gracefully
 */
export function SceneShell({
  ariaLabel,
  caption = 'Schematic 3D view · engine-driven',
  reducedMotion = false,
  onFallback,
  setup,
  updateKey,
}: SceneShellProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const setupRef = useRef(setup);
  setupRef.current = setup;
  const fallbackRef = useRef(onFallback);
  fallbackRef.current = onFallback;
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      fallbackRef.current();
      return;
    }

    const w = Math.max(host.clientWidth, 240);
    const h = Math.max(host.clientHeight, 160);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    renderer.domElement.className = 'scene3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const aspect = w / h;
    const frustum = 5.4;
    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      100
    );
    camera.position.set(6, 5.2, 6);
    camera.lookAt(0, 0.7, 0);

    const scene = new THREE.Scene();

    // Clean, restrained studio lighting matching Aftermath's pine/ivory palette
    const ambient = new THREE.AmbientLight(0xf8f8f3, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.75);
    keyLight.position.set(5, 8, 4);
    const fillLight = new THREE.DirectionalLight(0xc4f56a, 0.25);
    fillLight.position.set(-5, 3, -4);
    scene.add(ambient, keyLight, fillLight);

    const disposeList: Array<() => void> = [];
    const animate = setupRef.current({ scene, camera, renderer, dispose: disposeList });

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
      fallbackRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    let rafId = 0;
    let inView = true;
    let docVisible = !document.hidden;
    const startTime = performance.now();

    const renderOnce = (t: number) => {
      animate(t);
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (!inView || !docVisible) {
        rafId = 0;
        return;
      }
      renderOnce((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion) {
        renderOnce(0.8);
        return;
      }
      if (!rafId && inView && docVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) startLoop();
              else if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(host);

    const onVisChange = () => {
      docVisible = !document.hidden;
      if (docVisible) startLoop();
      else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const nw = Math.max(host.clientWidth, 240);
            const nh = Math.max(host.clientHeight, 160);
            const na = nw / nh;
            camera.left = (-frustum * na) / 2;
            camera.right = (frustum * na) / 2;
            camera.top = frustum / 2;
            camera.bottom = -frustum / 2;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh, false);
            if (reducedMotion) renderOnce(0.8);
          })
        : null;
    ro?.observe(host);

    renderOnce(0);
    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const fn of disposeList) fn();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [updateKey, reducedMotion]);

  if (contextLost) return null;

  return (
    <div ref={hostRef} className="scene3d-shell" role="img" aria-label={ariaLabel}>
      <span className="scene3d-caption">{caption}</span>
    </div>
  );
}
