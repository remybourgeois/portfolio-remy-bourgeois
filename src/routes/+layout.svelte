<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import '../app.css';
  import '@fontsource-variable/dm-sans'; // DM Sans auto-hébergée (plus de Google Fonts)
  import Nav from '#lib/components/Nav.svelte';
  import SiteFooter from '#lib/components/SiteFooter.svelte';
  import DotField from '#lib/components/DotField.svelte';
  import CardHalo from '#lib/components/CardHalo.svelte';
  import { audioStore } from '#lib/stores/audio.ts';
  import { browser } from '$app/env';
  import { onNavigate } from '$app/navigation';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { SITE_URL } from '#lib/data/site.ts';

  let { children } = $props();
  const isIntro = $derived(page.url.pathname === '/intro');

  onMount(() => {
    if (!browser) return;
    // Unlock AudioContext on first interaction — wakeUp() is now safe on non-intro pages
    // because it checks engine.bgmActive before attempting to resume BGM.
    const unlock = () => {
      audioStore.engine?.init();
      audioStore.engine?.wakeUp();
    };
    window.addEventListener('touchstart', unlock, { once: true });
    window.addEventListener('click', unlock, { once: true });

    const onVisibility = () => {
      if (document.hidden) audioStore.engine?.suspendForVisibility();
      else audioStore.engine?.resumeFromVisibility(); // checks bgmActive internally
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  });

  // View Transitions API + BGM shutdown when leaving the intro
  onNavigate((navigation) => {
    if (navigation.shallow && navigation.type === 'goto') return;

    // Cut BGM as soon as we leave the intro page (/intro)
    if (navigation.from?.url.pathname === '/intro') {
      audioStore.engine?.disableBGM();
    }

    const conn = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
    const slow = conn?.effectiveType === '2g';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || slow || reduced) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<svelte:head>
  <meta name="author" content="Rémy Bourgeois" />
  <link rel="canonical" href="{SITE_URL}{page.url.pathname}" />
</svelte:head>

<!-- Skip link : sur l'intro (pas de #main-content) on saute directement au portfolio -->
<a
  href={isIntro ? '/' : '#main-content'}
  class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999]
         focus:px-4 focus:py-2 focus:rounded-full focus:bg-primary focus:text-white
         focus:text-sm focus:font-medium focus:outline-none"
>
  {isIntro ? 'Accéder au portfolio' : 'Passer au contenu'}
</a>
<!-- Fond en trame de points et halo des cartes, partout sauf sur l'intro qui
     a sa scène WebGL. -->
{#if !isIntro}
  <DotField />
  <CardHalo />
{/if}
<Nav />
{@render children()}
{#if !isIntro}
  <SiteFooter />
{/if}
