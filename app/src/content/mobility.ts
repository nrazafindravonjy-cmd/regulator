import { Country, StepTemplate } from '../lib/types';

const L: Record<Country, string> = { FR: 'France', CA: 'Canada', MG: 'Madagascar' };

/** Étapes propres à une thèse en cotutelle internationale entre deux pays. */
export function cotutelleSteps(a: Country, b: Country): StepTemplate[] {
  const pair = `${L[a]} – ${L[b]}`;
  return [
    {
      key: 'cot-montage',
      phase: 'preparation',
      title: `Monter la cotutelle ${pair}`,
      summary: 'Trouver un directeur dans chaque pays et faire accepter le principe de la cotutelle par les deux établissements.',
      timing: '6 à 12 mois avant la première inscription',
      details:
        'Une cotutelle internationale de thèse est un doctorat préparé sous la responsabilité conjointe de deux établissements de pays différents. Tu as un directeur ou une directrice dans chacun d’eux, tu t’inscris dans les deux, et tu soutiens une seule fois ; chaque établissement reconnaît la thèse et délivre en général son propre diplôme de docteur (double diplôme), sauf si la convention prévoit un diplôme conjoint.\n\n' +
        'La cotutelle n’est possible que si les deux établissements l’acceptent et si les deux directeurs s’engagent. Elle se négocie le plus tôt possible : certains établissements imposent que la convention soit signée au cours de la première année d’inscription.\n\n' +
        `Pour un parcours ${pair}, vérifie aussi les règles de chaque pays présentées dans les étapes marquées « (${L[a]}) » et « (${L[b]}) » : admission, financement, suivi annuel et soutenance.`,
      tasks: [
        { key: 't1', title: `Trouver un directeur ou une directrice en ${L[a]}` },
        { key: 't2', title: `Trouver un directeur ou une directrice en ${L[b]}` },
        { key: 't3', title: 'Vérifier que les deux établissements acceptent les cotutelles et leurs délais', details: 'Contacte le service des relations internationales ou de la recherche de chaque établissement.' },
        { key: 't4', title: 'Vérifier si un accord-cadre existe déjà entre les deux établissements' },
        { key: 't5', title: 'Rédiger un projet de thèse commun validé par les deux directeurs' },
      ],
      deliverables: ['Accord des deux directeurs', 'Projet de thèse commun'],
      pitfalls: ['Commencer la thèse sans convention signée : certains établissements refusent ensuite la cotutelle.'],
    },
    {
      key: 'cot-convention',
      phase: 'preparation',
      title: 'Négocier et signer la convention de cotutelle',
      summary: 'Fixer par écrit toutes les règles de la thèse entre les deux établissements.',
      timing: 'Avant ou pendant la première année',
      details:
        'La convention de cotutelle est le document de référence de ta thèse. Elle est signée par les représentants des deux établissements, les deux directeurs et toi. Lis-la attentivement : en cas de désaccord entre les règlements des deux pays, c’est elle qui tranche.\n\n' +
        'Points qu’elle doit préciser : l’établissement où tu paies les droits d’inscription (souvent un seul, avec exonération dans l’autre), la durée et l’alternance des séjours dans chaque pays, le financement et la couverture sociale, la langue de rédaction et de soutenance (avec en général un résumé dans l’autre langue), le lieu de soutenance, la composition du jury, la protection des résultats et la propriété intellectuelle, et le ou les diplômes délivrés.\n\n' +
        'La rédaction, la signature et la circulation entre les deux établissements prennent souvent plusieurs mois.',
      tasks: [
        { key: 't1', title: 'Obtenir les modèles de convention des deux établissements' },
        { key: 't2', title: 'Décider de l’établissement où je paie les droits d’inscription' },
        { key: 't3', title: 'Fixer le calendrier des séjours dans chaque pays' },
        { key: 't4', title: 'Fixer la langue de rédaction et de soutenance' },
        { key: 't5', title: 'Fixer le lieu de soutenance et les règles de composition du jury' },
        { key: 't6', title: 'Préciser le financement, l’assurance maladie et la responsabilité civile pendant les séjours' },
        { key: 't7', title: 'Préciser la propriété intellectuelle et la publication des résultats' },
        { key: 't8', title: 'Faire signer la convention par toutes les parties et en garder une copie' },
      ],
      deliverables: ['Convention de cotutelle signée'],
    },
    {
      key: 'cot-double-inscription',
      phase: 'preparation',
      title: 'S’inscrire dans les deux établissements',
      summary: 'Effectuer chaque année l’inscription (ou la réinscription) dans les deux établissements, selon la convention.',
      timing: 'Chaque année',
      details:
        'En cotutelle, tu es inscrit dans les deux établissements pendant toute la thèse. Chaque établissement a son propre calendrier, ses propres formulaires et parfois ses propres conditions de réinscription (rapport annuel, comité de suivi, examen). Les deux suivis s’additionnent : planifie-les dès le début.',
      tasks: [
        { key: 't1', title: `Inscription en ${L[a]}` },
        { key: 't2', title: `Inscription en ${L[b]}` },
        { key: 't3', title: 'Noter les deux calendriers de réinscription dans les échéances' },
        { key: 't4', title: 'Vérifier l’exonération des droits dans l’établissement non payeur' },
      ],
      deliverables: ['Deux certificats d’inscription par an'],
    },
    {
      key: 'cot-mobilite',
      phase: 'demarrage',
      title: 'Organiser les séjours et la mobilité',
      summary: 'Préparer chaque séjour dans l’autre pays : visa, logement, financement, couverture santé.',
      timing: 'Avant chaque séjour (prévoir 2 à 4 mois)',
      details:
        'Les séjours alternés sont le cœur de la cotutelle ; leur durée minimale dans chaque pays est souvent fixée par la convention ou les établissements.\n\n' +
        'Pour chaque séjour, il faut anticiper le visa ou permis de séjour du pays d’accueil, le logement, l’assurance maladie, le financement du voyage et du séjour (bourses de mobilité, ambassades, programmes de coopération, budget des laboratoires), ainsi que la continuité de ton travail (données, matériel, accès aux logiciels).\n\n' +
        'Le Canada exige un permis d’études ou de travail selon la situation, et le Québec demande en plus un Certificat d’acceptation du Québec (CAQ) pour les études ; la France demande un visa long séjour pour les ressortissants qui y sont soumis. Vérifie toujours les règles en vigueur auprès des autorités officielles.',
      tasks: [
        { key: 't1', title: 'Planifier les dates des séjours avec les deux directeurs' },
        { key: 't2', title: 'Demander visa ou permis du pays d’accueil' },
        { key: 't3', title: 'Chercher un financement de mobilité' },
        { key: 't4', title: 'Trouver un logement' },
        { key: 't5', title: 'Souscrire l’assurance maladie adaptée' },
        { key: 't6', title: 'Prévoir l’accès à mes données et outils pendant le séjour' },
      ],
      deliverables: ['Calendrier des séjours', 'Visa ou permis obtenu'],
    },
    {
      key: 'cot-coordination',
      phase: 'demarrage',
      title: 'Coordonner les deux directeurs',
      summary: 'Faire travailler ensemble deux encadrants et deux cultures académiques sur un même projet.',
      timing: 'Tout au long de la thèse',
      details:
        'Les deux directeurs peuvent avoir des attentes différentes sur la méthode, le rythme, les publications ou la forme du manuscrit. Organise dès le début une réunion commune (souvent en visioconférence) pour aligner les attentes, puis des points réguliers à trois.\n\n' +
        'Partage systématiquement les comptes rendus de réunion avec les deux directeurs, même si un seul était présent. Cela évite que tu te retrouves à arbitrer entre deux consignes contradictoires.',
      tasks: [
        { key: 't1', title: 'Organiser une réunion de lancement à trois' },
        { key: 't2', title: 'Fixer le rythme des réunions communes' },
        { key: 't3', title: 'Envoyer chaque compte rendu aux deux directeurs' },
        { key: 't4', title: 'Clarifier la répartition des rôles (méthode, terrain, rédaction)' },
      ],
    },
    {
      key: 'cot-soutenance',
      phase: 'soutenance',
      title: 'Organiser la soutenance unique en cotutelle',
      summary: 'Respecter à la fois la convention et les règles des deux établissements pour la soutenance unique.',
      timing: 'Commencer 4 à 6 mois avant',
      details:
        'La thèse fait l’objet d’une seule soutenance, dans le pays prévu par la convention. Le jury est en général désigné conjointement par les deux établissements et comprend des membres des deux pays.\n\n' +
        'Les procédures de chaque établissement (rapporteurs ou examinateur externe, dépôt du manuscrit, autorisations) peuvent devoir être menées en parallèle : récupère les deux calendriers et retiens le plus contraignant.\n\n' +
        'Après la soutenance, le dépôt de la version définitive et la délivrance des diplômes se font souvent dans les deux établissements.',
      tasks: [
        { key: 't1', title: 'Relire les clauses de soutenance de la convention' },
        { key: 't2', title: `Récupérer la procédure de soutenance en ${L[a]}` },
        { key: 't3', title: `Récupérer la procédure de soutenance en ${L[b]}` },
        { key: 't4', title: 'Composer le jury conformément aux deux règlements' },
        { key: 't5', title: 'Prévoir la participation à distance des membres qui ne peuvent pas se déplacer, si autorisé' },
        { key: 't6', title: 'Déposer la version définitive dans les deux établissements' },
        { key: 't7', title: 'Demander les deux diplômes (ou le diplôme conjoint)' },
      ],
      deliverables: ['Autorisations de soutenance', 'Diplôme(s) de docteur'],
    },
  ];
}

/** Étapes propres à un transfert de doctorat d’un pays à un autre. */
export function transfertSteps(from: Country, to: Country): StepTemplate[] {
  return [
    {
      key: 'tr-decision',
      phase: 'preparation',
      title: `Préparer le transfert de ${L[from]} vers ${L[to]}`,
      summary: 'Évaluer ce qui sera reconnu, choisir le nouvel établissement et organiser la transition avec l’encadrement actuel.',
      timing: '6 à 12 mois avant le changement',
      details:
        `Poursuivre en ${L[to]} une thèse commencée en ${L[from]} revient le plus souvent à une nouvelle admission dans un établissement de ${L[to]}. La reconnaissance du travail déjà fait (années d’inscription, formations, cours, examens réussis) n’est pas automatique : elle dépend du nouvel établissement et se négocie au cas par cas.\n\n` +
        `Selon les règles d’arrivée, tu peux devoir refaire certaines étapes, par exemple des cours ou l’examen de synthèse si tu arrives au Canada. À l’inverse, un passage vers la France ou Madagascar suppose de remplir les conditions d’inscription de l’école doctorale d’accueil.\n\n` +
        'Une solution souvent plus simple est de transformer le projet en cotutelle : les deux établissements restent impliqués et tu ne perds pas ton inscription d’origine. Discute de cette option avec ton directeur actuel avant de quitter ton établissement.',
      tasks: [
        { key: 't1', title: 'En parler avec mon directeur actuel' },
        { key: 't2', title: 'Évaluer l’option cotutelle plutôt qu’un transfert complet' },
        { key: 't3', title: `Identifier un directeur et un établissement en ${L[to]}` },
        { key: 't4', title: 'Demander par écrit ce qui sera reconnu (années, crédits, examens)' },
        { key: 't5', title: 'Vérifier l’impact sur mon financement actuel et les conditions de remboursement éventuelles' },
        { key: 't6', title: 'Vérifier la propriété des données et des résultats déjà produits' },
      ],
      deliverables: ['Accord du nouveau directeur', 'Décision écrite sur la reconnaissance des acquis'],
      pitfalls: ['Abandonner l’inscription d’origine avant d’avoir l’admission écrite dans le nouvel établissement.'],
    },
    {
      key: 'tr-dossier',
      phase: 'preparation',
      title: 'Rassembler le dossier de transfert',
      summary: 'Réunir toutes les preuves du travail déjà effectué pour la nouvelle admission.',
      timing: 'Avant la candidature dans le nouvel établissement',
      details:
        'Le nouvel établissement voudra évaluer précisément ton avancement. Prépare un dossier complet et traduit si nécessaire : c’est sur cette base que seront décidées la reconnaissance des acquis et la durée restante.',
      tasks: [
        { key: 't1', title: 'Certificats d’inscription des années effectuées' },
        { key: 't2', title: 'Relevés des formations ou cours validés' },
        { key: 't3', title: 'Rapports de suivi annuel et avis des comités' },
        { key: 't4', title: 'Résumé de l’avancement scientifique et des résultats obtenus' },
        { key: 't5', title: 'Liste des publications et communications' },
        { key: 't6', title: 'Lettre de l’ancien directeur attestant l’avancement' },
        { key: 't7', title: 'Traductions certifiées si demandées' },
      ],
      deliverables: ['Dossier de transfert complet'],
    },
    {
      key: 'tr-cloture',
      phase: 'demarrage',
      title: `Clore proprement le parcours en ${L[from]}`,
      summary: 'Partir dans de bonnes conditions administratives, scientifiques et humaines.',
      timing: 'Au moment du départ',
      details:
        'Un départ mal organisé peut bloquer l’accès à tes données, compromettre des publications en cours ou laisser des démarches administratives en suspens (contrat de travail, logement, titre de séjour).',
      tasks: [
        { key: 't1', title: 'Accord écrit sur la réutilisation de mes données et résultats' },
        { key: 't2', title: 'Plan pour terminer les publications en cours avec les co-auteurs' },
        { key: 't3', title: 'Démarches de fin d’inscription ou d’abandon selon l’établissement' },
        { key: 't4', title: 'Fin du contrat ou de la bourse, résiliations, titre de séjour' },
        { key: 't5', title: 'Récupérer une copie de toutes mes données et notes' },
      ],
    },
  ];
}
