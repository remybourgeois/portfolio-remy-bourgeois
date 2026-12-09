<!-- src/lib/components/Button.svelte -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { press } from '#lib/actions/press.ts';
  import { takeoff } from '#lib/actions/takeoff.ts';
  import Icon from '#lib/components/Icons.svelte';
  import type { IconName } from '#lib/components/Icons.svelte';

  /**
   * Le bouton du site, sous ses deux formes : pilule pleine pour l'action
   * principale d'un bloc, pilule à bordure pour la suite logique. Il était
   * recopié dans cinq fichiers avec trois tailles différentes : la forme est
   * maintenant décidée ici, l'appelant ne choisit que le rôle et la taille.
   *
   * Avec `href` il rend un lien, sinon un `<button type="button">`. Un lien
   * externe reçoit `target` et `rel` tout seul.
   *
   * L'enveloppe (`iconLeft="Mail"`) devient un avion en papier au survol et au
   * focus clavier : les deux dessins sont empilés dans la même case, la mise
   * en forme est dans app.css (« Bouton », `btn-morph`). Au clic, l'avion
   * recule puis file en laissant un trait derrière lui (`takeoff`) ; un
   * avion revient si le pointeur est encore là, l'enveloppe sinon.
   *
   * Les autres icônes ont elles aussi un geste au survol et un départ au clic :
   * la flèche s'allonge puis file, la flèche du lien externe sort de son cadre,
   * le point du « in » de LinkedIn saute. Voir `gestures` plus bas.
   */
  let {
    href,
    variant = 'primary',
    size = 'md',
    iconLeft,
    iconRight,
    external = false,
    glow = false,
    onclick,
    class: className = '',
    children
  }: {
    href?: string;
    variant?: 'primary' | 'secondary';
    size?: 'md' | 'sm';
    iconLeft?: IconName;
    iconRight?: IconName;
    external?: boolean;
    /** Halo violet et reflet qui traverse au survol : pour l'action unique d'une page. */
    glow?: boolean;
    onclick?: () => void;
    class?: string;
    children: Snippet;
  } = $props();

  const base =
    'btn-press inline-flex items-center justify-center gap-3 rounded-full font-medium focus:outline-none focus-visible:ring-2';
  const sizes = { md: 'px-6 sm:px-8 py-4 text-base', sm: 'px-5 py-3 text-sm' };
  const variants = {
    primary: 'bg-primary-strong text-white hover:bg-primary-hover focus-visible:ring-white',
    secondary:
      'border border-white/20 text-white/70 hover:text-white hover:border-white/40 focus-visible:ring-primary'
  };
  const glowing = 'btn-shine shadow-glow-primary hover:shadow-glow-card';
  const classes = $derived(
    `${base} ${sizes[size]} ${variants[variant]} ${glow ? glowing : ''} ${className}`
  );
  const iconSize = $derived(size === 'sm' ? 14 : 16);

  /* Chaque icône a son propre geste au survol et au clic (app.css, « Bouton »).
     Une icône absente de cette table garde le mouvement commun. */
  const gestures: Partial<Record<IconName, string>> = {
    ArrowRight: 'btn-arrow',
    ExternalLink: 'btn-external',
    Linkedin: 'btn-linkedin'
  };
  const gesture = (name: IconName) => gestures[name] ?? '';
  const flies = $derived(Boolean(iconLeft || iconRight));
</script>

{#snippet content()}
  {#if iconLeft === 'Mail'}
    <span class="btn-icon btn-icon-left btn-morph flex-shrink-0">
      <Icon name="Mail" size={iconSize} className="btn-morph-from" />
      <Icon name="Send" size={iconSize} className="btn-morph-to" />
      <!-- Le trait que l'avion laisse en partant : il dépasse de la case. -->
      <svg
        class="btn-morph-trail"
        aria-hidden="true"
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      >
        <path pathLength="1" d="M4 20 32 -8" />
      </svg>
    </span>
  {:else if iconLeft}
    <Icon
      name={iconLeft}
      size={iconSize}
      className="btn-icon btn-icon-left {gesture(iconLeft)} flex-shrink-0"
    />
  {/if}
  {@render children()}
  {#if iconRight}
    <Icon
      name={iconRight}
      size={iconSize}
      className="btn-icon btn-icon-right {gesture(iconRight)} flex-shrink-0"
    />
  {/if}
{/snippet}

{#if href}
  <a
    {href}
    target={external ? '_blank' : undefined}
    rel={external ? 'noopener noreferrer' : undefined}
    class={classes}
    use:press
    use:takeoff={flies}
  >
    {@render content()}
  </a>
{:else}
  <button type="button" {onclick} class={classes} use:press use:takeoff={flies}>
    {@render content()}
  </button>
{/if}
