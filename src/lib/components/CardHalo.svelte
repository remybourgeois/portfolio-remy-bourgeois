<!-- src/lib/components/CardHalo.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';

  /**
   * Donne à chaque carte (`card-surface`, app.css) la position du curseur
   * dans son propre repère : c'est elle qui place la lueur et l'éclat de la
   * bordure. Aucun rendu, un seul écouteur pour toute la page.
   *
   * - Souris seulement : au toucher il n'y a pas de curseur à suivre.
   * - Mouvement réduit : rien n'est écouté, les cartes gardent leur filet.
   * - Une image au plus par rafraîchissement, et seules les cartes à portée
   *   du curseur sont touchées.
   * - Le défilement compte aussi : la carte bouge sous un curseur immobile.
   */

  // Portée de la lueur : au-delà, la carte n'a rien à afficher.
  const REACH = 420;

  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let x = 0;
    let y = 0;
    let inside = false;
    let frame = 0;
    // Les cartes qui portent une position, pour ne rendre la main qu'à elles.
    let lit: HTMLElement[] = [];

    const clear = (card: HTMLElement) => {
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    };

    const update = () => {
      frame = 0;
      const next: HTMLElement[] = [];
      if (inside) {
        for (const card of document.querySelectorAll<HTMLElement>('.card-surface')) {
          const box = card.getBoundingClientRect();
          const near =
            x > box.left - REACH &&
            x < box.right + REACH &&
            y > box.top - REACH &&
            y < box.bottom + REACH;
          if (!near) continue;
          card.style.setProperty('--mx', `${x - box.left}px`);
          card.style.setProperty('--my', `${y - box.top}px`);
          next.push(card);
        }
      }
      for (const card of lit) if (!next.includes(card)) clear(card);
      lit = next;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      inside = true;
      schedule();
    };
    const onLeave = () => {
      inside = false;
      schedule();
    };
    const onScroll = () => {
      if (inside) schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      for (const card of lit) clear(card);
    };
  });
</script>
