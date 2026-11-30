import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  Box,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ArchitecturePlanResult, PlanRequest } from '../types/architecture';
import {
  generateBlenderPythonScript,
  generateFreeCadScript,
  generateUnrealEngine5Script,
  generateWavefrontObj,
  parseArchitecturalGeometry,
} from '../../shared/opensourceArch';

interface Studio3DEngineProps {
  plan: ArchitecturePlanResult;
  request: PlanRequest;
}

type EngineTab = 'blender' | 'ue5' | 'freecad' | 'obj';
type CameraPreset = 'hero' | 'top' | 'courtyard';
type LightingMood = 'golden' | 'daylight' | 'dusk';

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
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
}

export default function Studio3DEngine({ plan, request }: Studio3DEngineProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const cameraPresetFnRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const lightingMoodFnRef = useRef<((mood: LightingMood) => void) | null>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [lightingMood, setLightingMood] = useState<LightingMood>('golden');
  const [activeEngine, setActiveEngine] = useState<EngineTab>('blender');
  const [copiedScript, setCopiedScript] = useState(false);

  const geo = useMemo(() => parseArchitecturalGeometry(request), [request]);

  const exportsMap = useMemo(() => {
    const blender = generateBlenderPythonScript(request, plan.projectId);
    const ue5 = generateUnrealEngine5Script(request, plan.projectId);
    const freecad = generateFreeCadScript(request, plan.projectId);
    const obj = generateWavefrontObj(request);
    return {
      blender: { filename: 'archplan_blender.py', label: 'Blender 4.x (Cycles)', code: blender },
      ue5: { filename: 'archplan_ue5.py', label: 'Unreal Engine 5 (Lumen)', code: ue5 },
      freecad: { filename: 'archplan_freecad.py', label: 'FreeCAD BIM Macro', code: freecad },
      obj: { filename: 'archplan_model.obj', label: 'Wavefront 3D (.obj)', code: obj },
    };
  }, [request, plan.projectId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 420);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0d10');
    scene.fog = new THREE.FogExp2('#0c0d10', 0.015);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 250);
    camera.position.set(geo.widthM * 1.35, 9.5, geo.depthM * 1.25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 6;
    controls.maxDistance = 60;
    controls.target.set(0, 2.0, 0);

    // Three-point architectural lighting rig
    const hemiLight = new THREE.HemisphereLight('#bfd8ff', '#2b241d', 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffd7a3', 2.4);
    sunLight.position.set(18, 22, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#7fa6d9', 0.65);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // Materials (varied roughness & metalness)
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#181a17',
      roughness: 0.94,
      metalness: 0.02,
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#d2cbc0',
      roughness: 0.68,
      metalness: 0.04,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: geo.concreteHex,
      roughness: 0.78,
      metalness: 0.05,
    });
    const timberMat = new THREE.MeshStandardMaterial({
      color: geo.timberHex,
      roughness: 0.56,
      metalness: 0.05,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: geo.accentHex,
      roughness: 0.34,
      metalness: 0.82,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#bfe3f0',
      roughness: 0.08,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 0.9,
      ior: 1.52,
      clearcoat: 1.0,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: '#194652',
      roughness: 0.06,
      metalness: 0.12,
      clearcoat: 1.0,
    });

    const disposables: Array<{ dispose: () => void }> = [
      groundMat,
      plinthMat,
      concreteMat,
      timberMat,
      darkMetalMat,
      glassMat,
      waterMat,
      envTex,
    ];

    // Landscape Ground Plane
    const groundGeo = new THREE.PlaneGeometry(140, 140);
    disposables.push(groundGeo);
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const gridHelper = new THREE.GridHelper(48, 24, '#2f3239', '#1e2025');
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Composite Architectural Building Group (8+ distinct parts)
    const archGroup = new THREE.Group();
    const bw = geo.widthM * 0.68;
    const bd = geo.depthM * 0.62;
    const fh = geo.floorHeightM;

    const addPart = (
      sx: number,
      sy: number,
      sz: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const boxGeo = new THREE.BoxGeometry(sx, sy, sz);
      disposables.push(boxGeo);
      const mesh = new THREE.Mesh(boxGeo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      archGroup.add(mesh);
      return mesh;
    };

    // 1. Stone Plinth (bottom flush at y=0)
    addPart(geo.widthM * 0.92, 0.44, geo.depthM * 0.92, 0, 0.22, 0, plinthMat);

    // 2. Ground Pavilion
    addPart(bw, fh, bd, -bw * 0.08, 0.44 + fh / 2, 0, concreteMat);

    // 3. Floor-to-ceiling Glazing Curtain Wall
    addPart(0.18, fh - 0.24, bd * 0.85, bw * 0.36, 0.44 + fh / 2, 0, glassMat);

    // 4. Steel Mullion Trim
    addPart(0.24, 0.14, bd * 0.88, bw * 0.36, 0.44 + fh - 0.12, 0, darkMetalMat);

    // 5. Upper Cantilevered Volume (2-story residences)
    if (geo.floors > 1) {
      addPart(
        bw * 0.92,
        fh * 0.92,
        bd * 0.78,
        bw * 0.14,
        0.44 + fh + fh * 0.46,
        -bd * 0.05,
        plinthMat
      );
      addPart(
        0.16,
        fh * 0.72,
        bd * 0.64,
        bw * 0.56,
        0.44 + fh + fh * 0.46,
        -bd * 0.05,
        glassMat
      );
    }

    // 6. Roof Canopy Overhang
    const roofY = 0.44 + (geo.floors > 1 ? fh * 1.92 : fh) + 0.18;
    addPart(
      bw + geo.roofOverhangM * 2,
      0.36,
      bd + geo.roofOverhangM * 2,
      0,
      roofY,
      0,
      darkMetalMat
    );

    // 7. Vertical Timber Brise-Soleil Louvers
    for (let i = 0; i < 6; i++) {
      const zPos = -bd * 0.36 + i * (bd * 0.14);
      addPart(0.1, fh, 0.28, -bw * 0.58, 0.44 + fh / 2, zPos, timberMat);
    }

    // 8. Courtyard Water Basin
    if (geo.hasPool || geo.hasCourtyard) {
      addPart(bw * 0.38, 0.24, bd * 0.65, bw * 0.54, 0.14, bd * 0.08, waterMat);
    }

    // Warm interior point glow
    const interiorGlow = new THREE.PointLight('#ffbf75', 6.5, 16);
    interiorGlow.position.set(0, 0.44 + fh * 0.6, 0);
    archGroup.add(interiorGlow);

    scene.add(archGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        if (transitionActive) {
          camera.position.lerp(_targetPos, 0.14);
          controls.target.lerp(_targetLook, 0.14);
          if (
            camera.position.distanceTo(_targetPos) < 0.05 &&
            controls.target.distanceTo(_targetLook) < 0.05
          ) {
            transitionActive = false;
          } else {
            renderDirty = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    cameraPresetFnRef.current = (preset: CameraPreset) => {
      if (preset === 'hero') {
        _targetPos.set(geo.widthM * 1.35, 9.5, geo.depthM * 1.25);
        _targetLook.set(0, 2.0, 0);
      } else if (preset === 'top') {
        _targetPos.set(0.01, Math.max(geo.widthM, geo.depthM) * 1.75, 0.01);
        _targetLook.set(0, 0, 0);
      } else {
        _targetPos.set(bw * 1.15, 2.2, bd * 0.85);
        _targetLook.set(0, 1.8, 0);
      }
      transitionActive = true;
      requestRender();
    };

    lightingMoodFnRef.current = (mood: LightingMood) => {
      if (mood === 'golden') {
        scene.background = new THREE.Color('#0c0d10');
        (scene.fog as THREE.FogExp2).color.set('#0c0d10');
        sunLight.color.set('#ffd7a3');
        sunLight.intensity = 2.4;
        sunLight.position.set(18, 12, 14);
        hemiLight.intensity = 0.75;
        interiorGlow.intensity = 6.5;
      } else if (mood === 'daylight') {
        scene.background = new THREE.Color('#141923');
        (scene.fog as THREE.FogExp2).color.set('#141923');
        sunLight.color.set('#fff9ef');
        sunLight.intensity = 3.0;
        sunLight.position.set(12, 28, 10);
        hemiLight.intensity = 1.15;
        interiorGlow.intensity = 2.0;
      } else {
        scene.background = new THREE.Color('#060812');
        (scene.fog as THREE.FogExp2).color.set('#060812');
        sunLight.color.set('#7fa5e8');
        sunLight.intensity = 0.8;
        sunLight.position.set(-14, 16, -12);
        hemiLight.intensity = 0.45;
        interiorGlow.intensity = 14.0;
      }
      requestRender();
    };

    const onControlStart = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [geo]);

  const activeExport = exportsMap[activeEngine];

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(activeExport.code);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeExport.code], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, activeExport.filename);
  };

  const handleDownloadBundleZip = async () => {
    const zip = new JSZip();
    zip.file(exportsMap.blender.filename, exportsMap.blender.code);
    zip.file(exportsMap.ue5.filename, exportsMap.ue5.code);
    zip.file(exportsMap.freecad.filename, exportsMap.freecad.code);
    zip.file(exportsMap.obj.filename, exportsMap.obj.code);
    zip.file('InDepth_Architecture_Plan.md', plan.text);
    zip.file(
      'README_LOCAL_STUDIO.txt',
      [
        `ArchPlan Monolith — Free Open-Source 3D Studio Kit (${plan.projectId})`,
        `Style: ${request.style} | Plot: ${request.plotSize} | Orientation: ${request.facing}`,
        '',
        '1. BLENDER 4.x (100% Free — Cycles PBR + 9:16 1080x1920 Animated Reel):',
        '   GUI: Open Blender -> Scripting tab -> Open archplan_blender.py -> Run Script -> Ctrl+F12',
        '   CLI: blender -b -P archplan_blender.py -a',
        '',
        '2. UNREAL ENGINE 5 (100% Free — Lumen GI + CineCameraActor):',
        '   Enable "Python Editor Script Plugin" -> Tools -> Execute Python Script -> archplan_ue5.py',
        '',
        '3. FREECAD BIM (100% Free — Parametric Slabs, Walls, IFC/STEP/DXF):',
        '   Macro -> Macros -> Create -> Paste archplan_freecad.py -> Execute',
        '',
        '4. WAVEFRONT .OBJ (Universal Mesh):',
        '   Import archplan_model.obj into Blender, Godot, FreeCAD, or MeshLab.',
        '',
        'Contact & Studio Updates: https://www.instagram.com/amormagics/',
      ].join('\n')
    );
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `ArchPlan_${plan.projectId}_Blender_UE5_FreeCAD_Kit.zip`);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#050505]">
      <div className="px-6 py-4 border-b border-zinc-800 bg-[#08080a] flex flex-wrap gap-4 justify-between items-center shrink-0">
        <div>
          <h3 className="text-lg font-medium tracking-tight text-white">
            Open-Source 3D Studio (Blender · Unreal Engine 5 · FreeCAD)
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5 font-mono tabular-nums">
            <span>{geo.widthM}m × {geo.depthM}m</span>
            <span aria-hidden="true">·</span>
            <span>{geo.floors} Level(s)</span>
            <span aria-hidden="true">·</span>
            <span>100% Free Local Toolchain</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadBundleZip}
          className="bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-[#D4A853] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Download 3D Engine Kit (.zip)
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Interactive Three.js Architectural Viewport with Collapsible Bottom Dock */}
        <div className="relative w-full h-[380px] sm:h-[420px] border border-zinc-800 bg-[#0c0d10] overflow-hidden">
          {webglUnavailable ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2">
              <Box className="w-8 h-8 text-zinc-600" />
              <p className="text-sm font-medium text-zinc-300">
                3D Parametric Massing Ready for Export
              </p>
              <p className="text-xs text-zinc-500 max-w-md">
                WebGL preview is paused in this browser environment, but your Wavefront .obj, Blender 4.x, Unreal Engine 5, and FreeCAD scripts below are ready to download and run.
              </p>
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full" />
          )}

          {/* Minimal Top-Left Spec Label */}
          <div className="absolute top-3 left-3 px-3 py-1.5 bg-black/75 border border-zinc-800 text-[11px] font-mono text-zinc-300 pointer-events-none">
            {request.style} · {geo.widthM}m × {geo.depthM}m · Drag to Orbit
          </div>

          {/* Collapsible Bottom Control Dock */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[740px] flex flex-col items-center pointer-events-auto">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="px-3 py-1 bg-zinc-950/90 border border-b-0 border-zinc-800 text-[11px] font-medium text-zinc-300 hover:text-white flex items-center gap-1"
            >
              {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              {dockOpen ? 'Hide Controls' : 'Show Controls'}
            </button>

            {dockOpen && (
              <div className="w-full bg-zinc-950/90 border border-zinc-800 px-3 py-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  {(
                    [
                      ['hero', '3/4 Hero'],
                      ['top', 'Plan Top'],
                      ['courtyard', 'Eye Level'],
                    ] as Array<[CameraPreset, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setCameraPreset(id);
                        cameraPresetFnRef.current?.(id);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        cameraPreset === id
                          ? 'bg-white text-black'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  {(
                    [
                      ['golden', 'Golden Hour'],
                      ['daylight', 'Daylight'],
                      ['dusk', 'Twilight'],
                    ] as Array<[LightingMood, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setLightingMood(id);
                        lightingMoodFnRef.current?.(id);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        lightingMood === id
                          ? 'bg-[#D4A853] text-black font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Open-Source Engine Script Exporter */}
        <div className="border border-zinc-800 bg-[#08080a] flex flex-col">
          <div className="px-4 py-2.5 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(Object.keys(exportsMap) as EngineTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveEngine(tab)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeEngine === tab
                      ? 'bg-white text-black font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  {exportsMap[tab].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyScript}
                className="px-3 py-1.5 border border-zinc-800 bg-zinc-950 text-zinc-200 hover:text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copiedScript ? (
                  <Check className="w-3.5 h-3.5 text-[#D4A853]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedScript ? 'Copied' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="px-3 py-1.5 border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Save {activeExport.filename}
              </button>
            </div>
          </div>

          <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto max-h-[300px] leading-relaxed bg-[#050505]">
            {activeExport.code}
          </pre>
        </div>
      </div>
    </div>
  );
}
