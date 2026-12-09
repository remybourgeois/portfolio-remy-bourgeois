// src/lib/actions/takeoff.ts

/** Durée du vol : recul, départ, puis retour de l'enveloppe (app.css, « Bouton »). */
const FLIGHT = 1100;

/**
 * Fait partir l'icône d'un bouton au clic, en posant `data-fly` le temps du
 * vol. La mise en forme est dans app.css : chaque icône a son départ (l'avion
 * de « M'écrire », la flèche, le lien externe, LinkedIn), et revient à l'état
 * où est le bouton à ce moment-là, survolé ou non.
 *
 * Le clic n'est pas retenu : le lien s'ouvre pendant que l'icône part.
 */
export function takeoff(node: HTMLElement, enabled: boolean) {
  if (!enabled) return;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const click = () => {
    // Retirer puis remettre l'attribut rejoue l'animation sur un second clic.
    node.removeAttribute('data-fly');
    void node.offsetWidth;
    node.setAttribute('data-fly', '');
    clearTimeout(timer);
    timer = setTimeout(() => node.removeAttribute('data-fly'), FLIGHT);
  };

  node.addEventListener('click', click);

  return {
    destroy() {
      clearTimeout(timer);
      node.removeEventListener('click', click);
    }
  };
}
