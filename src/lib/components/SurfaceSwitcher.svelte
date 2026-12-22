<!-- src/lib/components/SurfaceSwitcher.svelte — PROTOTYPE, à ne pas merger. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import '../../proto-surfaces.css';

  /**
   * Barre de comparaison des fonds de blocs. Le choix s'écrit dans
   * `data-surface` sur <html>, se lit dans `?surface=a|b|c` et se garde le
   * temps de la visite.
   */
  const OPTIONS = [
    { id: '', label: 'Actuel' },
    { id: 'a', label: 'A · Liquid glass' },
    { id: 'b', label: 'B · Surface mate' },
    { id: 'c', label: 'C · Halo curseur' }
  ];
  const CARDS = '.bg-white\\/5.border:not(.rounded-full), .bg-primary\\/\\[0\\.07\\]';

  let current = $state('');

  function pick(id: string) {
    current = id;
    if (id) document.documentElement.dataset.surface = id;
    else delete document.documentElement.dataset.surface;
    sessionStorage.setItem('proto-surface', id);
  }

  onMount(() => {
    const asked = new URLSearchParams(location.search).get('surface');
    pick(asked ?? sessionStorage.getItem('proto-surface') ?? 'c');

    // Variante C : chaque bloc reçoit la position du curseur dans son repère.
    const onMove = (event: PointerEvent) => {
      if (current !== 'c' || event.pointerType !== 'mouse') return;
      for (const card of document.querySelectorAll<HTMLElement>(CARDS)) {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  });
</script>

<div
  role="group"
  aria-label="Prototype : fond des blocs"
  class="fixed bottom-4 left-1/2 z-[9000] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full border border-white/20 bg-canvas/90 p-1 text-sm text-white backdrop-blur-md"
>
  {#each OPTIONS as option (option.id)}
    <button
      type="button"
      aria-pressed={current === option.id}
      onclick={() => pick(option.id)}
      class="rounded-full px-3 py-2 whitespace-nowrap transition-colors {current === option.id
        ? 'bg-primary-strong text-white'
        : 'text-white/70 hover:text-white'}"
    >
      {option.label}
    </button>
  {/each}
</div>
