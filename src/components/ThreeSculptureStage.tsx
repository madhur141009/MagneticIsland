import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface ThreeSculptureStageProps {
  progress?: number; // 0..1 scroll progress
  mode?: 'peripheral-rings' | 'finale-monolith';
  className?: string;
}

export const ThreeSculptureStage: React.FC<ThreeSculptureStageProps> = ({
  progress = 0,
  mode = 'peripheral-rings',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const { reducedMotion } = useReducedMotionPref();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 9);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xf7f1f3, 0.7);
    scene.add(ambient);

    const roseLight = new THREE.PointLight(0xff6b8b, 2.8, 25);
    roseLight.position.set(5, 4, 6);
    scene.add(roseLight);

    const amberLight = new THREE.PointLight(0xfbbf24, 2.4, 25);
    amberLight.position.set(-5, -3, 5);
    scene.add(amberLight);

    const group = new THREE.Group();
    scene.add(group);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const matWireRose = new THREE.MeshStandardMaterial({
      color: 0xff6b8b,
      metalness: 0.85,
      roughness: 0.2,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const matMetallicAmber = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.92,
      roughness: 0.18,
      transparent: true,
      opacity: 0.42,
    });
    const matObsidian = new THREE.MeshStandardMaterial({
      color: 0x2e2027,
      metalness: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55,
    });
    materials.push(matWireRose, matMetallicAmber, matObsidian);

    const ringGeo1 = new THREE.TorusGeometry(2.6, 0.025, 16, 96);
    const ringGeo2 = new THREE.TorusGeometry(3.35, 0.018, 12, 96);
    const icoGeo = new THREE.IcosahedronGeometry(0.68, 1);
    const knotGeo = new THREE.TorusKnotGeometry(1.35, 0.16, 120, 18);
    geometries.push(ringGeo1, ringGeo2, icoGeo, knotGeo);

    const ring1 = new THREE.Mesh(ringGeo1, matMetallicAmber);
    ring1.rotation.x = Math.PI * 0.34;
    ring1.rotation.y = Math.PI * 0.14;
    group.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo2, matWireRose);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    group.add(ring2);

    let centerSculpture: THREE.Mesh;
    if (mode === 'finale-monolith') {
      centerSculpture = new THREE.Mesh(knotGeo, matWireRose);
      centerSculpture.position.set(0, 0, -1.8);
    } else {
      centerSculpture = new THREE.Mesh(icoGeo, matObsidian);
      centerSculpture.position.set(3.4, 1.7, -1.5);
    }
    group.add(centerSculpture);

    const satellite = new THREE.Mesh(icoGeo, matWireRose);
    satellite.scale.setScalar(0.55);
    satellite.position.set(-3.5, -1.8, -2.0);
    group.add(satellite);

    const applyResponsiveLayout = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const isMobile = w < 768;
      group.scale.setScalar(isMobile ? 0.58 : 1.0);
      if (mode !== 'finale-monolith') {
        centerSculpture.position.set(isMobile ? 2.1 : 3.6, isMobile ? 2.6 : 1.7, -2.2);
        satellite.position.set(isMobile ? -2.1 : -3.6, isMobile ? -2.6 : -1.8, -2.4);
      }
    };

    applyResponsiveLayout();
    window.addEventListener('resize', applyResponsiveLayout, { passive: true });

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (isVisible) {
        const t = reducedMotion ? 1.2 : clock.getElapsedTime();
        const p = progressRef.current;

        ring1.rotation.z = t * 0.16 + p * Math.PI * 1.4;
        ring1.rotation.x = Math.PI * 0.34 + p * 0.65;
        ring2.rotation.y = -t * 0.12 - p * Math.PI * 1.1;
        centerSculpture.rotation.x = t * 0.25 + p * 2.2;
        centerSculpture.rotation.y = t * 0.32 + p * 1.8;
        satellite.rotation.y = -t * 0.28;

        // Expand rings apart into depth planes as camera zooms through portal
        const spread = 1 + p * 2.6;
        ring1.scale.setScalar(spread);
        ring2.scale.setScalar(1 + p * 3.1);
        camera.position.z = 9 - p * 3.2;

        renderer.render(scene, camera);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', applyResponsiveLayout);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden ${className}`}
    />
  );
};
