import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function PersistentMoon3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / (container.clientHeight || 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting: crisp neutral overhead sunlight
    const ambient = new THREE.AmbientLight(0xffffff, 0.16);
    scene.add(ambient);

    const topLight = new THREE.DirectionalLight(0xffffff, 2.8);
    topLight.position.set(0.5, 6, 3.5);
    scene.add(topLight);

    // 1. Starfield across whole Hero section
    const starCount = 750;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 14;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      starPositions[i * 3 + 2] = -2 - Math.random() * 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf5f5f4,
      size: 0.024,
      transparent: true,
      opacity: 0.75,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2. Shooting stars in Hero section
    const shootingStars = [];
    for (let i = 0; i < 3; i++) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.65, 0.25, 0),
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);
      shootingStars.push({
        line,
        mat: lineMat,
        geo: lineGeo,
        active: false,
        cooldown: 1.2 + i * 2.4,
        vx: 4.5 + Math.random() * 2,
        vy: -0.45 - Math.random() * 0.25,
      });
    }

    // 3. Huge Moon (moon.glb) anchored bottom-center
    const moonGroup = new THREE.Group();
    moonGroup.rotation.x = 0.12;
    scene.add(moonGroup);

    // 4. Drifting meteorites (meteorite.glb) in the Hero section
    const asteroids = [
      { group: new THREE.Group(), phase: 0, speed: 0.32, depth: -0.2 },
    ];
    asteroids.forEach(({ group, depth }) => {
      group.position.z = depth;
      scene.add(group);
    });

    let bounds = { w: 6, h: 3.5 };
    let moonLoaded = false;

    const positionScene = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const vFov = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
      const visibleWidth = visibleHeight * camera.aspect;
      bounds = { w: visibleWidth * 0.5, h: visibleHeight * 0.5 };

      const isMobile = w < 640;
      const radiusWorld = (isMobile
        ? visibleWidth * 1.15
        : Math.min(visibleWidth * 0.72, visibleHeight * 1.25)) * 1.5;

      moonGroup.scale.setScalar(radiusWorld);
      const logo = container.parentElement?.querySelector('.hero-core-logo');
      const logoText = logo?.querySelector('span');
      const targetTop = logo && logoText
        ? logo.offsetTop + logoText.offsetTop + logoText.offsetHeight * 0.88
        : h * 0.42;
      const targetTopWorld = (0.5 - targetTop / h) * visibleHeight;
      moonGroup.position.set(0, 0, 0.5);
      if (moonLoaded) {
        moonGroup.updateMatrixWorld(true);
        const moonBounds = new THREE.Box3().setFromObject(moonGroup);
        const desktopCorrection = Math.max(0, Math.min(1, (w - 1024) / 256)) * 0.069;
        const mobileCorrection = Math.max(0, Math.min(1, (640 - w) / 265)) * 0.043;
        // The GLB bounds extend above its visible lunar silhouette.
        moonGroup.position.y +=
          targetTopWorld - moonBounds.max.y + radiusWorld * (0.25 + desktopCorrection + mobileCorrection);
      }

      const meteorScale = isMobile ? 0.26 : w < 1024 ? 0.3 : 0.34;
      asteroids.forEach(({ group }) => {
        group.scale.setScalar(meteorScale);
        group.position.set(-bounds.w * 0.65, bounds.h * 0.55, group.position.z);
      });
    };

    const loader = new GLTFLoader();
    let disposed = false;

    loader.load(
      '/models/moon.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normScale = 2 / maxDim;
        model.scale.setScalar(normScale);
        model.position.sub(center.multiplyScalar(normScale));
        moonGroup.add(model);
        moonLoaded = true;
        positionScene();
      },
      undefined,
      (err) => console.warn('[3D Moon] Failed to load /models/moon.glb:', err)
    );

    loader.load(
      '/models/meteorite.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normScale = 2 / maxDim;
        model.scale.setScalar(normScale);
        model.position.sub(center.multiplyScalar(normScale));
        asteroids.forEach(({ group }) => group.add(model.clone(true)));
        positionScene();
      },
      undefined,
      (err) => console.warn('[3D Meteor] Failed to load /models/meteorite.glb:', err)
    );

    positionScene();
    window.addEventListener('resize', positionScene);
    const resizeObserver = new ResizeObserver(positionScene);
    resizeObserver.observe(container);

    let animId = 0;
    const startTime = performance.now();
    let previousTime = startTime;

    const animate = (now) => {
      if (disposed) return;
      const delta = Math.min((now - previousTime) / 1000, 0.05);
      const elapsed = (now - startTime) / 1000;
      previousTime = now;

      if (!prefersReduced) {
        moonGroup.rotation.y += 0.0025;

        // Subtle starfield drift and twinkling
        starField.rotation.z = elapsed * 0.008;
        starField.position.y = Math.sin(elapsed * 0.06) * 0.06;
        starMat.opacity = 0.7 + Math.sin(elapsed * 0.7) * 0.06;

        // Sweep the meteor across most of the hero viewport on a smooth loop.
        for (const asteroid of asteroids) {
          asteroid.group.position.x =
            Math.sin(elapsed * asteroid.speed + asteroid.phase) * bounds.w * 0.82;
          asteroid.group.position.y =
            Math.sin(elapsed * asteroid.speed * 0.73 + asteroid.phase + Math.PI / 2) * bounds.h * 0.76;
          asteroid.group.rotation.x += delta * 0.35;
          asteroid.group.rotation.y += delta * 0.52;
          asteroid.group.rotation.z += delta * 0.12;
        }

        // Shooting stars
        for (const s of shootingStars) {
          if (!s.active) {
            s.cooldown -= delta;
            if (s.cooldown <= 0) {
              s.active = true;
              s.line.position.set(
                (Math.random() - 0.7) * bounds.w * 1.4,
                bounds.h * (0.85 + Math.random() * 0.1),
                -1.5
              );
              s.mat.opacity = 0.9;
            }
          } else {
            s.line.position.x += s.vx * delta;
            s.line.position.y += s.vy * delta;
            s.mat.opacity -= delta * 1.1;
            if (s.mat.opacity <= 0) {
              s.active = false;
              s.mat.opacity = 0;
              s.cooldown = 2.5 + Math.random() * 4;
            }
          }
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', positionScene);
      resizeObserver.disconnect();

      starGeo.dispose();
      starMat.dispose();
      for (const s of shootingStars) {
        s.geo.dispose();
        s.mat.dispose();
      }

      const geometries = new Set();
      const materials = new Set();
      [moonGroup, ...asteroids.map(({ group }) => group)].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.isMesh) {
            if (obj.geometry) geometries.add(obj.geometry);
            if (Array.isArray(obj.material)) {
              obj.material.forEach((material) => materials.add(material));
            } else {
              if (obj.material) materials.add(obj.material);
            }
          }
        });
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    />
  );
}
