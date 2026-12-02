"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { SelectedMap } from "@/lib/compatibility";
import { CATEGORY_ACCENT, CATEGORY_META, CATEGORY_ORDER } from "@/lib/catalog-meta";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  AlertIcon,
  CheckCircleIcon,
  CloseIcon,
  CubeIcon,
  DownloadIcon,
  InfoIcon,
  LoaderIcon,
  RefreshIcon,
} from "@/components/icons";

export function Build3D({
  open,
  onClose,
  selected,
  buildName,
  totalPrice,
  totalPower,
  compatible,
}: {
  open: boolean;
  onClose: () => void;
  selected: SelectedMap;
  buildName: string;
  totalPrice: number;
  totalPower: number;
  compatible: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resetViewRef = useRef<() => void>(() => {});
  const autoRotateRef = useRef(true);
  const explodedRef = useRef(false);
  const labelsRef = useRef(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [labels, setLabels] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    labelsRef.current = labels;
  }, [labels]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    setReady(false);
    setError(null);

    let renderer: any;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch {
      setError("This browser does not support WebGL, so the 3D preview cannot be shown.");
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b1117, 30, 58);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const clock = new THREE.Clock();
    const root = new THREE.Group();
    scene.add(root);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x0b1117, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = makeEnvTexture();
    let envTarget: any = null;
    if (envTexture) {
      envTarget = pmrem.fromEquirectangular(envTexture);
      scene.environment = envTarget.texture;
      if ("environmentIntensity" in scene) scene.environmentIntensity = 0.72;
      envTexture.dispose();
    }
    pmrem.dispose();

    const metal = new THREE.MeshStandardMaterial({
      color: 0x4b5d70,
      metalness: 0.72,
      roughness: 0.28,
    });
    const metal2 = new THREE.MeshStandardMaterial({
      color: 0x394a5b,
      metalness: 0.66,
      roughness: 0.38,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x1d2733,
      metalness: 0.4,
      roughness: 0.48,
    });
    const graphite = new THREE.MeshStandardMaterial({
      color: 0x2b3745,
      metalness: 0.55,
      roughness: 0.4,
    });
    const silver = new THREE.MeshStandardMaterial({
      color: 0xf2f6fb,
      metalness: 0.92,
      roughness: 0.14,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: 0xe0ac4b,
      metalness: 0.9,
      roughness: 0.26,
    });
    const copper = new THREE.MeshStandardMaterial({
      color: 0xd08a4a,
      metalness: 0.85,
      roughness: 0.3,
    });
    const pcb = new THREE.MeshStandardMaterial({
      color: 0x1f6b4a,
      metalness: 0.18,
      roughness: 0.5,
    });
    const pcbDark = new THREE.MeshStandardMaterial({
      color: 0x174d36,
      metalness: 0.16,
      roughness: 0.54,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xbcd9f5,
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
    });
    const frontMesh = new THREE.MeshStandardMaterial({
      color: 0x33465a,
      metalness: 0.55,
      roughness: 0.55,
      transparent: true,
      opacity: 0.32,
    });

    const glowMaterials: { material: any; base: number; phase: number }[] = [];
    const rotors: { group: any; speed: number }[] = [];

    function glowMaterial(hex: string, intensity = 1.4) {
      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color(hex),
        emissiveIntensity: intensity,
        metalness: 0.2,
        roughness: 0.3,
      });
      glowMaterials.push({
        material,
        base: intensity,
        phase: Math.random() * Math.PI * 2,
      });
      return material;
    }

    function box(
      w: number,
      h: number,
      d: number,
      material: any,
      x = 0,
      y = 0,
      z = 0,
      radius = 0
    ) {
      const maxRadius = Math.max(0, Math.min(w, h, d) / 2 - 0.001);
      const geometry =
        radius > 0
          ? new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, maxRadius))
          : new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    }

    function outline(mesh: any, color = 0xffffff, opacity = 0.12) {
      const lines = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity })
      );
      mesh.add(lines);
      return mesh;
    }

    function makeFan(radius: number, accent: string, blades = 7) {
      const fan = new THREE.Group();
      const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0xb9c7d5,
        metalness: 0.3,
        roughness: 0.46,
      });
      const housing = new THREE.Mesh(
        new THREE.TorusGeometry(radius, radius * 0.075, 10, 48),
        frameMaterial
      );
      housing.castShadow = true;
      fan.add(housing);

      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const mount = new THREE.Mesh(
            new THREE.BoxGeometry(radius * 0.34, radius * 0.1, radius * 0.16),
            frameMaterial
          );
          mount.position.set(sx * radius * 0.76, sy * radius * 0.76, 0);
          mount.rotation.z = (sx * sy * Math.PI) / 4;
          mount.castShadow = true;
          fan.add(mount);
        }
      }

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.93, radius * 0.028, 8, 64),
        glowMaterial(accent, 1.7)
      );
      ring.position.z = 0.02;
      fan.add(ring);

      const rotor = new THREE.Group();
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, 0.06, 20),
        metal
      );
      hub.rotation.x = Math.PI / 2;
      rotor.add(hub);

      const bladeMaterial = new THREE.MeshStandardMaterial({
        color: 0x46525f,
        metalness: 0.5,
        roughness: 0.42,
      });
      for (let i = 0; i < blades; i += 1) {
        const angle = (i / blades) * Math.PI * 2;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(radius * 0.72, 0.014, radius * 0.2),
          bladeMaterial
        );
        blade.position.set(
          Math.cos(angle) * radius * 0.45,
          Math.sin(angle) * radius * 0.45,
          0.014
        );
        blade.rotation.z = angle;
        blade.rotation.x = 0.5;
        blade.castShadow = true;
        rotor.add(blade);
      }
      fan.add(rotor);
      rotors.push({ group: rotor, speed: 2.2 + Math.random() * 0.6 });
      return fan;
    }

    function makeTextTexture(text: string, color: string, fontSize = 52) {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 512;
      textureCanvas.height = 128;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;
      context.clearRect(0, 0, 512, 128);
      context.fillStyle = color;
      let size = fontSize;
      context.font = `700 ${size}px Inter, system-ui, sans-serif`;
      while (context.measureText(text).width > 470 && size > 18) {
        size -= 2;
        context.font = `700 ${size}px Inter, system-ui, sans-serif`;
      }
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(text, 256, 68);
      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      return texture;
    }

    function makeBackdropTexture() {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 1024;
      textureCanvas.height = 1024;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;

      const gradient = context.createLinearGradient(0, 0, 0, 1024);
      gradient.addColorStop(0, "#070b10");
      gradient.addColorStop(0.35, "#111b26");
      gradient.addColorStop(0.62, "#1a2836");
      gradient.addColorStop(1, "#080d13");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 1024, 1024);

      const halo = context.createRadialGradient(512, 430, 40, 512, 430, 520);
      halo.addColorStop(0, "rgba(146, 178, 208, 0.42)");
      halo.addColorStop(0.35, "rgba(94, 127, 158, 0.2)");
      halo.addColorStop(1, "rgba(7, 11, 16, 0)");
      context.fillStyle = halo;
      context.fillRect(0, 0, 1024, 1024);

      const limeGlow = context.createRadialGradient(190, 640, 0, 190, 640, 260);
      limeGlow.addColorStop(0, "rgba(201, 247, 91, 0.1)");
      limeGlow.addColorStop(1, "rgba(201, 247, 91, 0)");
      context.fillStyle = limeGlow;
      context.fillRect(0, 0, 1024, 1024);

      const cyanGlow = context.createRadialGradient(840, 600, 0, 840, 600, 280);
      cyanGlow.addColorStop(0, "rgba(100, 216, 255, 0.09)");
      cyanGlow.addColorStop(1, "rgba(100, 216, 255, 0)");
      context.fillStyle = cyanGlow;
      context.fillRect(0, 0, 1024, 1024);

      const vignette = context.createRadialGradient(512, 470, 260, 512, 470, 760);
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(0.72, "rgba(0, 0, 0, 0.28)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0.72)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, 1024, 1024);

      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    function makeEnvTexture() {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 1024;
      textureCanvas.height = 512;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;

      const gradient = context.createLinearGradient(0, 0, 0, 512);
      gradient.addColorStop(0, "#f8fbff");
      gradient.addColorStop(0.26, "#dfe9f4");
      gradient.addColorStop(0.52, "#7e93a9");
      gradient.addColorStop(0.74, "#2a3948");
      gradient.addColorStop(1, "#0a0f15");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 1024, 512);

      const softboxes: Array<[number, number, number, number, string]> = [
        [120, 70, 250, 120, "rgba(255,255,255,0.98)"],
        [470, 52, 190, 96, "rgba(255,255,255,0.9)"],
        [820, 76, 240, 130, "rgba(255,255,255,0.95)"],
      ];
      for (const [x, y, w, h, color] of softboxes) {
        const glow = context.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
        glow.addColorStop(0, color);
        glow.addColorStop(0.55, color.replace(/[\d.]+\)$/, "0.35)"));
        glow.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = glow;
        context.fillRect(0, 0, 1024, 512);
      }

      const accents: Array<[number, number, number, string]> = [
        [120, 360, 240, "rgba(201,247,91,0.22)"],
        [900, 340, 260, "rgba(100,216,255,0.2)"],
      ];
      for (const [x, y, radius, color] of accents) {
        const glow = context.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, color);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = glow;
        context.fillRect(0, 0, 1024, 512);
      }

      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    function makeReflectionTexture() {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 256;
      textureCanvas.height = 512;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;
      context.clearRect(0, 0, 256, 512);
      const gradient = context.createLinearGradient(0, 0, 256, 512);
      gradient.addColorStop(0, "rgba(255,255,255,0.34)");
      gradient.addColorStop(0.22, "rgba(255,255,255,0.05)");
      gradient.addColorStop(0.46, "rgba(255,255,255,0)");
      gradient.addColorStop(0.62, "rgba(255,255,255,0.14)");
      gradient.addColorStop(0.8, "rgba(255,255,255,0)");
      gradient.addColorStop(1, "rgba(255,255,255,0.2)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 512);
      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    function makeContactShadowTexture() {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 256;
      textureCanvas.height = 256;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;
      context.clearRect(0, 0, 256, 256);
      const gradient = context.createRadialGradient(128, 128, 18, 128, 128, 126);
      gradient.addColorStop(0, "rgba(15, 23, 42, 0.42)");
      gradient.addColorStop(0.55, "rgba(15, 23, 42, 0.2)");
      gradient.addColorStop(1, "rgba(15, 23, 42, 0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    function makeLabelSprite(text: string, accent: string) {
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 640;
      labelCanvas.height = 160;
      const context = labelCanvas.getContext("2d");
      if (!context) return null;

      context.clearRect(0, 0, 640, 160);
      const radius = 34;
      context.beginPath();
      context.moveTo(radius, 10);
      context.lineTo(640 - radius, 10);
      context.quadraticCurveTo(630, 10, 630, 20 + radius);
      context.lineTo(630, 140 - radius);
      context.quadraticCurveTo(630, 150, 640 - radius, 150);
      context.lineTo(radius, 150);
      context.quadraticCurveTo(10, 150, 10, 140 - radius);
      context.lineTo(10, 20 + radius);
      context.quadraticCurveTo(10, 10, radius, 10);
      context.closePath();
      context.fillStyle = "rgba(6, 11, 17, 0.88)";
      context.fill();
      context.lineWidth = 5;
      context.strokeStyle = accent;
      context.stroke();

      context.fillStyle = accent;
      context.beginPath();
      context.arc(54, 80, 11, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#f2f6fb";
      context.font = "700 46px Inter, system-ui, sans-serif";
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText(text, 88, 82);

      const texture = new THREE.CanvasTexture(labelCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        })
      );
      sprite.scale.set(1.15, 0.2875, 1);
      sprite.renderOrder = 20;
      return sprite;
    }

    function makeGlowTexture() {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 256;
      textureCanvas.height = 256;
      const context = textureCanvas.getContext("2d");
      if (!context) return null;
      const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, "rgba(201,247,91,0.38)");
      gradient.addColorStop(0.38, "rgba(100,216,255,0.12)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    // ---------------------------------------------------------------------
    // Studio stage
    // ---------------------------------------------------------------------
    const backdrop = makeBackdropTexture();
    if (backdrop) scene.background = backdrop;

    const platformBase = new THREE.Mesh(
      new THREE.CylinderGeometry(5.15, 5.35, 0.16, 96),
      new THREE.MeshStandardMaterial({ color: 0x070b10, metalness: 0.32, roughness: 0.64 })
    );
    platformBase.position.y = -0.24;
    platformBase.receiveShadow = true;
    scene.add(platformBase);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.6, 0.14, 96),
      new THREE.MeshStandardMaterial({ color: 0x0a1119, metalness: 0.35, roughness: 0.6 })
    );
    platform.position.y = -0.14;
    platform.receiveShadow = true;
    scene.add(platform);

    const platformTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.55, 4.55, 0.02, 96),
      new THREE.MeshStandardMaterial({ color: 0x111a24, metalness: 0.38, roughness: 0.56 })
    );
    platformTop.position.y = -0.065;
    platformTop.receiveShadow = true;
    scene.add(platformTop);

    const platformRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.02, 8, 160),
      glowMaterial("#c9f75b", 1.2)
    );
    platformRing.rotation.x = Math.PI / 2;
    platformRing.position.y = -0.052;
    scene.add(platformRing);

    const platformRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(3.86, 0.008, 6, 140),
      glowMaterial("#64d8ff", 0.7)
    );
    platformRingInner.rotation.x = Math.PI / 2;
    platformRingInner.position.y = -0.05;
    scene.add(platformRingInner);

    const polarGrid = new THREE.PolarGridHelper(4.25, 16, 9, 80, 0x33465a, 0x4c637a);
    polarGrid.position.y = -0.045;
    const gridMaterial: any = polarGrid.material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.38;
    scene.add(polarGrid);

    const glowTexture = makeGlowTexture();
    if (glowTexture) {
      const glowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 12),
        new THREE.MeshBasicMaterial({
          map: glowTexture,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.5,
        })
      );
      glowPlane.rotation.x = -Math.PI / 2;
      glowPlane.position.y = -0.034;
      scene.add(glowPlane);
    }

    const contactShadowTexture = makeContactShadowTexture();
    if (contactShadowTexture) {
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(5.4, 5.4),
        new THREE.MeshBasicMaterial({
          map: contactShadowTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0.95,
        })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(0.1, -0.036, 0.1);
      scene.add(contactShadow);
    }

    scene.add(new THREE.HemisphereLight(0xdfeaff, 0x101821, 0.38));
    scene.add(new THREE.AmbientLight(0xffffff, 0.08));

    const keyLight = new THREE.DirectionalLight(0xffffff, 4.2);
    keyLight.position.set(7, 10, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbfd9ff, 1.35);
    fillLight.position.set(-8, 5, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.4);
    rimLight.position.set(-2, 6, -9);
    scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight(0xd9e8ff, 0.85);
    frontFill.position.set(0, 3, 9);
    scene.add(frontFill);

    const topLight = new THREE.PointLight(0xffffff, 16, 14, 2);
    topLight.position.set(0, 6.4, 0.5);
    scene.add(topLight);

    const interiorLight = new THREE.PointLight(0xffe9c9, 11, 9, 2);
    interiorLight.position.set(0.8, 3.6, 1.1);
    scene.add(interiorLight);

    const limeLight = new THREE.PointLight(0xc9f75b, 14, 14, 2);
    limeLight.position.set(-5, 3.2, 4.2);
    scene.add(limeLight);
    const cyanLight = new THREE.PointLight(0x64d8ff, 12, 14, 2);
    cyanLight.position.set(5.2, 2.6, 3.2);
    scene.add(cyanLight);
    const violetLight = new THREE.PointLight(0xb79cff, 9, 14, 2);
    violetLight.position.set(0, 5.2, -4.8);
    scene.add(violetLight);

    // ---------------------------------------------------------------------
    // Case frame
    // ---------------------------------------------------------------------
    const W = 2.4;
    const H = 4.7;
    const D = 4.8;
    const boardZ = -D / 2 + 0.14;
    const caseGroup = new THREE.Group();
    root.add(caseGroup);

    // Feet
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const foot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.19, 0.16, 20),
          dark
        );
        foot.position.set(sx * (W / 2 - 0.3), -0.08, sz * (D / 2 - 0.35));
        foot.castShadow = true;
        caseGroup.add(foot);
      }
    }

    const beam = 0.07;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        caseGroup.add(
          box(
            beam,
            H,
            beam,
            metal,
            sx * (W / 2 - beam / 2),
            H / 2 + 0.1,
            sz * (D / 2 - beam / 2),
            0.018
          )
        );
      }
    }
    for (const y of [0.12, H + 0.1]) {
      for (const sz of [-1, 1]) {
        caseGroup.add(box(W, beam, beam, metal, 0, y, sz * (D / 2 - beam / 2), 0.018));
      }
      for (const sx of [-1, 1]) {
        caseGroup.add(box(beam, beam, D, metal, sx * (W / 2 - beam / 2), y, 0, 0.018));
      }
    }

    // Bottom tray + rear panel
    caseGroup.add(box(W, 0.05, D, metal2, 0, 0.1, 0, 0.02));
    caseGroup.add(box(W, H, 0.04, graphite, 0, H / 2 + 0.1, -D / 2 + 0.02));

    // Motherboard tray + CPU cutout + cable grommets
    caseGroup.add(box(W - 0.18, H - 0.32, 0.03, graphite, 0, H / 2 + 0.12, -D / 2 + 0.08));
    caseGroup.add(box(0.82, 0.82, 0.02, dark, -0.32, 3.02, -D / 2 + 0.095));
    for (const y of [1.45, 2.25, 3.05]) {
      const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), dark);
      grommet.position.set(0.92, y, -D / 2 + 0.1);
      caseGroup.add(grommet);
    }

    // Top panel with two fan openings and grille bars
    caseGroup.add(box(W, 0.05, 0.22, metal2, 0, H + 0.1, D / 2 - 0.11, 0.015));
    caseGroup.add(box(W, 0.05, 0.22, metal2, 0, H + 0.1, -D / 2 + 0.11, 0.015));
    caseGroup.add(box(0.22, 0.05, D - 0.44, metal2, W / 2 - 0.11, H + 0.1, 0, 0.015));
    caseGroup.add(box(0.22, 0.05, D - 0.44, metal2, -W / 2 + 0.11, H + 0.1, 0, 0.015));
    caseGroup.add(box(W - 0.44, 0.05, 0.08, metal2, 0, H + 0.1, 0));
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i += 1) {
        caseGroup.add(
          box(W * 0.44, 0.012, 0.02, metal2, 0, H + 0.135, side * (0.24 + i * 0.3))
        );
      }
    }

    // Front mesh + slats + badge + RGB edge
    caseGroup.add(
      box(W, H, 0.03, frontMesh, 0, H / 2 + 0.1, D / 2 - 0.02)
    );
    for (let i = 0; i < 14; i += 1) {
      caseGroup.add(box(W * 0.86, 0.012, 0.02, metal2, 0, 0.35 + i * 0.32, D / 2 + 0.005));
    }
    caseGroup.add(
      box(0.018, H * 0.82, 0.022, glowMaterial(CATEGORY_ACCENT.CPU, 1.2), -W / 2 + 0.09, H / 2 + 0.1, D / 2 + 0.012)
    );

    const badgeTexture = makeTextTexture("RAKITIN", "#c9f75b", 58);
    if (badgeTexture) {
      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 0.215),
        new THREE.MeshBasicMaterial({ map: badgeTexture, transparent: true, opacity: 0.9 })
      );
      badge.position.set(0, 0.36, D / 2 + 0.022);
      caseGroup.add(badge);
    }

    // Front I/O
    caseGroup.add(box(0.34, 0.05, 0.08, metal, 0.78, H + 0.17, D / 2 - 0.22));
    caseGroup.add(box(0.05, 0.02, 0.05, glowMaterial("#c9f75b", 1.2), 0.66, H + 0.18, D / 2 - 0.2));
    caseGroup.add(box(0.07, 0.018, 0.035, new THREE.MeshStandardMaterial({ color: 0x2f6fb0, metalness: 0.3, roughness: 0.4 }), 0.84, H + 0.18, D / 2 - 0.2));
    caseGroup.add(box(0.035, 0.018, 0.035, dark, 0.92, H + 0.18, D / 2 - 0.2));

    // PSU shroud (front half, so the PSU stays visible)
    caseGroup.add(box(W - 0.16, 0.06, 1.5, graphite, 0, 1.16, 0.95, 0.02));
    caseGroup.add(box(W - 0.16, 0.015, 0.02, glowMaterial(CATEGORY_ACCENT.PSU, 1.3), 0, 1.19, 1.69));
    caseGroup.add(box(0.03, 0.34, 0.06, graphite, W / 2 - 0.12, 1.33, 0.95));

    // Interior RGB strips
    caseGroup.add(
      box(W * 0.78, 0.018, 0.02, glowMaterial(CATEGORY_ACCENT.MOTHERBOARD, 1.15), 0, H - 0.08, -D / 2 + 0.09)
    );
    caseGroup.add(
      box(0.02, 0.018, D * 0.7, glowMaterial(CATEGORY_ACCENT.RAM, 1.1), -W / 2 + 0.09, 1.24, 0.1)
    );

    // Rear I/O shield + ports + PCIe slot covers + fan grille
    caseGroup.add(box(0.56, 0.5, 0.05, silver, -0.7, 3.55, -D / 2 + 0.04));
    for (let i = 0; i < 4; i += 1) {
      caseGroup.add(
        box(0.06, 0.035, 0.02, new THREE.MeshStandardMaterial({ color: 0x2f6fb0, metalness: 0.4, roughness: 0.4 }), -0.86 + i * 0.1, 3.68, -D / 2 + 0.01)
      );
    }
    caseGroup.add(box(0.12, 0.06, 0.02, dark, -0.7, 3.48, -D / 2 + 0.01));
    for (const [y, color] of [
      [3.4, 0x4caf50],
      [3.32, 0xe57373],
      [3.24, 0x64b5f6],
    ] as const) {
      const jack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12),
        new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.4 })
      );
      jack.rotation.x = Math.PI / 2;
      jack.position.set(-0.55, y, -D / 2 + 0.005);
      caseGroup.add(jack);
    }
    for (let i = 0; i < 6; i += 1) {
      caseGroup.add(box(0.72, 0.045, 0.018, metal2, 0.55, 0.58 + i * 0.12, -D / 2 + 0.03));
    }
    for (const radius of [0.34, 0.24, 0.14]) {
      const grille = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.008, 6, 40), metal2);
      grille.position.set(0, 3.55, -D / 2 + 0.005);
      caseGroup.add(grille);
    }

    // ---------------------------------------------------------------------
    // Glass side panel + reflection + etched logo
    // ---------------------------------------------------------------------
    const glassGroup = new THREE.Group();
    caseGroup.add(glassGroup);
    let reflectionMesh: any = null;
    const glassPanel = box(0.025, H - 0.18, D - 0.18, glass, W / 2 + 0.015, H / 2 + 0.1, 0);
    glassPanel.castShadow = false;
    glassPanel.receiveShadow = false;
    outline(glassPanel, 0x64d8ff, 0.55);
    glassGroup.add(glassPanel);

    const reflectionTexture = makeReflectionTexture();
    if (reflectionTexture) {
      const reflection = new THREE.Mesh(
        new THREE.PlaneGeometry(D - 0.24, H - 0.24),
        new THREE.MeshBasicMaterial({
          map: reflectionTexture,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        })
      );
      reflection.position.set(W / 2 + 0.032, H / 2 + 0.1, 0);
      reflection.rotation.y = Math.PI / 2;
      glassGroup.add(reflection);
      reflectionMesh = reflection;
    }

    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12), silver);
        screw.rotation.z = Math.PI / 2;
        screw.position.set(W / 2 + 0.04, H / 2 + 0.1 + sy * (H / 2 - 0.2), sz * (D / 2 - 0.2));
        glassGroup.add(screw);
      }
    }

    const logoTexture = makeTextTexture("RAKITIN", "#c9f75b");
    if (logoTexture) {
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.275),
        new THREE.MeshBasicMaterial({
          map: logoTexture,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      logo.position.set(W / 2 + 0.034, 0.72, 1.55);
      logo.rotation.y = Math.PI / 2;
      glassGroup.add(logo);
    }

    // ---------------------------------------------------------------------
    // Motherboard
    // ---------------------------------------------------------------------
    const motherboardGroup = new THREE.Group();
    caseGroup.add(motherboardGroup);
    const board = box(1.98, 2.08, 0.06, pcb, 0, 2.78, boardZ);
    outline(board, 0x64d8ff, 0.2);
    motherboardGroup.add(board);

    // Gold traces
    for (let i = 0; i < 7; i += 1) {
      motherboardGroup.add(box(1.62, 0.008, 0.012, gold, 0, 1.85 + i * 0.045, boardZ + 0.035));
    }
    for (let i = 0; i < 4; i += 1) {
      motherboardGroup.add(box(0.012, 0.92, 0.012, gold, -0.82 + i * 0.18, 2.9, boardZ + 0.035));
    }

    // CPU socket + CPU IHS
    const socketFrame = box(0.62, 0.62, 0.04, silver, -0.32, 3.02, boardZ + 0.06);
    outline(socketFrame, 0xffffff, 0.2);
    motherboardGroup.add(socketFrame);
    motherboardGroup.add(box(0.4, 0.4, 0.035, silver, -0.32, 3.02, boardZ + 0.1));
    motherboardGroup.add(
      box(
        0.36,
        0.36,
        0.012,
        new THREE.MeshStandardMaterial({ color: 0x9aa7b5, metalness: 0.98, roughness: 0.12 }),
        -0.32,
        3.02,
        boardZ + 0.12
      )
    );
    const cpuTriangle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.02, 3), gold);
    cpuTriangle.position.set(-0.46, 3.16, boardZ + 0.13);
    cpuTriangle.rotation.x = Math.PI / 2;
    motherboardGroup.add(cpuTriangle);
    const cpuTexture = makeTextTexture("CPU", "#1b232d", 44);
    if (cpuTexture) {
      const cpuLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.06),
        new THREE.MeshBasicMaterial({ map: cpuTexture, transparent: true, opacity: 0.85 })
      );
      cpuLabel.position.set(-0.32, 3.02, boardZ + 0.139);
      motherboardGroup.add(cpuLabel);
    }

    // VRM heatsinks + heat pipe
    motherboardGroup.add(box(0.16, 0.72, 0.14, metal, -1.02, 3.05, boardZ + 0.09));
    motherboardGroup.add(box(0.72, 0.16, 0.14, metal, -0.32, 3.58, boardZ + 0.09));
    for (let i = 0; i < 5; i += 1) {
      motherboardGroup.add(box(0.18, 0.02, 0.15, metal2, -1.02, 2.76 + i * 0.14, boardZ + 0.095));
    }
    for (let i = 0; i < 5; i += 1) {
      motherboardGroup.add(box(0.02, 0.18, 0.15, metal2, -0.62 + i * 0.14, 3.58, boardZ + 0.095));
    }
    const vrmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.02, 2.75, boardZ + 0.17),
      new THREE.Vector3(-1.02, 3.35, boardZ + 0.17),
      new THREE.Vector3(-0.7, 3.58, boardZ + 0.17),
      new THREE.Vector3(-0.32, 3.58, boardZ + 0.17),
    ]);
    const vrmPipe = new THREE.Mesh(new THREE.TubeGeometry(vrmCurve, 24, 0.022, 8, false), copper);
    vrmPipe.castShadow = true;
    motherboardGroup.add(vrmPipe);

    // Chipset + M.2 heatsink + labels
    const chipset = box(0.42, 0.42, 0.1, metal, 0.34, 2.05, boardZ + 0.09);
    outline(chipset, 0x64d8ff, 0.28);
    motherboardGroup.add(chipset);
    const chipsetTexture = makeTextTexture("R", "#64d8ff", 76);
    if (chipsetTexture) {
      const chipsetLogo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2, 0.05),
        new THREE.MeshBasicMaterial({ map: chipsetTexture, transparent: true, opacity: 0.9 })
      );
      chipsetLogo.position.set(0.34, 2.05, boardZ + 0.145);
      motherboardGroup.add(chipsetLogo);
    }
    motherboardGroup.add(box(0.76, 0.12, 0.24, silver, 0.25, 2.48, boardZ + 0.08));
    for (let i = 0; i < 5; i += 1) {
      motherboardGroup.add(box(0.7, 0.012, 0.012, metal2, 0.25, 2.45, boardZ + 0.09 + i * 0.035));
    }
    motherboardGroup.add(
      box(0.7, 0.02, 0.012, glowMaterial(CATEGORY_ACCENT.STORAGE, 1.1), 0.25, 2.55, boardZ + 0.21)
    );
    const nvmeTexture = makeTextTexture("NVMe", "#f2f6fb", 40);
    if (nvmeTexture) {
      const nvmeLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.075),
        new THREE.MeshBasicMaterial({ map: nvmeTexture, transparent: true, opacity: 0.9 })
      );
      nvmeLabel.position.set(0.25, 2.545, boardZ + 0.08);
      nvmeLabel.rotation.x = -Math.PI / 2;
      motherboardGroup.add(nvmeLabel);
    }

    // RAM slots with latches + DDR5 label
    for (let i = 0; i < 4; i += 1) {
      const x = 0.62 + i * 0.115;
      motherboardGroup.add(box(0.05, 0.92, 0.03, dark, x, 2.8, boardZ + 0.045));
      motherboardGroup.add(box(0.055, 0.04, 0.035, glowMaterial("#b79cff", 0.85), x, 3.27, boardZ + 0.045));
      motherboardGroup.add(box(0.055, 0.04, 0.035, glowMaterial("#b79cff", 0.85), x, 2.33, boardZ + 0.045));
    }
    const ddrTexture = makeTextTexture("DDR5", "#dfe8f2", 40);
    if (ddrTexture) {
      const ddrLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.07),
        new THREE.MeshBasicMaterial({ map: ddrTexture, transparent: true, opacity: 0.75 })
      );
      ddrLabel.position.set(0.76, 3.4, boardZ + 0.04);
      motherboardGroup.add(ddrLabel);
    }

    // 24-pin, EPS, PCIe, rear I/O
    motherboardGroup.add(box(0.2, 0.4, 0.12, dark, 0.92, 2.65, boardZ + 0.08));
    for (let i = 0; i < 5; i += 1) {
      motherboardGroup.add(box(0.16, 0.012, 0.012, gold, 0.92, 2.49 + i * 0.07, boardZ + 0.145));
    }
    motherboardGroup.add(box(0.22, 0.12, 0.1, dark, -0.65, 3.72, boardZ + 0.07));
    for (let i = 0; i < 4; i += 1) {
      motherboardGroup.add(box(0.16, 0.012, 0.012, gold, -0.65, 3.68 + i * 0.025, boardZ + 0.125));
    }

    const pcieSlot = box(1.05, 0.06, 0.05, dark, -0.12, 1.88, boardZ + 0.05);
    motherboardGroup.add(pcieSlot);
    motherboardGroup.add(box(0.95, 0.015, 0.012, gold, -0.12, 1.9, boardZ + 0.08));
    motherboardGroup.add(box(0.42, 0.05, 0.05, dark, -0.44, 1.65, boardZ + 0.05));
    motherboardGroup.add(box(0.34, 0.012, 0.012, gold, -0.44, 1.67, boardZ + 0.08));

    motherboardGroup.add(box(0.55, 0.5, 0.14, metal, -0.7, 3.55, boardZ + 0.09));
    motherboardGroup.add(box(0.52, 0.46, 0.02, silver, -0.7, 3.55, boardZ + 0.17));
    for (let i = 0; i < 4; i += 1) {
      motherboardGroup.add(
        box(
          0.06,
          0.035,
          0.02,
          new THREE.MeshStandardMaterial({ color: 0x2f6fb0, metalness: 0.4, roughness: 0.4 }),
          -0.86 + i * 0.1,
          3.68,
          boardZ + 0.19
        )
      );
    }
    motherboardGroup.add(box(0.12, 0.06, 0.02, dark, -0.7, 3.48, boardZ + 0.19));
    for (const [y, color] of [
      [3.4, 0x4caf50],
      [3.32, 0xe57373],
      [3.24, 0x64b5f6],
    ] as const) {
      const jack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12),
        new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.4 })
      );
      jack.rotation.x = Math.PI / 2;
      jack.position.set(-0.55, y, boardZ + 0.2);
      motherboardGroup.add(jack);
    }

    // CMOS battery, SATA ports, fan headers, standoffs
    const battery = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20), silver);
    battery.rotation.x = Math.PI / 2;
    battery.position.set(0.55, 2.2, boardZ + 0.09);
    motherboardGroup.add(battery);
    for (let i = 0; i < 4; i += 1) {
      motherboardGroup.add(box(0.12, 0.08, 0.1, dark, 0.68 + i * 0.12, 1.85, boardZ + 0.08));
      motherboardGroup.add(box(0.08, 0.012, 0.012, gold, 0.68 + i * 0.12, 1.85, boardZ + 0.14));
    }
    for (const [x, y] of [
      [0.8, 1.98],
      [-0.8, 2.22],
      [0.42, 3.42],
    ] as const) {
      motherboardGroup.add(box(0.12, 0.05, 0.05, dark, x, y, boardZ + 0.08));
      motherboardGroup.add(box(0.08, 0.012, 0.012, gold, x, y, boardZ + 0.11));
    }
    for (const sx of [-1, 1]) {
      for (const y of [1.86, 2.8, 3.7]) {
        const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12), silver);
        standoff.rotation.x = Math.PI / 2;
        standoff.position.set(sx * 0.86, y, boardZ - 0.04);
        motherboardGroup.add(standoff);
      }
    }

    for (let i = 0; i < 7; i += 1) {
      const capacitor = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 10), silver);
      capacitor.position.set(-0.75 + i * 0.1, 2.2, boardZ + 0.08);
      capacitor.rotation.x = Math.PI / 2;
      motherboardGroup.add(capacitor);
    }

    // ---------------------------------------------------------------------
    // RAM
    // ---------------------------------------------------------------------
    const ramGroup = new THREE.Group();
    caseGroup.add(ramGroup);
    const ramAccent =
      selected.RAM?.ramType === "DDR4" ? "#ffb84d" : CATEGORY_ACCENT.RAM;
    for (let i = 0; i < 4; i += 1) {
      const x = 0.62 + i * 0.115;
      ramGroup.add(box(0.06, 0.9, 0.34, pcbDark, x, 2.8, boardZ + 0.2));
      ramGroup.add(box(0.078, 0.94, 0.36, metal2, x, 2.8, boardZ + 0.2));
      ramGroup.add(box(0.062, 0.86, 0.012, glowMaterial(ramAccent, 1.5), x, 2.8, boardZ + 0.39));
      ramGroup.add(box(0.082, 0.03, 0.36, graphite, x, 3.29, boardZ + 0.2));
      ramGroup.add(box(0.082, 0.02, 0.36, graphite, x, 3.25, boardZ + 0.2));
      ramGroup.add(box(0.03, 0.03, 0.03, glowMaterial(ramAccent, 1.1), x, 3.31, boardZ + 0.39));
    }
    const ramLabelTexture = makeTextTexture(
      `${selected.RAM?.ramType ?? "DDR5"} ${selected.RAM?.capacity ?? ""}`.trim(),
      "#eef4fa",
      40
    );
    if (ramLabelTexture) {
      const ramLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.085),
        new THREE.MeshBasicMaterial({ map: ramLabelTexture, transparent: true, opacity: 0.9 })
      );
      ramLabel.position.set(0.99, 2.8, boardZ + 0.2);
      ramLabel.rotation.y = Math.PI / 2;
      ramGroup.add(ramLabel);
    }

    // ---------------------------------------------------------------------
    // CPU cooler (air tower or AIO)
    // ---------------------------------------------------------------------
    const coolerGroup = new THREE.Group();
    caseGroup.add(coolerGroup);
    const coolerName = (selected.COOLER?.name ?? "").toLowerCase();
    const isAio = /liquid|aio|water|360|240|280/.test(coolerName);
    const coolerAccent = CATEGORY_ACCENT.COOLER;

    if (isAio) {
      coolerGroup.add(box(0.42, 0.42, 0.03, copper, -0.32, 3.02, boardZ + 0.11));
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 32), metal2);
      pump.rotation.x = Math.PI / 2;
      pump.position.set(-0.32, 3.04, boardZ + 0.2);
      pump.castShadow = true;
      coolerGroup.add(pump);

      const pumpRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.016, 8, 48),
        glowMaterial(coolerAccent, 1.7)
      );
      pumpRing.position.set(-0.32, 3.04, boardZ + 0.285);
      coolerGroup.add(pumpRing);

      const pumpTexture = makeTextTexture("R", "#c9f75b", 70);
      if (pumpTexture) {
        const pumpLogo = new THREE.Mesh(
          new THREE.PlaneGeometry(0.2, 0.05),
          new THREE.MeshBasicMaterial({ map: pumpTexture, transparent: true, opacity: 0.95 })
        );
        pumpLogo.position.set(-0.32, 3.04, boardZ + 0.291);
        coolerGroup.add(pumpLogo);
      }

      const radiator = box(1.8, 0.14, 0.55, metal2, 0, 4.48, -1.35);
      outline(radiator, 0xc9f75b, 0.18);
      coolerGroup.add(radiator);
      coolerGroup.add(box(1.86, 0.18, 0.1, metal, 0, 4.48, -1.68));
      coolerGroup.add(box(1.86, 0.18, 0.1, metal, 0, 4.48, -1.02));
      for (let i = 0; i < 12; i += 1) {
        coolerGroup.add(box(1.68, 0.012, 0.02, silver, 0, 4.5, -1.62 + i * 0.05));
      }

      const radiatorFanCount = /360/.test(coolerName) ? 3 : 2;
      const fanPositions =
        radiatorFanCount === 3 ? [-0.56, 0, 0.56] : [-0.4, 0.4];
      for (const x of fanPositions) {
        const radiatorFan = makeFan(0.28, coolerAccent, 7);
        radiatorFan.position.set(x, 4.31, -1.35);
        radiatorFan.rotation.x = -Math.PI / 2;
        coolerGroup.add(radiatorFan);
      }

      const tubeMaterial = new THREE.MeshStandardMaterial({
        color: 0x35414e,
        metalness: 0.35,
        roughness: 0.5,
      });
      for (const [x1, x2] of [
        [-0.46, -0.58],
        [-0.18, -0.06],
      ]) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x1, 3.12, boardZ + 0.24),
          new THREE.Vector3(x1 - 0.08, 3.5, boardZ + 0.38),
          new THREE.Vector3(x2 - 0.12, 4.0, -1.75),
          new THREE.Vector3(x2, 4.38, -1.55),
        ]);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 36, 0.045, 10, false),
          tubeMaterial
        );
        tube.castShadow = true;
        coolerGroup.add(tube);
      }
    } else {
      coolerGroup.add(box(0.6, 0.06, 0.5, metal2, -0.32, 3.07, boardZ + 0.18));
      coolerGroup.add(box(0.46, 0.16, 0.46, copper, -0.32, 3.15, boardZ + 0.18));
      for (let i = 0; i < 4; i += 1) {
        const x = -0.52 + (i % 2) * 0.4;
        const z = boardZ + 0.06 + Math.floor(i / 2) * 0.24;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, 3.18, z),
          new THREE.Vector3(x, 3.78, z),
          new THREE.Vector3(x + 0.04, 4.12, z),
          new THREE.Vector3(x + 0.14, 4.2, z),
        ]);
        const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.024, 8, false), copper);
        pipe.castShadow = true;
        coolerGroup.add(pipe);
      }
      for (let i = 0; i < 17; i += 1) {
        coolerGroup.add(box(0.94, 0.018, 0.6, silver, -0.32, 3.3 + i * 0.052, boardZ + 0.2));
      }
      coolerGroup.add(box(0.98, 0.06, 0.64, graphite, -0.32, 4.22, boardZ + 0.2, 0.02));
      coolerGroup.add(
        box(0.72, 0.016, 0.02, glowMaterial(coolerAccent, 1.4), -0.32, 4.25, boardZ + 0.53)
      );
      const coolerLogoTexture = makeTextTexture("RAKITIN", "#c9f75b", 48);
      if (coolerLogoTexture) {
        const coolerLogo = new THREE.Mesh(
          new THREE.PlaneGeometry(0.5, 0.125),
          new THREE.MeshBasicMaterial({ map: coolerLogoTexture, transparent: true, opacity: 0.9 })
        );
        coolerLogo.position.set(-0.32, 4.255, boardZ + 0.2);
        coolerLogo.rotation.x = -Math.PI / 2;
        coolerGroup.add(coolerLogo);
      }
      const airFan = makeFan(0.34, coolerAccent, 7);
      airFan.position.set(-0.32, 3.72, boardZ + 0.67);
      coolerGroup.add(airFan);
      for (const sx of [-1, 1]) {
        coolerGroup.add(box(0.02, 0.72, 0.02, silver, -0.32 + sx * 0.3, 3.72, boardZ + 0.82));
      }
      const fanCableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 3.72, boardZ + 0.72),
        new THREE.Vector3(0.2, 3.6, boardZ + 0.55),
        new THREE.Vector3(0.36, 3.45, boardZ + 0.2),
        new THREE.Vector3(0.42, 3.42, boardZ + 0.1),
      ]);
      const fanCable = new THREE.Mesh(
        new THREE.TubeGeometry(fanCableCurve, 24, 0.012, 6, false),
        dark
      );
      coolerGroup.add(fanCable);
    }

    // ---------------------------------------------------------------------
    // GPU
    // ---------------------------------------------------------------------
    const gpuGroup = new THREE.Group();
    caseGroup.add(gpuGroup);
    const gpuLength = Math.min(3.45, Math.max(2.0, (selected.GPU?.gpuLength ?? 280) / 100));
    const gpuZ = -D / 2 + 0.28 + gpuLength / 2;
    const gpuAccent = CATEGORY_ACCENT.GPU;

    const gpuBody = box(0.62, 0.44, gpuLength, graphite, 0, 1.55, gpuZ, 0.045);
    outline(gpuBody, 0xff7a9c, 0.24);
    gpuGroup.add(gpuBody);
    gpuGroup.add(box(0.64, 0.04, gpuLength * 0.96, metal2, 0, 1.31, gpuZ, 0.015));
    gpuGroup.add(box(0.6, 0.03, gpuLength * 0.94, silver, 0, 1.79, gpuZ, 0.012));
    gpuGroup.add(box(0.012, 0.05, gpuLength * 0.78, glowMaterial(gpuAccent, 1.6), 0.32, 1.44, gpuZ));
    gpuGroup.add(box(0.02, 0.016, gpuLength * 0.5, glowMaterial(gpuAccent, 1.2), 0, 1.805, gpuZ));

    for (let i = 0; i < 11; i += 1) {
      gpuGroup.add(
        box(0.5, 0.06, 0.018, silver, 0, 1.78, gpuZ - gpuLength * 0.42 + i * (gpuLength * 0.084))
      );
    }
    for (let i = 0; i < 8; i += 1) {
      gpuGroup.add(
        box(0.5, 0.018, 0.06, metal2, 0, 1.34, gpuZ - gpuLength * 0.4 + i * (gpuLength * 0.11))
      );
    }

    const gpuFanCount = gpuLength > 2.9 ? 3 : 2;
    for (let i = 0; i < gpuFanCount; i += 1) {
      const gpuFan = makeFan(0.155, gpuAccent, 7);
      gpuFan.position.set(
        0.32,
        1.56,
        gpuZ + (i - (gpuFanCount - 1) / 2) * 0.64
      );
      gpuFan.rotation.y = Math.PI / 2;
      gpuGroup.add(gpuFan);
    }

    // Power connector + pins
    gpuGroup.add(box(0.18, 0.08, 0.14, dark, 0.08, 1.83, gpuZ - gpuLength * 0.2));
    for (let i = 0; i < 6; i += 1) {
      gpuGroup.add(box(0.015, 0.02, 0.02, gold, 0.0 + i * 0.026, 1.87, gpuZ - gpuLength * 0.2));
      gpuGroup.add(box(0.015, 0.02, 0.02, gold, 0.0 + i * 0.026, 1.83, gpuZ - gpuLength * 0.2));
    }

    // Rear bracket + display outputs
    gpuGroup.add(box(0.72, 0.05, 0.03, silver, 0.05, 1.82, -D / 2 + 0.045));
    gpuGroup.add(box(0.06, 0.5, 0.03, silver, 0.38, 1.55, -D / 2 + 0.045));
    for (const x of [-0.16, 0.02, 0.2]) {
      gpuGroup.add(box(0.07, 0.035, 0.02, dark, x, 1.55, -D / 2 + 0.025));
    }
    gpuGroup.add(box(0.07, 0.035, 0.02, dark, 0.36, 1.55, -D / 2 + 0.025));

    // Brand strip on the glass side
    const gpuName = selected.GPU?.name ?? "";
    const gpuBrand = /geforce|rtx/i.test(gpuName)
      ? "GEFORCE RTX"
      : /radeon|\brx\b/i.test(gpuName)
        ? "RADEON"
        : "GRAPHICS";
    const gpuTexture = makeTextTexture(gpuBrand, "#f4f8fc", 44);
    if (gpuTexture) {
      const gpuLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.78, 0.195),
        new THREE.MeshBasicMaterial({ map: gpuTexture, transparent: true, opacity: 0.92 })
      );
      gpuLabel.position.set(0.335, 1.64, gpuZ);
      gpuLabel.rotation.y = Math.PI / 2;
      gpuGroup.add(gpuLabel);
    }

    // Anti-sag support
    gpuGroup.add(box(0.05, 0.42, 0.05, metal2, 0.18, 1.12, gpuZ + gpuLength / 2 - 0.22));
    for (const sz of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), silver);
        screw.rotation.z = Math.PI / 2;
        screw.position.set(0.315, 1.55 + sy * 0.18, gpuZ + sz * gpuLength * 0.42);
        gpuGroup.add(screw);
      }
    }

    // ---------------------------------------------------------------------
    // PSU + cables
    // ---------------------------------------------------------------------
    const psuGroup = new THREE.Group();
    caseGroup.add(psuGroup);
    const psuAccent = CATEGORY_ACCENT.PSU;
    psuGroup.add(box(1.9, 0.9, 1.6, graphite, 0, 0.62, -1.25, 0.06));
    psuGroup.add(box(1.92, 0.05, 1.62, metal, 0, 1.1, -1.25, 0.02));
    psuGroup.add(box(0.02, 0.05, 1.2, glowMaterial(psuAccent, 1.2), 0.96, 0.72, -1.25));
    for (const radius of [0.32, 0.22, 0.12]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.008, 6, 40), metal);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0.955, 0.62, -1.25);
      psuGroup.add(ring);
    }
    const psuTexture = makeTextTexture(
      `${selected.PSU?.wattage ?? 750}W ${selected.PSU?.efficiency ?? "80+ GOLD"}`,
      "#eaf2fa",
      42
    );
    if (psuTexture) {
      const psuLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.23),
        new THREE.MeshBasicMaterial({ map: psuTexture, transparent: true, opacity: 0.92 })
      );
      psuLabel.position.set(0.965, 0.62, -1.25);
      psuLabel.rotation.y = Math.PI / 2;
      psuGroup.add(psuLabel);
    }

    // Modular port panel
    psuGroup.add(box(0.54, 0.03, 0.94, dark, 0.38, 1.115, -0.95));
    for (let i = 0; i < 6; i += 1) {
      psuGroup.add(box(0.08, 0.012, 0.08, gold, 0.18 + (i % 3) * 0.2, 1.132, -1.2 + Math.floor(i / 3) * 0.2));
    }

    const cableMaterial = new THREE.MeshStandardMaterial({
      color: 0x2c3744,
      metalness: 0.22,
      roughness: 0.56,
    });
    function addCable(points: any[], radius = 0.032) {
      const curve = new THREE.CatmullRomCurve3(points);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, radius, 8, false),
        cableMaterial
      );
      tube.castShadow = true;
      psuGroup.add(tube);
    }

    // 24-pin
    addCable(
      [
        new THREE.Vector3(0.72, 1.12, -0.8),
        new THREE.Vector3(0.95, 1.5, -1.2),
        new THREE.Vector3(1.0, 2.1, -1.9),
        new THREE.Vector3(0.96, 2.5, -2.05),
        new THREE.Vector3(0.92, 2.65, boardZ + 0.14),
      ],
      0.04
    );
    for (const [x, y, z] of [
      [0.99, 1.75, -1.55],
      [0.99, 2.15, -1.93],
      [0.95, 2.45, -2.03],
    ] as const) {
      psuGroup.add(box(0.13, 0.045, 0.045, dark, x, y, z));
    }

    // EPS / CPU power
    addCable(
      [
        new THREE.Vector3(0.18, 1.12, -0.9),
        new THREE.Vector3(0.85, 1.65, -1.45),
        new THREE.Vector3(1.0, 2.65, -1.95),
        new THREE.Vector3(0.95, 3.6, -2.02),
        new THREE.Vector3(-0.15, 3.84, -2.08),
        new THREE.Vector3(-0.65, 3.72, boardZ + 0.12),
      ],
      0.03
    );

    // PCIe / GPU power
    addCable(
      [
        new THREE.Vector3(-0.2, 1.12, -0.9),
        new THREE.Vector3(0.42, 1.42, -1.15),
        new THREE.Vector3(0.62, 1.72, -1.55),
        new THREE.Vector3(0.3, 1.86, gpuZ - gpuLength * 0.26),
        new THREE.Vector3(0.08, 1.87, gpuZ - gpuLength * 0.2),
      ],
      0.03
    );

    // ---------------------------------------------------------------------
    // Storage
    // ---------------------------------------------------------------------
    const storageGroup = new THREE.Group();
    caseGroup.add(storageGroup);
    const storageName = (selected.STORAGE?.name ?? "").toLowerCase();
    const isM2 = /nvme|m\.2|ssd/.test(storageName) && !/sata/.test(storageName);
    if (!isM2) {
      storageGroup.add(box(0.66, 0.1, 0.46, metal2, 0.55, 1.25, 0.95));
      storageGroup.add(box(0.56, 0.012, 0.36, silver, 0.55, 1.305, 0.95));
      storageGroup.add(
        box(0.5, 0.014, 0.02, glowMaterial(CATEGORY_ACCENT.STORAGE, 1.25), 0.55, 1.315, 1.18)
      );
      const ssdTexture = makeTextTexture("SSD", "#1b232d", 44);
      if (ssdTexture) {
        const ssdLabel = new THREE.Mesh(
          new THREE.PlaneGeometry(0.3, 0.075),
          new THREE.MeshBasicMaterial({ map: ssdTexture, transparent: true, opacity: 0.85 })
        );
        ssdLabel.position.set(0.55, 1.312, 0.95);
        ssdLabel.rotation.x = -Math.PI / 2;
        storageGroup.add(ssdLabel);
      }
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), silver);
          screw.position.set(0.55 + sx * 0.26, 1.32, 0.95 + sz * 0.16);
          storageGroup.add(screw);
        }
      }
      const sataMaterial = new THREE.MeshStandardMaterial({
        color: 0xb23b3b,
        metalness: 0.2,
        roughness: 0.55,
      });
      const sataCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.55, 1.3, 0.72),
        new THREE.Vector3(0.72, 1.45, 0.4),
        new THREE.Vector3(0.78, 1.7, -1.0),
        new THREE.Vector3(0.68, 1.85, boardZ + 0.1),
      ]);
      storageGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(sataCurve, 32, 0.018, 6, false), sataMaterial)
      );
      const powerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, 1.2, 0.72),
        new THREE.Vector3(0.3, 1.15, 0.2),
        new THREE.Vector3(0.4, 1.12, -0.6),
      ]);
      storageGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(powerCurve, 24, 0.022, 6, false), dark)
      );
    } else {
      storageGroup.add(box(0.62, 0.03, 0.18, pcbDark, 0.25, 2.28, boardZ + 0.1));
      storageGroup.add(box(0.66, 0.05, 0.22, silver, 0.25, 2.31, boardZ + 0.1));
      storageGroup.add(
        box(0.56, 0.014, 0.018, glowMaterial(CATEGORY_ACCENT.STORAGE, 1.35), 0.25, 2.34, boardZ + 0.22)
      );
      const nvmeTexture = makeTextTexture("NVMe", "#1b232d", 42);
      if (nvmeTexture) {
        const nvmeLabel = new THREE.Mesh(
          new THREE.PlaneGeometry(0.32, 0.08),
          new THREE.MeshBasicMaterial({ map: nvmeTexture, transparent: true, opacity: 0.85 })
        );
        nvmeLabel.position.set(0.25, 2.337, boardZ + 0.1);
        nvmeLabel.rotation.x = -Math.PI / 2;
        storageGroup.add(nvmeLabel);
      }
      for (const sx of [-1, 1]) {
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), silver);
        screw.position.set(0.25 + sx * 0.28, 2.34, boardZ + 0.1);
        storageGroup.add(screw);
      }
    }

    // ---------------------------------------------------------------------
    // Case fans
    // ---------------------------------------------------------------------
    const frontFansGroup = new THREE.Group();
    caseGroup.add(frontFansGroup);
    const frontAccents = [
      CATEGORY_ACCENT.CPU,
      CATEGORY_ACCENT.MOTHERBOARD,
      CATEGORY_ACCENT.RAM,
    ];
    [1.3, 2.4, 3.5].forEach((y, index) => {
      const frontFan = makeFan(0.4, frontAccents[index], 9);
      frontFan.position.set(0, y, D / 2 - 0.2);
      frontFansGroup.add(frontFan);
    });
    frontFansGroup.add(box(0.5, 0.3, 0.08, dark, 0.6, 1.2, D / 2 - 0.38));
    frontFansGroup.add(box(0.04, 0.04, 0.02, glowMaterial(CATEGORY_ACCENT.CPU, 1.4), 0.6, 1.2, D / 2 - 0.33));

    const rearFanGroup = new THREE.Group();
    caseGroup.add(rearFanGroup);
    const rearFan = makeFan(0.34, CATEGORY_ACCENT.CPU, 7);
    rearFan.position.set(0, 3.55, -D / 2 + 0.14);
    rearFanGroup.add(rearFan);

    const topFansGroup = new THREE.Group();
    caseGroup.add(topFansGroup);
    for (const z of [-1.1, 1.1]) {
      const topFan = makeFan(0.4, CATEGORY_ACCENT.MOTHERBOARD, 9);
      topFan.position.set(0, H + 0.02, z);
      topFan.rotation.x = -Math.PI / 2;
      topFansGroup.add(topFan);
    }

    const fanHubCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.6, 1.35, D / 2 - 0.36),
      new THREE.Vector3(0.85, 1.6, 1.4),
      new THREE.Vector3(0.9, 1.85, 0.2),
      new THREE.Vector3(0.8, 1.98, boardZ + 0.12),
    ]);
    caseGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(fanHubCurve, 32, 0.014, 6, false), dark)
    );

    // ---------------------------------------------------------------------
    // Part labels
    // ---------------------------------------------------------------------
    const labelSprites: any[] = [];
    function addLabel(group: any, text: string, accent: string, position: any) {
      const sprite = makeLabelSprite(text, accent);
      if (!sprite) return;
      sprite.position.copy(position);
      group.add(sprite);
      labelSprites.push(sprite);
    }
    addLabel(coolerGroup, "COOLER", CATEGORY_ACCENT.COOLER, new THREE.Vector3(-0.32, 4.62, boardZ + 0.2));
    addLabel(motherboardGroup, "CPU", CATEGORY_ACCENT.CPU, new THREE.Vector3(-0.32, 3.32, boardZ + 0.2));
    addLabel(motherboardGroup, "MOTHERBOARD", CATEGORY_ACCENT.MOTHERBOARD, new THREE.Vector3(-0.82, 1.52, boardZ + 0.15));
    addLabel(ramGroup, "RAM", CATEGORY_ACCENT.RAM, new THREE.Vector3(1.06, 3.55, boardZ + 0.2));
    addLabel(gpuGroup, "GPU", CATEGORY_ACCENT.GPU, new THREE.Vector3(0.48, 1.98, gpuZ + 0.2));
    addLabel(psuGroup, "PSU", CATEGORY_ACCENT.PSU, new THREE.Vector3(0.95, 1.38, -1.25));
    addLabel(
      storageGroup,
      "STORAGE",
      CATEGORY_ACCENT.STORAGE,
      isM2
        ? new THREE.Vector3(0.3, 2.58, boardZ + 0.15)
        : new THREE.Vector3(0.55, 1.55, 0.95)
    );
    addLabel(caseGroup, "CASE", CATEGORY_ACCENT.CASE, new THREE.Vector3(-1.42, 4.92, 0));
    const partGroups: { group: any; explode: any }[] = [
      { group: glassGroup, explode: new THREE.Vector3(2.4, 0, 0) },
      { group: frontFansGroup, explode: new THREE.Vector3(0, 0, 2.0) },
      { group: ramGroup, explode: new THREE.Vector3(1.5, 0.2, 0) },
      { group: coolerGroup, explode: new THREE.Vector3(0, 1.5, 0.2) },
      { group: gpuGroup, explode: new THREE.Vector3(1.7, -0.1, 0.5) },
      { group: psuGroup, explode: new THREE.Vector3(1.6, -0.2, 1.0) },
      { group: storageGroup, explode: new THREE.Vector3(1.2, 0.2, 0.9) },
      { group: motherboardGroup, explode: new THREE.Vector3(0, 0.2, -1.2) },
      { group: rearFanGroup, explode: new THREE.Vector3(0, 0, -1.4) },
      { group: topFansGroup, explode: new THREE.Vector3(0, 1.8, 0) },
    ];

    // ---------------------------------------------------------------------
    // Camera orbit controls
    // ---------------------------------------------------------------------
    const orbit = {
      theta: 0.55,
      phi: 1.1,
      radius: 11.2,
      target: new THREE.Vector3(0, 2.25, 0),
    };

    let explodeFactor = 0;
    let introProgress = 0;
    let introStart = performance.now();
    let rotateDirection = 1;
    const lookTarget = new THREE.Vector3();

    function updateCamera() {
      const easedIntro = 1 - Math.pow(1 - introProgress, 3);
      const radius = orbit.radius + explodeFactor * 2.2 + (1 - easedIntro) * 3.0;
      const sinPhi = Math.sin(orbit.phi);
      lookTarget.set(orbit.target.x, orbit.target.y + explodeFactor * 0.25, orbit.target.z);
      camera.position.set(
        lookTarget.x + radius * sinPhi * Math.sin(orbit.theta),
        lookTarget.y + radius * Math.cos(orbit.phi),
        lookTarget.z + radius * sinPhi * Math.cos(orbit.theta)
      );
      camera.lookAt(lookTarget);
    }

    resetViewRef.current = () => {
      orbit.theta = 0.55;
      orbit.phi = 1.1;
      orbit.radius = container.clientWidth < 700 ? 13.6 : 11.2;
      introProgress = 0;
      introStart = performance.now();
      updateCamera();
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastPinchDistance = 0;
    let lastInteraction = performance.now();

    function pointerDown(event: PointerEvent) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        dragging = true;
        lastX = event.clientX;
        lastY = event.clientY;
        canvas!.style.cursor = "grabbing";
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        lastPinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
      }
      lastInteraction = performance.now();
      canvas!.setPointerCapture?.(event.pointerId);
    }

    function pointerMove(event: PointerEvent) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinchDistance > 0) {
          orbit.radius = THREE.MathUtils.clamp(
            orbit.radius + (lastPinchDistance - distance) * 0.012,
            6.5,
            17
          );
          updateCamera();
        }
        lastPinchDistance = distance;
        lastInteraction = performance.now();
        return;
      }

      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      orbit.theta -= dx * 0.0075;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi - dy * 0.006, 0.34, 1.52);
      updateCamera();
      lastInteraction = performance.now();
    }

    function pointerUp(event: PointerEvent) {
      pointers.delete(event.pointerId);
      if (pointers.size === 0) {
        dragging = false;
        canvas!.style.cursor = "grab";
      }
      lastPinchDistance = 0;
    }

    function wheel(event: WheelEvent) {
      event.preventDefault();
      orbit.radius = THREE.MathUtils.clamp(orbit.radius + event.deltaY * 0.0022, 6.5, 17);
      updateCamera();
      lastInteraction = performance.now();
    }

    function resetOnDoubleClick() {
      resetViewRef.current();
    }

    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("dblclick", resetOnDoubleClick);

    // ---------------------------------------------------------------------
    // Resize + render loop
    // ---------------------------------------------------------------------
    function resize() {
      const width = container!.clientWidth;
      const height = container!.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();
    orbit.radius = container.clientWidth < 700 ? 13.6 : 11.2;
    updateCamera();

    let animationFrame = 0;
    let firstFrame = true;

    function animate() {
      animationFrame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (introProgress < 1) {
        introProgress = Math.min(1, (performance.now() - introStart) / 1250);
      }

      if (
        autoRotateRef.current &&
        !dragging &&
        performance.now() - lastInteraction > 1100
      ) {
        const minTheta = explodedRef.current ? 0.15 : 0.22;
        const maxTheta = explodedRef.current ? 1.05 : 1.36;
        if (orbit.theta < minTheta) {
          orbit.theta += (minTheta - orbit.theta) * Math.min(1, delta * 2.4);
        } else if (orbit.theta > maxTheta) {
          orbit.theta += (maxTheta - orbit.theta) * Math.min(1, delta * 2.4);
        } else {
          orbit.theta += delta * 0.13 * rotateDirection;
          if (orbit.theta > maxTheta) rotateDirection = -1;
          if (orbit.theta < minTheta) rotateDirection = 1;
        }
      }

      const explodeTarget = explodedRef.current ? 1 : 0;
      explodeFactor += (explodeTarget - explodeFactor) * Math.min(1, delta * 6);
      for (const part of partGroups) {
        part.group.position.copy(part.explode).multiplyScalar(explodeFactor);
      }

      (glassPanel.material as any).opacity = 0.1 * (1 - explodeFactor * 0.65);
      if (reflectionMesh) {
        (reflectionMesh.material as any).opacity = 0.34 * (1 - explodeFactor * 0.5);
      }

      for (const sprite of labelSprites) {
        sprite.visible = labelsRef.current;
      }

      for (const rotor of rotors) {
        rotor.group.rotation.z += delta * rotor.speed;
      }
      for (const entry of glowMaterials) {
        entry.material.emissiveIntensity =
          entry.base * (0.86 + Math.sin(elapsed * 2.2 + entry.phase) * 0.14);
      }

      updateCamera();
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
    }

    updateCamera();
    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("dblclick", resetOnDoubleClick);
      canvas.style.cursor = "";
      scene.traverse((object: any) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material)
          ? object.material
          : object.material
            ? [object.material]
            : [];
        for (const material of materials) {
          for (const value of Object.values(material)) {
            if (value && (value as any).isTexture) (value as any).dispose();
          }
          material.dispose?.();
        }
      });
      glowTexture?.dispose?.();
      renderer.dispose();
    };
  }, [open, selected]);

  if (!open) return null;

  function saveImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const slug =
        buildName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "rakitin-build";
      const link = document.createElement("a");
      link.download = `${slug}-3d.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Downloading is a nice-to-have; ignore failures silently.
    }
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex flex-col bg-[#040507] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="3D build preview"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-lime/[0.07] blur-[120px]" />
        <div className="absolute -bottom-48 -left-40 h-[480px] w-[480px] rounded-full bg-cyan/[0.06] blur-[120px]" />
        <div className="absolute left-1/2 top-1/3 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-violet/[0.04] blur-[110px]" />
        <div className="grid-bg absolute inset-0 opacity-[0.14] [mask-image:radial-gradient(circle_at_50%_45%,black,transparent_75%)]" />
      </div>

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-lime/25 bg-lime/10 text-lime shadow-[0_0_24px_-8px_rgba(201,247,91,0.7)]">
            <CubeIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-lime/70">
              Rakitin 3D
            </p>
            <p className="truncate font-display text-sm font-semibold sm:text-base">{buildName}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cn(
              "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-wider sm:inline-flex",
              compatible
                ? "border-lime/25 bg-lime/10 text-lime"
                : "border-amber-300/25 bg-amber-300/10 text-amber-200"
            )}
          >
            {compatible ? (
              <CheckCircleIcon className="h-3 w-3" />
            ) : (
              <AlertIcon className="h-3 w-3" />
            )}
            {compatible ? "Compatibility clear" : "Check warnings"}
          </span>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon h-9 w-9"
            aria-label="Close 3D preview"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div ref={containerRef} className="relative z-0 min-h-0 flex-1">
        <canvas ref={canvasRef} className="h-full w-full touch-none" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_38%,rgba(2,5,9,0.58)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#04070b]/70 to-transparent" />

        {!ready && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#0a121b]/80 px-8 py-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md">
              <LoaderIcon className="h-6 w-6 animate-spin text-lime" />
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white/45">
                Preparing 3D preview
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex max-w-sm flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#0a121b]/85 px-8 py-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-300">
                <AlertIcon className="h-5 w-5" />
              </span>
              <p className="text-sm leading-relaxed text-white/65">{error}</p>
              <button
                onClick={onClose}
                className="btn btn-sm border border-white/10 bg-white/[0.06] text-white/70 hover:bg-white/10 hover:text-white"
              >
                Back to builder
              </button>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute left-4 top-4 hidden sm:block">
          <div className="rounded-xl border border-white/10 bg-[#0a121b]/70 px-3 py-2 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-white/35">
              interactive_preview
            </p>
            <p className="mt-1 text-[0.65rem] text-white/55">
              Drag to rotate · Scroll to zoom · Labels mark every part
            </p>
          </div>
        </div>

        <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
          <button
            onClick={() => setAutoRotate((value) => !value)}
            className={cn(
              "btn btn-sm border backdrop-blur-md",
              autoRotate
                ? "border-[#c9f75b]/35 bg-[#c9f75b]/15 text-[#d8ff7a] shadow-[0_0_24px_-12px_rgba(201,247,91,0.7)]"
                : "border-white/10 bg-white/[0.06] text-white/65 hover:bg-white/10 hover:text-white"
            )}
            aria-pressed={autoRotate}
          >
            <RefreshIcon
              className={cn("h-3.5 w-3.5", autoRotate && "animate-spin [animation-duration:5s]")}
            />
            <span className="hidden sm:inline">Auto-rotate</span>
          </button>
          <button
            onClick={() => setExploded((value) => !value)}
            className={cn(
              "btn btn-sm border backdrop-blur-md",
              exploded
                ? "border-cyan-300/35 bg-cyan-300/15 text-cyan-200 shadow-[0_0_24px_-12px_rgba(100,216,255,0.7)]"
                : "border-white/10 bg-white/[0.06] text-white/65 hover:bg-white/10 hover:text-white"
            )}
            aria-pressed={exploded}
          >
            <CubeIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Exploded</span>
          </button>
          <button
            onClick={() => setLabels((value) => !value)}
            className={cn(
              "btn btn-sm border backdrop-blur-md",
              labels
                ? "border-[#c9f75b]/35 bg-[#c9f75b]/15 text-[#d8ff7a] shadow-[0_0_24px_-12px_rgba(201,247,91,0.7)]"
                : "border-white/10 bg-white/[0.06] text-white/65 hover:bg-white/10 hover:text-white"
            )}
            aria-pressed={labels}
          >
            <InfoIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Labels</span>
          </button>
          <button
            onClick={() => resetViewRef.current()}
            className="btn btn-sm border border-white/10 bg-white/[0.06] text-white/65 backdrop-blur-md hover:bg-white/10 hover:text-white"
          >
            Reset view
          </button>
          <button
            onClick={saveImage}
            className="btn btn-sm border border-white/10 bg-white/[0.06] text-white/65 backdrop-blur-md hover:bg-white/10 hover:text-white"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save PNG</span>
          </button>
        </div>
      </div>

      <footer className="relative z-10 shrink-0 border-t border-white/[0.08] bg-[#050608]/92 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex items-center gap-5">
              <div>
                <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/30">
                  Total
                </p>
                <p className="font-display text-lg font-bold text-lime drop-shadow-[0_0_16px_rgba(201,247,91,0.3)]">
                  {formatIDR(totalPrice)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/30">
                  Power
                </p>
                <p className="font-display text-sm font-semibold text-white/85">{totalPower}W</p>
              </div>
              <div className="hidden sm:block">
                <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/30">
                  Components
                </p>
                <p className="font-display text-sm font-semibold text-white/85">8/8</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_ORDER.map((category) => {
                const component = selected[category];
                const meta = CATEGORY_META[category];
                const accent = CATEGORY_ACCENT[category];
                return (
                  <span
                    key={category}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[0.54rem] uppercase tracking-wider",
                      component
                        ? "border-white/10 bg-white/[0.04] text-white/55"
                        : "border-white/[0.05] bg-transparent text-white/20"
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: component ? accent : "rgba(255,255,255,0.15)" }}
                    />
                    {meta.short}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 scroll-thin">
            {CATEGORY_ORDER.map((category) => {
              const component = selected[category];
              if (!component) return null;
              const accent = CATEGORY_ACCENT[category];
              return (
                <span
                  key={category}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1 text-[0.62rem] text-white/45"
                  title={component.name}
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} />
                  <span className="font-mono text-[0.52rem] uppercase tracking-wider text-white/30">
                    {CATEGORY_META[category].short}
                  </span>
                  <span className="max-w-44 truncate text-white/65">{component.name}</span>
                </span>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
