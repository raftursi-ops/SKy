import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import { applySkierEquipment, applySkierSkin, createSkierRig, SkierRig } from '../game/models';
import { createProceduralTextures } from '../game/textures';
import { AtmospherePreset, EquippedGear, MovementMode, SkinConfig } from '../game/types';

interface CharacterPreview3DProps {
  skinConfig: SkinConfig;
  equipment: EquippedGear;
  atmosphere: AtmospherePreset;
  snowIntensity: number;
  suggestedMode?: MovementMode;
}

const PREVIEW_MODES: Array<{ id: MovementMode; label: string }> = [
  { id: 'walk', label: 'À pied' },
  { id: 'ski', label: 'Skis' },
  { id: 'snowboard', label: 'Snowboard' },
  { id: 'skates', label: 'Patins' },
  { id: 'sled', label: 'Luge' },
  { id: 'fatbike', label: 'Fat Bike' },
];

function applyPreviewPose(rig: SkierRig, mode: MovementMode, t: number): void {
  const breathe = Math.sin(t * 2.1) * 0.018;

  rig.skisGroup.visible = mode === 'ski';
  rig.snowboardGroup.visible = mode === 'snowboard';
  rig.sledGroup.visible = mode === 'sled';
  rig.fatBikeGroup.visible = mode === 'fatbike';
  rig.leftSkate.visible = mode === 'skates';
  rig.rightSkate.visible = mode === 'skates';
  rig.leftPole.visible = mode === 'ski';
  rig.rightPole.visible = mode === 'ski';
  rig.cocoaMug.visible = false;

  rig.bodyTilt.rotation.set(0, 0, 0);
  rig.bodyTilt.position.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.fatBikeFrontFork.rotation.y = 0;

  if (mode === 'sled') {
    rig.torso.position.set(0, 0.36, -0.18);
    rig.torso.rotation.x = -0.18;
    rig.leftLeg.position.set(-0.17, 0.42, -0.1);
    rig.rightLeg.position.set(0.17, 0.42, -0.1);
    rig.leftLeg.rotation.set(-1.05, 0.12, 0);
    rig.rightLeg.rotation.set(-1.05, -0.12, 0);
    rig.leftArm.rotation.set(-0.88, 0, -0.18);
    rig.rightArm.rotation.set(-0.88, 0, 0.18);
  } else if (mode === 'fatbike') {
    rig.torso.position.set(0, 0.78, -0.2);
    rig.torso.rotation.set(0.38, 0, 0);
    const pedal = Math.sin(t * 3.4) * 0.22;
    rig.leftLeg.position.set(-0.19, 0.78, -0.15);
    rig.rightLeg.position.set(0.19, 0.78, -0.15);
    rig.leftLeg.rotation.set(-0.62 + pedal, 0, 0);
    rig.rightLeg.rotation.set(-0.62 - pedal, 0, 0);
    rig.leftArm.rotation.set(-1.05, 0, -0.14);
    rig.rightArm.rotation.set(-1.05, 0, 0.14);
    rig.fatBikeFrontFork.rotation.y = Math.sin(t * 0.9) * 0.14;
    rig.fatBikeFrontWheel.rotation.x = t * 1.4;
    rig.fatBikeRearWheel.rotation.x = t * 1.4;
  } else if (mode === 'snowboard') {
    rig.torso.position.set(0, 0.87 + breathe * 0.3, 0);
    rig.torso.rotation.set(0.06, 0, 0);
    rig.head.rotation.y = -Math.PI * 0.38;
    rig.leftLeg.position.set(0, 0.86, 0.25);
    rig.rightLeg.position.set(0, 0.86, -0.25);
    rig.leftLeg.rotation.set(-0.18, Math.PI * 0.5 + 0.22, -0.12);
    rig.rightLeg.rotation.set(-0.18, Math.PI * 0.5 - 0.18, 0.12);
    rig.leftArm.rotation.set(0.05, 0, -0.45);
    rig.rightArm.rotation.set(0.05, 0, 0.45);
  } else if (mode === 'ski') {
    rig.torso.position.set(0, 0.87 + breathe * 0.3, 0);
    rig.torso.rotation.x = 0.14;
    rig.leftLeg.position.set(-0.18, 0.86, 0);
    rig.rightLeg.position.set(0.18, 0.86, 0);
    rig.leftLeg.rotation.set(-0.14, 0, 0);
    rig.rightLeg.rotation.set(-0.14, 0, 0);
    rig.leftArm.rotation.set(-0.28 + breathe, 0, -0.18);
    rig.rightArm.rotation.set(-0.28 - breathe, 0, 0.18);
  } else if (mode === 'skates') {
    rig.torso.position.set(0, 0.9 + breathe * 0.3, 0);
    rig.leftLeg.position.set(-0.18, 0.86, 0);
    rig.rightLeg.position.set(0.18, 0.86, 0);
    rig.leftLeg.rotation.set(-0.08, 0.12, 0);
    rig.rightLeg.rotation.set(0.1, -0.12, 0);
    rig.leftArm.rotation.set(0.1 + breathe, 0, -0.16);
    rig.rightArm.rotation.set(-0.1 - breathe, 0, 0.16);
  } else {
    rig.torso.position.set(0, 0.9 + breathe * 0.3, 0);
    rig.leftLeg.position.set(-0.18, 0.86, 0);
    rig.rightLeg.position.set(0.18, 0.86, 0);
    rig.leftLeg.rotation.set(0, 0.04, 0);
    rig.rightLeg.rotation.set(0, -0.04, 0);
    rig.leftArm.rotation.set(breathe * 0.6, 0, -0.08);
    rig.rightArm.rotation.set(-breathe * 0.6, 0, 0.08);
  }

  rig.scarf.rotation.x = 0.08 + Math.sin(t * 3.1) * 0.04;
}

export const CharacterPreview3D: React.FC<CharacterPreview3DProps> = ({
  skinConfig,
  equipment,
  atmosphere,
  snowIntensity,
  suggestedMode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<SkierRig | null>(null);
  const modeRef = useRef<MovementMode>('walk');
  const atmosphereRef = useRef<AtmospherePreset>(atmosphere);
  const snowIntensityRef = useRef<number>(snowIntensity);
  const yawRef = useRef<number>(0.42);
  const pitchRef = useRef<number>(0.14);
  const zoomRef = useRef<number>(3.05);
  const autoSpinRef = useRef<boolean>(true);
  const [previewMode, setPreviewMode] = useState<MovementMode>(suggestedMode ?? 'walk');
  const [webglError, setWebglError] = useState<boolean>(false);

  useEffect(() => {
    if (suggestedMode) {
      setPreviewMode(suggestedMode);
    }
  }, [suggestedMode]);

  useEffect(() => {
    modeRef.current = previewMode;
  }, [previewMode]);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    snowIntensityRef.current = snowIntensity;
  }, [snowIntensity]);

  useEffect(() => {
    if (rigRef.current) {
      applySkierSkin(rigRef.current, skinConfig);
    }
  }, [skinConfig]);

  useEffect(() => {
    if (rigRef.current) {
      applySkierEquipment(rigRef.current, equipment);
    }
  }, [equipment]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w0 = container.clientWidth || 360;
    const h0 = container.clientHeight || 420;
    renderer.setSize(w0, h0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 40);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const textures = createProceduralTextures(
      Math.min(4, renderer.capabilities.getMaxAnisotropy())
    );

    // Three-Point Alpine Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.05);
    keyLight.position.set(3.2, 4.8, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    fillLight.position.set(-3.4, 2.2, 2.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
    rimLight.position.set(-1.5, 3.0, -3.8);
    scene.add(rimLight);

    // Circular Alpine Snow & Slate Display Plinth
    const plinthGroup = new THREE.Group();
    const plinthTopMat = new THREE.MeshStandardMaterial({
      color: 0xeef5fc,
      map: textures.snowAlbedo,
      roughness: 0.88,
      metalness: 0.02,
    });
    const plinthBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1a2638,
      roughness: 0.45,
      metalness: 0.35,
    });
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.5,
    });

    const snowDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.16, 0.07, 48),
      plinthTopMat
    );
    snowDisc.position.y = -0.036;
    snowDisc.receiveShadow = true;

    const baseStep = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.26, 0.14, 48),
      plinthBaseMat
    );
    baseStep.position.y = -0.14;
    baseStep.receiveShadow = true;

    const rimTorus = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.015, 10, 56),
      plinthRingMat
    );
    rimTorus.rotation.x = Math.PI / 2;
    rimTorus.position.y = -0.068;

    plinthGroup.add(snowDisc, baseStep, rimTorus);
    scene.add(plinthGroup);

    // Character Rig
    const rig = createSkierRig(textures, isSoftwareGl);
    applySkierSkin(rig, skinConfig);
    applySkierEquipment(rig, equipment);
    scene.add(rig.root);
    rigRef.current = rig;

    // Subtle Floating Snowflakes inside Preview Studio
    const snowCount = 160;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 4.4;
      snowPositions[i * 3 + 1] = Math.random() * 3.2;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.4;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      map: textures.particleSoft,
      color: 0xffffff,
      size: 0.065,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Pointer Drag Orbit & Wheel Zoom
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      autoSpinRef.current = false;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yawRef.current -= dx * 0.011;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.007, -0.18, 0.52);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + e.deltaY * 0.002, 2.15, 4.4);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(120, Math.round(entry.contentRect.width));
        const h = Math.max(160, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const lookTarget = new THREE.Vector3(0, 0.92, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      if (autoSpinRef.current && !dragging) {
        yawRef.current += dt * 0.42;
      }

      const mode = modeRef.current;
      applyPreviewPose(rig, mode, elapsed);

      // Smoothly adjust camera target height when seated on sled/bike vs standing
      const targetY = mode === 'sled' ? 0.62 : mode === 'fatbike' ? 0.82 : 0.92;
      lookTarget.y = THREE.MathUtils.damp(lookTarget.y, targetY, 8, dt);

      const dist = zoomRef.current;
      const cp = Math.cos(pitchRef.current);
      camera.position.set(
        Math.sin(yawRef.current) * cp * dist,
        lookTarget.y + Math.sin(pitchRef.current) * dist + 0.14,
        Math.cos(yawRef.current) * cp * dist
      );
      camera.lookAt(lookTarget);

      // Sync lighting mood gently with atmosphere preset
      const atm = atmosphereRef.current;
      if (atm === 'dusk') {
        keyLight.color.setHex(0xffd2a6);
        keyLight.intensity = 1.65;
        hemiLight.color.setHex(0x818cf8);
        hemiLight.intensity = 0.72;
        rimLight.color.setHex(0x5eead4);
        rimLight.intensity = 1.65;
      } else if (atm === 'morning') {
        keyLight.color.setHex(0xfef9ee);
        keyLight.intensity = 1.95;
        hemiLight.color.setHex(0xbae6fd);
        hemiLight.intensity = 0.92;
        rimLight.color.setHex(0xe0f2fe);
        rimLight.intensity = 1.4;
      } else {
        keyLight.color.setHex(0xfff4e2);
        keyLight.intensity = 2.08;
        hemiLight.color.setHex(0xdbeafe);
        hemiLight.intensity = 0.85;
        rimLight.color.setHex(0xe0f2fe);
        rimLight.intensity = 1.3;
      }

      // Live snow particles matching user snowIntensity
      const sInt = snowIntensityRef.current;
      snowPoints.visible = sInt > 0.03;
      if (snowPoints.visible) {
        snowMat.opacity = 0.25 + sInt * 0.6;
        const pos = snowGeo.attributes.position as THREE.BufferAttribute;
        const fallSpeed = 0.6 + sInt * 1.4;
        for (let i = 0; i < snowCount; i++) {
          let y = pos.getY(i) - fallSpeed * dt;
          let x = pos.getX(i) + Math.sin(elapsed * 1.5 + i) * 0.15 * dt;
          if (y < 0) {
            y = 3.2;
            x = (Math.random() - 0.5) * 4.4;
          }
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetView = () => {
    yawRef.current = 0.42;
    pitchRef.current = 0.14;
    zoomRef.current = 3.05;
    autoSpinRef.current = true;
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-white/12 bg-gradient-to-b from-[#162742] via-[#101e34] to-[#0a1322] overflow-hidden">
      {/* Top Studio Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <div className="text-xs font-bold text-white tracking-wide">
            Aperçu 3D en direct
          </div>
          <div className="text-[11px] text-slate-300">
            Glisser pour pivoter à 360° · Molette pour zoomer
          </div>
        </div>
        <button
          type="button"
          onClick={handleResetView}
          title="Réinitialiser la caméra"
          className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative flex-1 min-h-[180px] md:min-h-[220px]">
        {webglError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-300 text-xs">
            Aperçu 3D indisponible sur ce contexte graphique. Les modifications restent appliquées en jeu.
          </div>
        ) : (
          <div
            ref={mountRef}
            className="w-full h-full cursor-grab active:cursor-grabbing select-none"
          />
        )}
      </div>

      {/* Equipment Mode Switcher */}
      <div className="p-3 border-t border-white/10 bg-black/25">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Équipement d&apos;aperçu
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {PREVIEW_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPreviewMode(m.id)}
              className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                previewMode === m.id
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-white/6 hover:bg-white/12 text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
