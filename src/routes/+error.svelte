<!-- src/routes/+error.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import Button from '#lib/components/Button.svelte';
  import Icon from '#lib/components/Icons.svelte';

  const status = $derived(page.status);
  const isNotFound = $derived(status === 404);
  const digits = $derived(String(status).split(''));
  /** Le chiffre du milieu : l'avion le traverse et le fait vaciller. */
  const middle = $derived(Math.floor(digits.length / 2));

  /** 96 px par pouce : de quoi convertir le trajet de l'avion en mètres. */
  const PX_PER_M = 3780;

  let stage: HTMLElement | undefined = $state();
  let plane: HTMLElement | undefined = $state();
  let trail: SVGPolylineElement | undefined = $state();
  let hole: HTMLElement | undefined = $state();

  let flying = $state(false);
  let bumped = $state(false);
  let metres = $state(0);
  const distance = $derived(
    metres.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  );

  /* L'avion en papier du bouton « M'écrire » cherche la page. Il poursuit un
     point qui décrit un huit autour du chiffre du milieu, avec de l'élan : il
     déborde dans les virages au lieu de suivre la courbe au cordeau. Il ne
     réagit pas à la souris. Rien ne tourne en mouvement réduit : la page reste
     une page d'erreur ordinaire. */
  onMount(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!stage || !plane || !trail) return;
    const stageEl = stage;
    const planeEl = plane;
    const trailEl = trail;
    flying = true;

    let raf = 0;
    let bumpTimer: ReturnType<typeof setTimeout> | undefined;
    let x = -60;
    let y = stageEl.clientHeight * 0.3;
    let vx = 6;
    let vy = 0;
    let angle = 45;
    let t = 0;
    let travelled = 0;
    let shownAt = 0;
    let bumpedAt = 0;
    const points: number[] = [];

    const frame = (now: number) => {
      const s = stageEl.getBoundingClientRect();
      const h = hole?.getBoundingClientRect();
      const cx = h ? h.left - s.left + h.width / 2 : s.width / 2;
      const cy = h ? h.top - s.top + h.height / 2 : s.height / 3;

      t += 0.022;
      const tx = cx + Math.cos(t) * (h ? h.width * 1.7 : 180);
      const ty = cy + Math.sin(t * 2) * (h ? h.height * 0.4 : 80);

      vx = (vx + (tx - x) * 0.012) * 0.94;
      vy = (vy + (ty - y) * 0.012) * 0.94;
      x += vx;
      y += vy;
      const speed = Math.hypot(vx, vy);
      travelled += speed;
      if (speed > 0.4) angle = (Math.atan2(vy, vx) * 180) / Math.PI + 45;
      planeEl.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;

      points.push(Math.round(x), Math.round(y));
      if (points.length > 90) points.splice(0, 2);
      trailEl.setAttribute('points', points.join(' '));

      if (now - shownAt > 250) {
        metres = travelled / PX_PER_M;
        shownAt = now;
      }
      if (h && speed > 2 && now - bumpedAt > 1400) {
        const px = x + s.left;
        const py = y + s.top;
        if (px > h.left && px < h.right && py > h.top + h.height * 0.2 && py < h.bottom) {
          bumpedAt = now;
          bumped = true;
          clearTimeout(bumpTimer);
          bumpTimer = setTimeout(() => (bumped = false), 800);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(bumpTimer);
    };
  });
</script>

<svelte:head>
  <title>{isNotFound ? 'Page introuvable' : 'Erreur'} | Rémy Bourgeois</title>
  <meta name="robots" content="noindex, follow" />
</svelte:head>

<main
  id="main-content"
  bind:this={stage}
  class="relative isolate overflow-hidden min-h-svh bg-canvas text-white flex items-center justify-center px-6 pt-32 pb-24"
>
  <!-- L'avion et son sillage : décor pur, hors du flux et hors de l'arbre
       d'accessibilité. Ils ne captent aucun clic. -->
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 z-10 text-accent transition-opacity duration-500"
    class:opacity-0={!flying}
  >
    <svg class="absolute inset-0 size-full overflow-visible" fill="none">
      <polyline
        bind:this={trail}
        class="sillage"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <div bind:this={plane} class="absolute top-0 left-0 -m-3.5 will-change-transform">
      <Icon name="Send" size={28} />
    </div>
  </div>

  <div class="w-full max-w-2xl text-center flex flex-col items-center">
    <!-- Même ouverture en cascade que le reste du site (app.css,
         « Ouverture de page »). Les chiffres sont un dessin : le titre dit
         la même chose en toutes lettres. -->
    <p aria-hidden="true" class="chiffres load-step [--load-rank:0] font-semibold select-none">
      {#each digits as digit, i (i)}
        {#if i === middle}
          <span bind:this={hole} class="inline-block" class:vacille={bumped}>{digit}</span>
        {:else}
          <span class="inline-block">{digit}</span>
        {/if}
      {/each}
    </p>

    <h1
      class="load-step [--load-rank:1] mt-2 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-balance"
    >
      {isNotFound ? 'Cette page s’est envolée' : 'Quelque chose a mal tourné'}
    </h1>

    <p
      class="load-step [--load-rank:2] mt-6 text-white/70 text-base leading-relaxed max-w-md md:max-w-none md:whitespace-nowrap"
    >
      {#if isNotFound}
        L’adresse est fausse, ou le lien a vieilli. Les projets, eux, n’ont pas bougé.
      {:else}
        {page.error?.message ?? 'Une erreur inattendue est survenue.'}
      {/if}
    </p>

    <!-- Hauteur réservée : la ligne n'apparaît qu'une fois l'avion lancé, et
         ne doit pas pousser les boutons. Elle tient toujours sur une seule
         ligne : sous 640 px, une version courte remplace la phrase entière. -->
    <p
      aria-hidden="true"
      class="mt-3 min-h-6 whitespace-nowrap text-sm text-white/60 tabular-nums transition-opacity duration-500"
      class:opacity-0={!flying}
    >
      {#if isNotFound}
        <span class="sm:hidden">L’avion a déjà parcouru {distance} m. Sans résultat.</span>
        <span class="hidden sm:inline">
          L’avion en papier a déjà parcouru {distance} m à sa recherche. Sans résultat.
        </span>
      {:else}
        <span class="sm:hidden">L’avion a déjà parcouru {distance} m. Sans réparer.</span>
        <span class="hidden sm:inline">
          L’avion en papier a déjà parcouru {distance} m. Il ne sait pas réparer ça non plus.
        </span>
      {/if}
    </p>

    <div
      class="load-step [--load-rank:3] mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center"
    >
      <Button href="/" glow>Retour au portfolio</Button>
      <Button href="/projects" variant="secondary" iconRight="ArrowRight">Voir les projets</Button>
    </div>
  </div>
</main>

<style>
  /* Les chiffres sont tracés au contour, dans la couleur principale : assez
     grands pour porter la page, assez légers pour laisser passer l'avion. */
  .chiffres {
    font-size: clamp(7rem, 34vw, 18rem);
    line-height: 0.9;
    letter-spacing: -0.04em;
    color: transparent;
    -webkit-text-stroke: 1.5px var(--color-primary);
  }
  .sillage {
    stroke-dasharray: 2 7;
    opacity: 0.55;
  }
  .vacille {
    animation: vacille 0.8s var(--ease-spring);
  }
  @keyframes vacille {
    0% {
      transform: rotate(0deg);
    }
    18% {
      transform: rotate(13deg) translateY(-2%);
    }
    100% {
      transform: rotate(0deg);
    }
  }
</style>
