import { StepTemplate } from '../lib/types';

/** Situations particulières, communes à tous les pays (précisions par pays dans les overrides). */
export const SITUATION_STEPS: StepTemplate[] = [
  {
    key: 'interruptions',
    phase: 'situations',
    title: 'Interrompre, suspendre, prolonger ou arrêter la thèse',
    summary: 'Connaître les possibilités en cas de maladie, de naissance, de difficulté personnelle ou de retard, et les démarches à faire à temps.',
    timing: 'Dès qu’une interruption ou un retard se profile',
    details:
      'Une thèse n’est pas toujours linéaire : maladie, grossesse et naissance, charge familiale, difficultés financières ou retard de la recherche peuvent imposer de s’arrêter ou d’allonger la durée. La plupart des établissements prévoient des solutions, à condition de faire la demande à temps et par écrit.\n\n' +
      'On distingue en général : la suspension ou césure (arrêt temporaire, souvent d’une durée limitée, pendant lequel la durée de thèse ne court pas), les congés (maladie, maternité, paternité, parental), qui peuvent ouvrir droit à une prolongation, la prolongation pour retard (accordée à titre dérogatoire, souvent par année), et l’abandon définitif.\n\n' +
      'Une interruption a des conséquences sur le financement (contrat, bourse), le titre de séjour pour les étudiants étrangers, la couverture sociale et parfois l’accès au laboratoire. Vérifie chacune avant de décider.\n\n' +
      'Abandonner n’est pas un échec personnel : si tu l’envisages, parles-en d’abord à une personne de confiance extérieure à ton encadrement (référent de l’ED, comité de suivi, service de santé), puis fais les démarches pour partir dans de bonnes conditions (attestation des années effectuées, valorisation des compétences acquises).',
    tasks: [
      { key: 't1', title: 'Lire les règles de mon établissement sur la suspension, les congés et la prolongation', details: 'Cherche dans le règlement de l’ED ou de la faculté des études supérieures et note les points clés ci-dessous.' },
      { key: 't2', title: 'En informer mon directeur et l’école doctorale le plus tôt possible', details: 'Une demande faite après coup est souvent refusée ; écris un courriel factuel en indiquant la période et la raison (sans détails médicaux).' },
      { key: 't3', title: 'Rassembler les justificatifs (certificat médical, acte de naissance, attestation…)' },
      { key: 't4', title: 'Vérifier l’impact sur mon financement, ma couverture sociale et mon titre de séjour', details: 'Contacte le gestionnaire de ton contrat ou de ta bourse, et le service des étudiants internationaux si tu as un visa.' },
      { key: 't5', title: 'Déposer la demande officielle et garder la décision écrite' },
      { key: 't6', title: 'Mettre à jour mon calendrier et les échéances de l’app à mon retour' },
    ],
    deliverables: ['Décision écrite de l’établissement (suspension, prolongation ou abandon)'],
    pitfalls: ['Arrêter de travailler sans démarche officielle : la durée continue de courir.', 'Oublier de prévenir le financeur ou l’administration du titre de séjour.'],
  },
  {
    key: 'conflit',
    phase: 'situations',
    title: 'Gérer un conflit avec l’encadrement ou changer de directeur',
    summary: 'Désamorcer un désaccord, puis, si nécessaire, demander une médiation ou un changement d’encadrant selon les procédures prévues.',
    timing: 'Dès que la relation se dégrade',
    details:
      'Les désaccords sur le sujet, le rythme, la qualité du travail, l’ordre des auteurs ou la disponibilité sont fréquents. Les traiter tôt, par écrit et calmement, évite qu’ils deviennent bloquants.\n\n' +
      'Étapes habituelles : 1) en parler directement avec ton directeur, avec des faits précis et des propositions ; 2) solliciter un tiers neutre (co-encadrant, comité de suivi, directeur du laboratoire) ; 3) saisir la direction de l’école doctorale ou du programme, qui peut organiser une médiation ; 4) en dernier recours, demander un changement de directeur, que l’établissement doit autoriser.\n\n' +
      'Le harcèlement moral ou sexuel, les discriminations et les violences ne relèvent pas d’un simple désaccord : chaque établissement a un dispositif de signalement et d’accompagnement. Tu peux le saisir directement, sans passer par ton encadrement.\n\n' +
      'Tout au long, garde une trace écrite : comptes rendus de réunion, courriels, dates. Le Journal de l’app peut servir à cela.',
    tasks: [
      { key: 't1', title: 'Décrire le problème par écrit : faits, dates, conséquences, ce que je souhaite', details: 'Distingue les faits (« pas de retour sur le chapitre 2 depuis 3 mois ») des interprétations.' },
      { key: 't2', title: 'Demander une réunion dédiée avec mon directeur', details: 'Propose des solutions concrètes : délai de relecture, réunion régulière, répartition avec le co-encadrant.' },
      { key: 't3', title: 'Si rien ne change, solliciter un tiers (co-encadrant, comité de suivi, directeur du laboratoire)' },
      { key: 't4', title: 'Saisir la direction de l’école doctorale ou du programme et demander une médiation' },
      { key: 't5', title: 'En cas de harcèlement ou de discrimination, contacter le dispositif de signalement de l’établissement', details: 'Cherche « cellule d’écoute », « signalement des violences » ou « ombudsman » sur le site de l’établissement.' },
      { key: 't6', title: 'Si nécessaire, identifier un nouveau directeur et déposer la demande de changement', details: 'Prépare un point d’étape écrit de ton travail et un accord sur la réutilisation de tes données et résultats.' },
    ],
    deliverables: ['Traces écrites des échanges', 'Décision de médiation ou de changement de directeur'],
    tips: ['Reste factuel et centré sur la thèse ; c’est la meilleure protection.'],
  },
  {
    key: 'these-articles',
    phase: 'situations',
    title: 'Rédiger une thèse par articles',
    summary: 'Construire le manuscrit à partir d’articles publiés ou soumis, si ton établissement l’autorise.',
    timing: 'À décider en année 1 ou 2',
    details:
      'Dans une thèse par articles (ou « sur travaux »), plusieurs articles scientifiques constituent le cœur du manuscrit. Ils sont encadrés par une introduction générale, une revue de littérature et une méthodologie communes, des transitions entre articles, et une discussion et conclusion générales qui montrent la cohérence de l’ensemble.\n\n' +
      'Les règles varient fortement : nombre minimal d’articles, statut exigé (publié, accepté ou soumis), rang d’auteur (souvent premier auteur), autorisation des co-auteurs, droits de reproduction accordés par l’éditeur. Ce format est courant au Canada, notamment au Québec ; en France et à Madagascar, il dépend de l’école doctorale.\n\n' +
      'Avantage : les publications avancent en même temps que la thèse. Risque : un manuscrit morcelé ; les parties communes doivent démontrer l’unité du travail.',
    tasks: [
      { key: 't1', title: 'Vérifier que mon établissement autorise ce format et noter ses conditions' },
      { key: 't2', title: 'Décider du format avec l’encadrement et planifier les articles (sujet, revue, échéance)' },
      { key: 't3', title: 'Obtenir l’accord écrit des co-auteurs pour inclure chaque article', details: 'Certains établissements fournissent un formulaire précisant ta contribution à chaque article.' },
      { key: 't4', title: 'Vérifier les droits de reproduction auprès de chaque éditeur', details: 'La politique est en général sur le site de la revue ou dans Sherpa Romeo ; garde la preuve.' },
      { key: 't5', title: 'Rédiger l’introduction générale, les transitions et la conclusion générale' },
      { key: 't6', title: 'Harmoniser la présentation (numérotation, références, figures)' },
    ],
    deliverables: ['Articles inclus', 'Autorisations des co-auteurs et des éditeurs', 'Parties communes rédigées'],
  },
  {
    key: 'doctorat-salarie',
    phase: 'situations',
    title: 'Faire sa thèse en travaillant ou à temps partiel',
    summary: 'Concilier activité professionnelle et doctorat, avec une durée et une organisation adaptées.',
    timing: 'Dès l’inscription',
    details:
      'Beaucoup de doctorants préparent leur thèse en parallèle d’un emploi (enseignant, cadre, fonctionnaire, consultant), en particulier sans financement dédié. C’est possible, mais la durée s’allonge et le risque d’abandon augmente si l’organisation n’est pas pensée dès le départ.\n\n' +
      'Points clés : obtenir l’accord de l’établissement pour une durée plus longue (temps partiel), négocier avec l’employeur du temps dédié (aménagement d’horaires, congé de formation ou de recherche), choisir un sujet compatible avec ton activité ou qui s’appuie sur elle, et protéger des plages de travail régulières.\n\n' +
      'Si la thèse porte sur ton employeur ou utilise ses données, clarifie par écrit les questions de confidentialité et d’autorisation (voir l’étape sur la propriété intellectuelle).',
    tasks: [
      { key: 't1', title: 'Vérifier les règles de mon établissement pour une thèse à temps partiel (durée maximale, conditions)' },
      { key: 't2', title: 'Informer mon employeur et négocier des aménagements', details: 'Demande des jours de recherche, un aménagement d’horaires ou un congé de formation selon ton statut.' },
      { key: 't3', title: 'Fixer un volume hebdomadaire réaliste et le bloquer dans l’agenda', details: 'Par exemple deux demi-journées par semaine et une semaine pleine par trimestre.' },
      { key: 't4', title: 'Adapter le calendrier de thèse en conséquence' },
      { key: 't5', title: 'Clarifier par écrit l’utilisation éventuelle des données de mon employeur' },
    ],
    deliverables: ['Accord de l’établissement sur la durée', 'Aménagements convenus avec l’employeur'],
    pitfalls: ['Ne travailler sur la thèse que « quand il reste du temps ».'],
  },
  {
    key: 'bien-etre',
    phase: 'situations',
    title: 'Préserver sa santé et son bien-être',
    summary: 'Prévenir l’épuisement, repérer les signaux d’alerte et savoir où trouver de l’aide.',
    timing: 'Tout au long de la thèse',
    details:
      'Le doctorat est long, souvent solitaire et incertain. Stress, isolement, sentiment de ne pas être à la hauteur (« syndrome de l’imposteur ») et épuisement sont fréquents ; ils ne sont pas un signe de faiblesse et se traitent mieux quand on agit tôt.\n\n' +
      'Signaux d’alerte : troubles du sommeil durables, perte d’intérêt, irritabilité, isolement, sentiment d’être dépassé en permanence, idées noires. Si tu les reconnais pendant plus de deux semaines, consulte un professionnel de santé.\n\n' +
      'Protections utiles : des horaires et des congés réels, une activité physique, des liens avec d’autres doctorants (associations, groupes d’écriture), des objectifs hebdomadaires réalistes, et un suivi régulier avec l’encadrement pour éviter de rester bloqué seul.\n\n' +
      'Si tu as des pensées suicidaires ou si tu es en danger, contacte immédiatement les urgences ou une ligne d’écoute : en France le 3114 (numéro national de prévention du suicide, gratuit, 24 h/24) ; au Canada le 9-8-8 (appel ou texto) ; à Madagascar, les urgences, un médecin ou le service de santé de l’université.',
    tasks: [
      { key: 't1', title: 'Repérer le service de santé et d’accompagnement psychologique de mon établissement', details: 'Note le contact dans « Mes notes » pour l’avoir sous la main.' },
      { key: 't2', title: 'Fixer des horaires de travail et des congés, et les respecter' },
      { key: 't3', title: 'Rejoindre une association ou un groupe de doctorants', details: 'Groupes d’écriture, associations de doctorants, réseaux en ligne : le soutien des pairs est l’un des meilleurs protecteurs.' },
      { key: 't4', title: 'Faire un point mensuel sur mon état (sommeil, énergie, motivation) dans le Journal' },
      { key: 't5', title: 'Parler de mes difficultés à une personne de confiance dès qu’elles durent' },
    ],
    resources: ['France : 3114 (prévention du suicide)', 'Canada : 9-8-8 (crise et prévention du suicide)', 'Service de santé de ton université'],
  },
  {
    key: 'propriete-intellectuelle',
    phase: 'situations',
    title: 'Gérer confidentialité et propriété intellectuelle',
    summary: 'Savoir à qui appartiennent tes résultats, ce que tu peux publier, et comment protéger une thèse confidentielle.',
    timing: 'Dès l’inscription si un partenaire est impliqué',
    details:
      'Les résultats d’une thèse peuvent appartenir, en tout ou partie, à l’établissement, au laboratoire, à l’employeur ou au partenaire qui finance (entreprise, organisme). Les règles sont fixées par le contrat de travail, la convention de financement (par exemple CIFRE), la convention de cotutelle ou un accord de consortium.\n\n' +
      'Si tes travaux sont susceptibles de mener à un brevet, un logiciel ou un savoir-faire valorisable, ne publie et ne présente rien publiquement avant d’en parler au service de valorisation de l’établissement : une divulgation peut empêcher le dépôt d’un brevet.\n\n' +
      'Une thèse confidentielle est possible dans certains cas : soutenance à huis clos à titre exceptionnel, diffusion différée (embargo) du manuscrit. Ces mesures se demandent à l’avance et doivent être justifiées.\n\n' +
      'Les données personnelles et sensibles relèvent en plus des règles de protection des données (voir le plan de gestion des données).',
    tasks: [
      { key: 't1', title: 'Lire les clauses de propriété intellectuelle de mon contrat, de ma bourse ou de ma convention' },
      { key: 't2', title: 'Identifier le service de valorisation de mon établissement' },
      { key: 't3', title: 'Avant toute publication sensible, vérifier avec le partenaire et le service de valorisation' },
      { key: 't4', title: 'Si nécessaire, demander à l’avance l’embargo ou le huis clos et le justifier' },
      { key: 't5', title: 'Faire signer un accord de confidentialité aux personnes qui accèdent à mes données confidentielles (rapporteurs inclus si exigé)' },
    ],
    pitfalls: ['Présenter en conférence un résultat brevetable avant le dépôt.'],
  },
  {
    key: 'enseignement',
    phase: 'situations',
    title: 'Enseigner pendant la thèse',
    summary: 'Saisir les possibilités d’enseignement ou d’assistanat sans mettre la thèse en retard.',
    timing: 'Années 1 à 3, selon les opportunités',
    details:
      'Enseigner développe des compétences pédagogiques et constitue un atout pour une carrière académique, mais prend du temps : préparation, cours, corrections, réunions.\n\n' +
      'Les formes varient : missions d’enseignement intégrées à un contrat doctoral (France), postes d’auxiliaire d’enseignement (Canada), vacations ou charges de cours, encadrement de stagiaires ou de mémoires.\n\n' +
      'Fixe avec ton directeur un volume compatible avec l’avancement de la thèse, et évite de concentrer les enseignements pendant les périodes de terrain ou de rédaction finale.',
    tasks: [
      { key: 't1', title: 'Me renseigner sur les possibilités d’enseignement dans mon département' },
      { key: 't2', title: 'Convenir avec mon directeur d’un volume annuel raisonnable' },
      { key: 't3', title: 'Suivre une formation à la pédagogie si elle est proposée' },
      { key: 't4', title: 'Noter chaque enseignement dans mon tableau de compétences ou portfolio' },
    ],
  },
  {
    key: 'langue',
    phase: 'situations',
    title: 'Choisir la langue de rédaction et de soutenance',
    summary: 'Décider tôt de la langue du manuscrit, en fonction des règles, du jury et de la diffusion visée.',
    timing: 'Année 1',
    details:
      'La langue du manuscrit a des conséquences sur la composition du jury, la diffusion des résultats et le temps de rédaction. L’anglais facilite la publication internationale, le français est souvent la langue de principe dans les établissements francophones, et le malgache peut être pertinent pour certains sujets et publics.\n\n' +
      'Les règles diffèrent : en France, le français est la langue de principe et la rédaction dans une autre langue est possible avec l’accord de l’école doctorale, en général avec un résumé substantiel en français ; au Canada, les universités précisent les langues acceptées ; en cotutelle, la convention fixe la langue. Vérifie toujours le règlement.\n\n' +
      'Si tu rédiges dans une langue qui n’est pas ta langue maternelle, prévois du temps et un budget pour la relecture linguistique.',
    tasks: [
      { key: 't1', title: 'Vérifier les langues autorisées par mon établissement (et la convention en cotutelle)' },
      { key: 't2', title: 'Décider de la langue avec l’encadrement' },
      { key: 't3', title: 'Prévoir un résumé dans les autres langues exigées' },
      { key: 't4', title: 'Prévoir une relecture linguistique avant le dépôt' },
    ],
  },
];
