export const DEVELOPER_NAME = 'Daril Arale';
export const POLICY_EFFECTIVE_DATE = '14 décembre 2026';

export interface AboutLink {
  label: string;
  url: string;
}

export interface AboutSection {
  id: string;
  title: string;
  paragraphs: string[];
  links?: AboutLink[];
}

export const ABOUT_SECTIONS: AboutSection[] = [
  {
    id: 'app',
    title: "À propos de l'application",
    paragraphs: [
      "Scan Reader est une application gratuite pour rechercher, lire en ligne et télécharger hors ligne des mangas et des webtoons, en français de préférence et en anglais en secours.",
      `Application développée par ${DEVELOPER_NAME}.`,
      "Scan Reader n'affiche aucune publicité et ne propose aucune fonction payante.",
    ],
  },
  {
    id: 'privacy',
    title: 'Politique de confidentialité',
    paragraphs: [
      `En vigueur depuis le ${POLICY_EFFECTIVE_DATE}.`,
      "Données collectées : aucune. Scan Reader ne demande pas de compte, ne contient aucun outil de mesure d'audience, de suivi ou de publicité, et n'envoie aucune donnée au développeur.",
      "Données stockées sur votre appareil : vos préférences, votre bibliothèque, votre progression de lecture et les chapitres téléchargés. Elles restent sur votre téléphone et sont supprimées lorsque vous désinstallez l'application ou effacez ses données.",
      "Services tiers : pour afficher les contenus, l'application se connecte directement à MangaDex (catalogue, chapitres, couvertures et images servies par le réseau MangaDex@Home). Comme pour tout site web, ces serveurs reçoivent votre adresse IP et des informations techniques sur la requête. Leur traitement relève de la politique de confidentialité de MangaDex.",
      "AniList (facultatif) : si vous connectez votre compte AniList, un jeton d'accès est conservé uniquement sur votre appareil. Il sert seulement à mettre à jour votre progression de lecture sur AniList lorsque vous terminez un chapitre. La déconnexion supprime ce jeton. Le traitement de vos données sur AniList relève de sa propre politique de confidentialité.",
      "Partage : aucune donnée n'est vendue, louée ni partagée avec des tiers par le développeur.",
      "Public : l'application n'affiche que les contenus classés « tout public » ou « suggestif » par MangaDex ; les contenus pour adultes ne sont jamais demandés.",
      "Vos droits : comme aucune donnée personnelle n'est collectée par le développeur, il n'y a rien à consulter ou à supprimer de notre côté. Vous pouvez à tout moment effacer vos données locales depuis les réglages Android de l'application.",
      "Modifications : cette politique peut évoluer avec l'application. La date d'entrée en vigueur ci-dessus sera alors mise à jour.",
    ],
  },
  {
    id: 'terms',
    title: "Conditions d'utilisation",
    paragraphs: [
      "Scan Reader est une application non officielle, indépendante, qui n'est ni affiliée ni approuvée par MangaDex ou AniList.",
      "Les œuvres affichées appartiennent à leurs auteurs et éditeurs respectifs. Les traductions sont réalisées par des groupes de scantrad, crédités sur chaque chapitre. Scan Reader ne stocke ni n'héberge aucun contenu sur ses propres serveurs.",
      "L'application est destinée à un usage personnel et non commercial. Si vous aimez une œuvre, soutenez ses auteurs en achetant les éditions officielles lorsqu'elles existent.",
      "Demandes de retrait : un auteur, un éditeur ou un groupe peut demander que ses titres ou ses traductions soient masqués dans l'application ; ils sont alors ajoutés à la liste de blocage intégrée.",
      "L'application est fournie « en l'état », sans garantie de disponibilité des contenus, qui dépend des services tiers.",
    ],
  },
  {
    id: 'credits',
    title: 'Crédits',
    paragraphs: [
      'Source des contenus : MangaDex et les groupes de scantrad qui y publient leurs traductions.',
      'Synchronisation de la progression : AniList.',
      'Construit avec Expo, React Native, Expo Router, TanStack Query, Zustand, Drizzle ORM, FlashList, React Native Gesture Handler et Reanimated, tous distribués sous licences open source.',
    ],
    links: [
      { label: 'MangaDex', url: 'https://mangadex.org' },
      { label: 'AniList', url: 'https://anilist.co' },
    ],
  },
];
