<!-- src/lib/components/DotField.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';

  /**
   * Fond du site : une trame de points qui dérivent lentement et s'écartent
   * du curseur. Un seul `<canvas>` 2D, aucune dépendance.
   *
   * Décor pur : fixe, derrière le contenu, hors de l'arbre d'accessibilité,
   * et il ne capte aucun clic. La couleur des points est la couleur de texte
   * du canvas (`text-white`), lue au montage : aucun hex ici, le rôle reste
   * dans le thème.
   *
   * - Mouvement réduit : la trame est dessinée une fois, immobile.
   * - Tactile : pas de curseur, il ne reste que la dérive.
   * - Onglet masqué : la boucle s'arrête, elle reprend au retour.
   */
  let {
    spacing = 28,
    radius = 1.5,
    reach = 120
  }: {
    /** Pas de la trame, en pixels. */
    spacing?: number;
    /** Rayon moyen d'un point au repos. */
    radius?: number;
    /** Distance au curseur en deçà de laquelle un point réagit. */
    reach?: number;
  } = $props();

  // Écart maximal d'un point poussé par le curseur, avant son multiplicateur.
  const PUSH = 6;
  // Ce que le curseur ajoute au rayon et à l'opacité d'un point qu'il touche.
  // L'opacité plafonne sous 0,8 : un point passe derrière du texte, il ne
  // doit pas le concurrencer.
  const GROW = 2;
  const GLOW = 0.55;

  type Dot = {
    baseX: number;
    baseY: number;
    x: number;
    y: number;
    baseRadius: number;
    radius: number;
    baseOpacity: number;
    opacity: number;
    /** Part du chemin parcourue à chaque image : donne l'inertie. */
    ease: number;
    push: number;
    phase: number;
    phaseSpeed: number;
    driftX: number;
    driftY: number;
  };

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const color = getComputedStyle(canvas).color;
    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let pointer = { x: -1000, y: -1000 };
    let frame = 0;

    const seed = () => {
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;
      // Chaque point sort un peu de la trame : sans ça elle a l'air d'un
      // papier quadrillé.
      const jitter = spacing * 0.3;
      dots = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = offsetX + col * spacing + rand(-0.5, 0.5) * jitter;
          const y = offsetY + row * spacing + rand(-0.5, 0.5) * jitter;
          const r = radius * rand(0.6, 1.4);
          const opacity = rand(0.08, 0.2);
          dots.push({
            baseX: x,
            baseY: y,
            x,
            y,
            baseRadius: r,
            radius: r,
            baseOpacity: opacity,
            opacity,
            ease: rand(0.04, 0.12),
            push: rand(0.5, 2),
            phase: rand(0, Math.PI * 2),
            phaseSpeed: rand(0.0004, 0.0012),
            driftX: rand(0.8, 2.3),
            driftY: rand(0.6, 1.8)
          });
        }
      }
    };

    const paint = (dot: Dot) => {
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
      ctx.globalAlpha = dot.opacity;
      ctx.fill();
    };

    const drawStill = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      dots.forEach(paint);
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      const now = performance.now();
      for (const dot of dots) {
        dot.phase += dot.phaseSpeed;
        const restX = dot.baseX + Math.sin(dot.phase) * dot.driftX;
        const restY = dot.baseY + Math.cos(dot.phase * 0.7 + 1.3) * dot.driftY;
        const dx = restX - pointer.x;
        const dy = restY - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        let targetX = restX;
        let targetY = restY;
        let targetRadius = dot.baseRadius;
        let targetOpacity = dot.baseOpacity;
        if (distance < reach) {
          // Force au carré : nulle au bord du halo, franche en son centre.
          const force = (1 - distance / reach) ** 2;
          const angle = Math.atan2(dy, dx);
          targetX = restX + Math.cos(angle) * PUSH * dot.push * force;
          targetY = restY + Math.sin(angle) * PUSH * dot.push * force;
          targetRadius = dot.baseRadius + force * GROW * dot.push;
          targetOpacity = dot.baseOpacity + force * GLOW;
        }
        targetRadius *= 1 + Math.sin(now * 0.001 + dot.phase) * 0.08;

        // Chaque point rejoint sa cible à son propre rythme : c'est ce
        // décalage qui laisse une traînée derrière le curseur.
        dot.x += (targetX - dot.x) * dot.ease;
        dot.y += (targetY - dot.y) * dot.ease;
        dot.radius += (targetRadius - dot.radius) * dot.ease;
        dot.opacity += (targetOpacity - dot.opacity) * dot.ease;
        paint(dot);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduced || frame || document.hidden) return;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Sur téléphone, la barre d'adresse qui se replie change la hauteur à
      // chaque défilement. Tant que la trame couvre l'écran on la garde :
      // la retirer au sort ferait sauter tous les points.
      if (w === width && h <= height) return;
      width = w;
      height = h;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      seed();
      if (reduced) drawStill();
    };

    const onPointerMove = (event: PointerEvent) => {
      // Un doigt n'est pas un curseur : le halo resterait collé là où il s'est levé.
      if (event.pointerType !== 'mouse') return;
      pointer = { x: event.clientX, y: event.clientY };
    };
    const onPointerLeave = () => {
      pointer = { x: -1000, y: -1000 };
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    start();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  });
</script>

<!-- `-z-10` : sous tout le contenu, au-dessus du seul fond du `body`. Les
     conteneurs de page ne portent donc plus `bg-canvas`, qui le masquerait. -->
<canvas
  bind:this={canvas}
  data-dot-field
  aria-hidden="true"
  class="pointer-events-none fixed top-0 left-0 -z-10 text-white"
></canvas>
