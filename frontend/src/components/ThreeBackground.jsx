import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function drawImageFitted(ctx, img, boxX, boxY, boxW, boxH) {
  const imgRatio = img.width / Math.max(img.height, 1);
  const boxRatio = boxW / boxH;

  let drawW = boxW;
  let drawH = boxH;
  let offsetX = boxX;
  let offsetY = boxY;

  if (imgRatio > boxRatio) {
    drawW = boxW;
    drawH = boxW / imgRatio;
    offsetY = boxY + (boxH - drawH) / 2;
  } else {
    drawH = boxH;
    drawW = boxH * imgRatio;
    offsetX = boxX + (boxW - drawW) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderPanelCanvas(canvas, { title, subtitle, badgeText, coverImg }) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, 'rgba(26, 74, 60, 0.85)');
  bgGrad.addColorStop(0.55, 'rgba(13, 42, 34, 0.9)');
  bgGrad.addColorStop(1, 'rgba(7, 22, 18, 0.97)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const imgX = 24;
  const imgY = 24;
  const imgW = 464;
  const imgH = 440;

  ctx.save();
  roundRectPath(ctx, imgX, imgY, imgW, imgH, 18);
  ctx.clip();

  ctx.fillStyle = '#0d1513';
  ctx.fillRect(imgX, imgY, imgW, imgH);

  if (coverImg) {
    ctx.filter = 'brightness(1.2) contrast(1.05)';
    drawImageFitted(ctx, coverImg, imgX, imgY, imgW, imgH);
    ctx.filter = 'none';
  } else {
    const phGrad = ctx.createRadialGradient(256, 230, 30, 256, 230, 280);
    phGrad.addColorStop(0, '#235e4d');
    phGrad.addColorStop(1, '#091f19');
    ctx.fillStyle = phGrad;
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(203, 172, 110, 0.55)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, imgX, imgY, imgW, imgH, 18);
  ctx.stroke();

  ctx.fillStyle = 'rgba(7, 20, 15, 0.82)';
  roundRectPath(ctx, 24, 480, 464, 136, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(203, 172, 110, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cleanTitle = String(title || 'Bartanwala Piece');
  const fontSize = cleanTitle.length > 24 ? 26 : 31;
  ctx.fillStyle = '#f5efe2';
  ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(cleanTitle.slice(0, 30), 256, 526);

  if (subtitle) {
    ctx.fillStyle = '#cbac6e';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 256, 560);
  }

  if (badgeText) {
    ctx.fillStyle = 'rgba(242, 236, 223, 0.8)';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(badgeText, 256, 594);
  }

  ctx.strokeStyle = 'rgba(203, 172, 110, 0.85)';
  ctx.lineWidth = 3.5;
  roundRectPath(ctx, 8, 8, 496, 624, 24);
  ctx.stroke();
}

export default function ThreeBackground({
  mode = 'categories',
  categories = [],
  categoryTree = {},
  categoryCovers = {},
  products = [],
  activeProductIndex = 0,
  apiBase = 'http://localhost:5000',
  activeCategory = null,
  onSelectCategoryPanel = null,
  onSelectProductPanel = null
}) {
  const mountRef = useRef(null);
  const sceneStateRef = useRef(null);
  const catCallbackRef = useRef(onSelectCategoryPanel);
  const prodCallbackRef = useRef(onSelectProductPanel);
  catCallbackRef.current = onSelectCategoryPanel;
  prodCallbackRef.current = onSelectProductPanel;

  // Build WebGL scene once per mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let renderer;
    let animId;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        44,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        100
      );
      camera.position.z = 13.8;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 1.45);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff4dc, 1.8);
      keyLight.position.set(5, 8, 12);
      scene.add(keyLight);

      const group = new THREE.Group();
      scene.add(group);

      const panelSlots =
        mode === 'products'
          ? [
              { pos: [-8.1, 2.35, -2.0], rotY: 0.34, rotX: 0.04, scale: 0.88 },
              { pos: [8.2, 2.25, -2.0], rotY: -0.34, rotX: 0.04, scale: 0.88 },
              { pos: [-7.8, -2.55, -1.6], rotY: 0.3, rotX: -0.04, scale: 0.86 },
              { pos: [7.9, -2.45, -1.8], rotY: -0.32, rotX: -0.04, scale: 0.86 }
            ]
          : [
              { pos: [-7.0, 2.35, -1.4], rotY: 0.32, rotX: 0.05, scale: 1.04 },
              { pos: [7.1, 2.25, -1.4], rotY: -0.32, rotX: 0.05, scale: 1.04 },
              { pos: [-6.5, -2.55, -0.9], rotY: 0.28, rotX: -0.05, scale: 1.02 },
              { pos: [6.6, -2.45, -1.1], rotY: -0.3, rotX: -0.05, scale: 1.03 }
            ];

      const slabGeo = new THREE.BoxGeometry(3.05, 3.82, 0.12);
      const faceGeo = new THREE.PlaneGeometry(2.96, 3.72);
      const edgesGeo = new THREE.EdgesGeometry(slabGeo);
      const borderMat = new THREE.LineBasicMaterial({
        color: 0xe2c484,
        transparent: true,
        opacity: mode === 'products' ? 0.55 : 0.88
      });

      const hitTargets = [];

      const panels = panelSlots.map((slot, idx) => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 640;
        renderPanelCanvas(canvas, { title: 'Bartanwala', subtitle: '', badgeText: '', coverImg: null });

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;

        const panelGroup = new THREE.Group();
        panelGroup.position.set(...slot.pos);
        panelGroup.rotation.set(slot.rotX, slot.rotY, 0);
        panelGroup.scale.setScalar(slot.scale);

        const glassMat = new THREE.MeshStandardMaterial({
          color: 0x164236,
          metalness: 0.15,
          roughness: 0.25,
          transparent: true,
          opacity: mode === 'products' ? 0.55 : 0.72
        });
        panelGroup.add(new THREE.Mesh(slabGeo, glassMat));
        panelGroup.add(new THREE.LineSegments(edgesGeo, borderMat));

        const faceMat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: mode === 'products' ? 0.75 : 0.98
        });
        const frontFace = new THREE.Mesh(faceGeo, faceMat);
        frontFace.position.z = 0.068;
        frontFace.userData = { slotIndex: idx };
        panelGroup.add(frontFace);
        hitTargets.push(frontFace);

        panelGroup.userData = {
          slotIndex: idx,
          keyId: '',
          baseY: slot.pos[1],
          baseRotY: slot.rotY,
          baseScale: slot.scale,
          speed: 0.5 + (idx % 3) * 0.14,
          offset: idx * 1.35,
          canvas,
          tex,
          frontFace
        };

        group.add(panelGroup);
        return panelGroup;
      });

      sceneStateRef.current = {
        panels,
        activeCategory: null,
        hoveredKey: null,
        disposedRef: () => disposed
      };

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let mouseX = 0;
      let mouseY = 0;
      let lastRayTime = 0;

      const updatePointerNdc = (clientX, clientY) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      };

      const onPointerMove = (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 1.0;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.75;

        const now = performance.now();
        if (now - lastRayTime < 33) return;
        lastRayTime = now;

        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        const hitPanel = hits.length > 0 ? panels[hits[0].object.userData.slotIndex] : null;
        const nextHover = hitPanel ? hitPanel.userData.keyId : null;
        if (sceneStateRef.current) {
          sceneStateRef.current.hoveredKey = nextHover;
        }
        renderer.domElement.style.cursor = nextHover ? 'pointer' : 'default';
      };

      const onClick = (e) => {
        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const hitPanel = panels[hits[0].object.userData.slotIndex];
          const meta = hitPanel?.userData?.meta;
          if (!meta) return;
          if (meta.kind === 'category' && catCallbackRef.current) {
            catCallbackRef.current(meta.keyId);
          } else if (meta.kind === 'product' && prodCallbackRef.current) {
            prodCallbackRef.current(meta.productIndex);
          }
        }
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      renderer.domElement.addEventListener('click', onClick);

      const onResize = () => {
        if (!container || !renderer) return;
        camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      const targetVec = new THREE.Vector3();

      const animate = () => {
        animId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        group.rotation.y += (mouseX * 0.2 - group.rotation.y) * 0.06;
        group.rotation.x += (mouseY * 0.12 - group.rotation.x) * 0.06;

        const state = sceneStateRef.current;
        for (let i = 0; i < panels.length; i++) {
          const panel = panels[i];
          const ud = panel.userData;
          const isHighlighted =
            (state?.activeCategory && ud.keyId === state.activeCategory) ||
            (state?.hoveredKey && ud.keyId === state.hoveredKey);

          const targetScale = ud.baseScale * (isHighlighted ? 1.07 : 1.0);
          targetVec.set(targetScale, targetScale, targetScale);
          panel.scale.lerp(targetVec, 0.12);

          panel.position.y = ud.baseY + Math.sin(t * ud.speed + ud.offset) * 0.2;
          panel.rotation.y = ud.baseRotY + Math.sin(t * 0.42 + ud.offset) * 0.06;
        }

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(animId);
        window.removeEventListener('pointermove', onPointerMove);
        renderer?.domElement?.removeEventListener('click', onClick);
        window.removeEventListener('resize', onResize);
        panels.forEach((p) => p.userData.tex?.dispose());
        slabGeo.dispose();
        faceGeo.dispose();
        edgesGeo.dispose();
        borderMat.dispose();
        renderer?.dispose();
        if (renderer?.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (err) {
      console.error('3D background fallback:', err);
    }
  }, [mode]);

  // Update panel textures & metadata in-place without rebuilding the WebGL scene
  useEffect(() => {
    const state = sceneStateRef.current;
    if (!state) return;
    state.activeCategory = activeCategory;

    const cats =
      categories.length > 0
        ? categories
        : ['Electric Appliances', 'Crockery & Tableware', 'Cookware & Kitchen', 'Home & Gifting'];

    state.panels.forEach((panel, idx) => {
      let meta = {};
      let coverUrl = '';

      if (mode === 'products' && products.length > 0) {
        const prodIdx = (activeProductIndex + idx) % products.length;
        const prod = products[prodIdx];
        meta = {
          kind: 'product',
          productIndex: prodIdx,
          keyId: prod._id,
          title: prod.name,
          subtitle: 'Rs. ' + Number(prod.price || 0).toLocaleString('en-IN'),
          badgeText: prod.subCategory || prod.category || 'Bartanwala Collection'
        };
        coverUrl = prod.imageUrl || categoryCovers[prod.category] || '';
      } else {
        const catName = cats[idx % cats.length];
        const subCount = (categoryTree[catName] || []).length;
        meta = {
          kind: 'category',
          keyId: catName,
          title: catName,
          subtitle: `${subCount} Sub-Categories`,
          badgeText: 'Click to Explore'
        };
        coverUrl =
          categoryCovers[catName] ||
          products.find((p) => p.category === catName && p.imageUrl)?.imageUrl ||
          '';
      }

      panel.userData.keyId = meta.keyId;
      panel.userData.meta = meta;

      renderPanelCanvas(panel.userData.canvas, { ...meta, coverImg: null });
      panel.userData.tex.needsUpdate = true;

      if (coverUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (state.disposedRef()) return;
          renderPanelCanvas(panel.userData.canvas, { ...meta, coverImg: img });
          panel.userData.tex.needsUpdate = true;
        };
        img.src = `${apiBase}${coverUrl}`;
      }
    });
  }, [mode, categories, categoryTree, categoryCovers, products, activeProductIndex, apiBase, activeCategory]);

  const canInteract =
    (mode === 'categories' && Boolean(onSelectCategoryPanel)) ||
    (mode === 'products' && Boolean(onSelectProductPanel));

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: canInteract ? 'auto' : 'none',
        zIndex: 1
      }}
      aria-hidden="true"
    />
  );
}