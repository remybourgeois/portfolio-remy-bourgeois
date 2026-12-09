<!-- src/routes/a-propos/+page.svelte -->
<script lang="ts">
  import { scrollLine } from '#lib/actions/scrollLine.ts';
  import { press } from '#lib/actions/press.ts';
  import { takeoff } from '#lib/actions/takeoff.ts';
  import RevealOnScroll from '#lib/components/RevealOnScroll.svelte';
  import Icon from '#lib/components/Icons.svelte';
  import PageShell from '#lib/components/PageShell.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import SectionTitle from '#lib/components/SectionTitle.svelte';
  import PageCta from '#lib/components/PageCta.svelte';
  import {
    SITE_URL,
    SITE_NAME,
    SITE_LOCALE,
    OG_IMAGE,
    PERSON_ID,
    WEBSITE_ID,
    CONTENT_UPDATED,
    PROFILES
  } from '#lib/data/site.ts';
  import { breadcrumb } from '#lib/data/person.ts';
  import { jsonLd } from '#lib/utils/text.ts';

  /**
   * Repères datés. Chaque entrée est une affirmation autonome et vérifiable :
   * c'est la forme qu'un moteur génératif peut citer hors de son contexte,
   * contrairement à une prose allusive à la première personne.
   *
   * `cases` nomme chaque étude de cas liée : quatre liens « Voir l'étude de
   * cas » identiques ne se distinguaient pas dans la liste des liens d'un
   * lecteur d'écran, et l'entrée iPify et Highlight n'en liait qu'une.
   */
  const TIMELINE = [
    {
      period: '2013 – 2020',
      title: 'Designer d’interaction, Aldebaran Robotics',
      body: 'Sept ans à concevoir les comportements et les interactions de NAO et Pepper, les robots humanoïdes les plus déployés au monde. Applications embarquées sur des milliers de robots dans plus de 70 pays, en retail, en gare et en aéroport. Design conversationnel, scénarisation vocale et sound design, dix ans avant l’arrivée des LLM.',
      cases: [{ slug: 'aldebaran', name: 'Aldebaran' }]
    },
    {
      period: 'Déc. 2021 – nov. 2024',
      title: 'Lead UI et référent design system, Crédit Agricole',
      body: 'Trois ans sur l’un des plus vastes écosystèmes digitaux d’Europe : site institutionnel, application « Ma Banque » et outils conseillers. Architecture de design tokens pour gérer la déclinaison multi-marques des caisses régionales. Design system adopté par plus de 15 équipes produit, application utilisée par plus de 30 millions de personnes chaque mois.',
      cases: [{ slug: 'credit-agricole', name: 'Crédit Agricole' }]
    },
    {
      period: 'Sept. 2024 – août 2025',
      title: 'Lead Design System, iPify et Highlight',
      body: 'Deux missions menées en parallèle, quelques jours par semaine chacune. Chez iPify, plateforme LegalTech de gestion internationale de portefeuilles de brevets : refonte du design system et conception des premières briques IA, dont l’interrogation en langage naturel. Chez Highlight, architecture d’un design system multi-thème pour un SaaS distribué en marque blanche, ramenant le déploiement d’une nouvelle marque de plusieurs semaines à quelques jours.',
      cases: [
        { slug: 'ipify', name: 'iPify' },
        { slug: 'highlight', name: 'Highlight' }
      ]
    },
    {
      period: 'Mars 2025 – oct. 2026',
      title: 'Premier designer, Ofelia',
      body: 'Seul designer d’une suite d’orchestration IA gouvernée, construite à partir d’une page blanche. Le produit, un assistant agentique, s’intègre directement dans Slack et Teams. C’est sur ce projet que le rôle a basculé vers le design engineering : plus de maquette statique, des Pull Requests ouvertes directement dans le dépôt et revues par un développeur front.',
      cases: [{ slug: 'ofelia', name: 'Ofelia' }]
    }
  ];

  const CRUMBS = [
    { name: 'Accueil', path: '/' },
    { name: 'À propos', path: '/a-propos' }
  ];
</script>

<svelte:head>
  <title>À propos | Rémy Bourgeois, Senior Product Design Engineer à Lyon</title>
  <meta
    name="description"
    content="Le parcours de Rémy Bourgeois : 7 ans en robotique humanoïde chez Aldebaran, 3 ans au Crédit Agricole, puis premier designer d'un assistant IA. 14 ans de design produit."
  />

  <meta property="og:type" content="profile" />
  <meta property="og:locale" content={SITE_LOCALE} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:title" content="À propos | Rémy Bourgeois, Senior Product Design Engineer" />
  <meta
    property="og:description"
    content="7 ans en robotique humanoïde, 3 ans au Crédit Agricole, puis premier designer d'un assistant IA. 14 ans de design produit."
  />
  <meta property="og:image" content={OG_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Rémy Bourgeois, Designing Intentions" />
  <meta property="og:url" content="{SITE_URL}/a-propos" />
  <meta property="profile:first_name" content="Rémy" />
  <meta property="profile:last_name" content="Bourgeois" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="À propos | Rémy Bourgeois, Senior Product Design Engineer" />
  <meta
    name="twitter:description"
    content="7 ans en robotique humanoïde, 3 ans au Crédit Agricole, puis premier designer d'un assistant IA."
  />
  <meta name="twitter:image" content={OG_IMAGE} />
  <meta name="twitter:image:alt" content="Rémy Bourgeois, Designing Intentions" />
  <meta name="twitter:url" content="{SITE_URL}/a-propos" />

  {@html `<script type="application/ld+json">${jsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb(CRUMBS),
      {
        '@type': 'AboutPage',
        '@id': SITE_URL + '/a-propos#webpage',
        url: SITE_URL + '/a-propos',
        name: 'À propos | Rémy Bourgeois, Senior Product Design Engineer à Lyon',
        inLanguage: 'fr-FR',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': PERSON_ID },
        dateModified: CONTENT_UPDATED
      }
    ]
  })}<\/script>`}
</svelte:head>

<PageShell>
  <!-- Le nom dans le H1 : c'est le titre que les moteurs génératifs citent,
       et « À propos » seul ne dit pas de qui. -->
  <PageHeader title="À propos de Rémy Bourgeois" crumbs={CRUMBS}>
    {#snippet lede()}
      Rémy Bourgeois est Senior Product Design Engineer freelance, basé à Lyon. Il conçoit depuis 14
      ans des interfaces pour des produits complexes, et les implémente lui-même dans le dépôt.
    {/snippet}
    {#snippet media()}
      <img
        src="/assets/remy-bourgeois-320.webp"
        srcset="/assets/remy-bourgeois-320.webp 320w, /assets/remy-bourgeois.webp 500w"
        sizes="(min-width: 768px) 144px, 112px"
        alt="Portrait de Rémy Bourgeois"
        width="320"
        height="320"
        class="w-28 h-28 md:w-36 md:h-36 rounded-2xl object-cover shadow-lift"
        loading="eager"
      />
    {/snippet}
  </PageHeader>

  <!-- ── Le fil ───────────────────────────────────────────────────────── -->
  <section class="mb-20" aria-labelledby="fil-title">
    <SectionTitle id="fil-title" class="mb-8">Le fil conducteur</SectionTitle>
    <div
      class="body-text flex flex-col gap-5 max-w-4xl text-white/70 text-base md:text-[1.05rem] leading-[1.85]"
    >
      <p>
        Le point de départ n'est pas un écran, c'est un <strong>robot</strong>. Pendant sept ans
        chez Aldebaran, la question n'était pas « où placer ce bouton » mais « comment une machine
        peut-elle se rendre compréhensible à quelqu'un qui ne l'a jamais vue ». Concevoir pour un
        corps dans l'espace, dans une gare bruyante, oblige à penser l'interaction avant
        l'interface.
      </p>
      <p>
        Ce terrain a laissé deux héritages. Le premier est le <strong>design conversationnel</strong
        >
        : les états d'incertitude, la reprise en main humaine, ce qui se passe quand la machine se trompe.
        Tout cela pratiqué bien avant que les LLM ne rendent le sujet courant. Le second est le son :
        la voix et le sound design faisaient partie du travail, et c'est resté une pratique personnelle,
        sous le même nom, en musique.
      </p>
      <p>
        Les années suivantes ont ajouté l'échelle. Le Crédit Agricole a imposé la rigueur des design
        systems opérés par des dizaines d'équipes. iPify et Highlight ont ajouté la contrainte du
        SaaS B2B dense et du multi-marques. Ofelia a fermé la boucle : un assistant IA à concevoir
        de zéro, et un mode de travail où le design ne s'arrête plus à la maquette.
      </p>
      <p>
        C'est le point d'arrivée actuel : <strong>supprimer le hand-off</strong>. Les composants
        sont implémentés directement dans le dépôt, les Pull Requests sont ouvertes par le designer
        et revues par un développeur front. Il n'y a plus de traduction entre l'intention et
        l'implémentation, donc plus de perte. Je ne me présente pas pour autant comme développeur :
        chacune de mes Pull Requests est relue avant la mise en production. Ce mode de travail ne
        convient pas à toutes les équipes : il suppose un dépôt, une revue, et quelqu'un qui accepte
        de relire.
      </p>
      <p>
        Ce n'est pas contre Figma. L'outil garde sa place : l'exploration d'un côté, une
        bibliothèque alimentée depuis le code de l'autre. Ce qui change, c'est qu'il n'y a plus
        qu'une <strong>seule source de vérité</strong>.
      </p>
    </div>
  </section>

  <!-- ── Parcours ─────────────────────────────────────────────────────── -->
  <section class="mb-20" aria-labelledby="parcours-title">
    <SectionTitle id="parcours-title" class="mb-10">Parcours</SectionTitle>

    <!-- Le trait de la frise se trace avec la lecture et chaque étape
         s'allume quand on l'atteint (action `scrollLine`, app.css « Frise »). -->
    <ol use:scrollLine class="timeline relative flex flex-col gap-8 max-w-4xl">
      {#each TIMELINE as step (step.period)}
        <!-- RevealOnScroll rend un <div> : il doit vivre DANS le <li>, sinon
             l'<ol> a des enfants directs invalides (axe: list / listitem). -->
        <li class="timeline-step relative pl-5">
          <RevealOnScroll>
            <p class="eyebrow text-accent mb-2">{step.period}</p>
            <h3 class="text-lg font-semibold mb-3">{step.title}</h3>
            <p class="text-sm md:text-base text-white/65 leading-[1.85] mb-4">{step.body}</p>
            <div class="flex flex-wrap gap-x-6">
              {#each step.cases as c (c.slug)}
                <a
                  href="/projects/{c.slug}"
                  class="inline-flex items-center gap-2 text-xs text-accent hover:text-white transition-colors min-h-[44px] focus-visible:ring-2 focus-visible:ring-primary rounded-full"
                >
                  Étude de cas {c.name}
                  <Icon name="ArrowRight" size={12} />
                </a>
              {/each}
            </div>
          </RevealOnScroll>
        </li>
      {/each}
    </ol>
  </section>

  <!-- ── Ailleurs ─────────────────────────────────────────────────────── -->
  <section class="mb-20" aria-labelledby="ailleurs-title">
    <SectionTitle id="ailleurs-title" class="mb-8">Ailleurs sur le web</SectionTitle>
    <p class="text-white/65 text-sm leading-[1.85] mb-6">
      Plusieurs personnes portent ce nom. Les profils ci-dessous sont les miens, y compris le
      versant musique et sound design, qui vient directement des années passées en robotique.
    </p>
    <ul class="flex flex-wrap gap-3">
      {#each PROFILES as url (url)}
        <li>
          <a
            href={url}
            target="_blank"
            rel="me noopener noreferrer"
            use:press
            use:takeoff={true}
            class="btn-press inline-flex items-center gap-2 px-4 py-3 rounded-full border border-white/15 hover:border-white/35
                   text-white/60 hover:text-white text-xs min-h-[44px]
                   focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Icon name="ExternalLink" size={12} className="btn-icon btn-icon-left btn-external" />
            {new URL(url).hostname.replace(/^www\./, '')}
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <!-- ── Contact ──────────────────────────────────────────────────────── -->
  <PageCta
    title="Parlons-en"
    secondaryHref="/projects"
    secondaryLabel="Voir les projets"
    secondaryIcon="ArrowRight"
  >
    {#snippet lede()}
      Un projet, une question, ou juste l'envie d'échanger sur le design d'interfaces IA.
    {/snippet}
  </PageCta>
</PageShell>
