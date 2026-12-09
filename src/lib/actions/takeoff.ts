// src/lib/actions/takeoff.ts

/** Durée du vol : recul, départ, puis retour de l'enveloppe (app.css, « Bouton »). */
const FLIGHT = 1100;

/**
 * Fait décoller l'avion du bouton « M'écrire » au clic. Pose `data-fly` le
 * temps du vol, et `data-flown` jusqu'à ce que le pointeur ou le focus s'en
 * aille : tant qu'il est là, le survol ne remet pas l'avion, l'enveloppe
 * revenue reste une enveloppe. La mise en forme est dans app.css.
 *
 * Le clic n'est pas retenu : le lien `mailto:` s'ouvre pendant que l'avion part.
 */
export function takeoff(node: HTMLElement, enabled: boolean) {
  if (!enabled) return;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const click = () => {
    // Retirer puis remettre l'attribut rejoue l'animation sur un second clic.
    node.removeAttribute('data-fly');
    void node.offsetWidth;
    node.setAttribute('data-fly', '');
    node.setAttribute('data-flown', '');
    clearTimeout(timer);
    timer = setTimeout(() => node.removeAttribute('data-fly'), FLIGHT);
  };
  const leave = () => node.removeAttribute('data-flown');

  node.addEventListener('click', click);
  node.addEventListener('pointerleave', leave);
  node.addEventListener('blur', leave);

  return {
    destroy() {
      clearTimeout(timer);
      node.removeEventListener('click', click);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('blur', leave);
    }
  };
}
