import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeHeroCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 6.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Architectural topographic wave mesh
    const planeGeo = new THREE.PlaneGeometry(16, 10, 42, 26);
    planeGeo.rotateX(-Math.PI / 2.2);

    const posAttr = planeGeo.attributes.position;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) {
      baseY[i] = posAttr.getY(i);
    }

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1e3a2f,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const mesh = new THREE.Mesh(planeGeo, wireMat);
    mesh.position.y = -0.8;
    scene.add(mesh);

    // Minimal floating accent nodes
    const nodeCount = 28;
    const nodePositions = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i += 1) {
      nodePositions[i * 3] = (Math.random() - 0.5) * 12;
      nodePositions[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
      nodePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: 0xc25e2a,
      size: 0.055,
      transparent: true,
      opacity: 0.45,
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    scene.add(points);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.3;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId;
    let t = 0;
    const animate = () => {
      if (!prefersReducedMotion) {
        t += 0.008;
        for (let i = 0; i < posAttr.count; i += 1) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          const wave = Math.sin(x * 0.55 + t) * 0.28 + Math.cos(z * 0.65 + t * 0.8) * 0.22;
          posAttr.setY(i, baseY[i] + wave);
        }
        posAttr.needsUpdate = true;

        points.rotation.y += 0.0008;
        camera.position.x += (pointerX * 1.2 - camera.position.x) * 0.04;
        camera.position.y += (2.2 - pointerY * 0.8 - camera.position.y) * 0.04;
        camera.lookAt(0, -0.3, 0);
      }
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      planeGeo.dispose();
      wireMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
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
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
    />
  );
}
