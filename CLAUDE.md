# Cocktails

Cocktails de la soirée de l'utilisateur : les invités commandent, le bar sert. React, TypeScript, Vite, sans serveur ; commandes par Firestore. Son adresse n'est pas écrite ici ni dans le README, à sa demande.

| Commande | Rôle |
|---|---|
| `npm run dev` | Site local, port 5180 |
| `npm run check`, `npm run build` | **Après tout changement** : recettes et calculs, puis types et construction |
| `npm test` | **Après tout changement** : tests unitaires (`tests/`), couverture de `src/` à 100 % exigée, aussi avant la mise en ligne |
| `npm run cnc` | Tout le bois de la soirée (décorations de verre, prénoms, deux plaques à scanner : commandes et Wi-Fi) : écrit le modèle « Cocktails » dans `C:/projet/cnc` (`scripts/cnc.mjs`), hors Git là-bas |
| `npm run emulators` | Fausse base locale, pour les pages de commande en `npm run dev` (demande Java) |
| `npm run check:rules` | Après un changement de `firestore.rules` : l'essaie sur la fausse base, qui ne doit pas déjà tourner. Puis les publier : `npx -y firebase-tools@14 deploy --only firestore:rules --project cocktail-1a1d8` |

Chaque push sur `main` met le site en ligne (`.github/workflows/pages.yml`).

| Chemin | Rôle |
|---|---|
| `src/constants/recipes.ts` | Recettes, pour **un** verre. `text` : mesure du livre quand la quantité est estimée ; `garnish` : décoration |
| `src/constants/ingredients.ts` | Produits : prix, contenu, rayon (`aisle`), disponibilité (`status`), date de lecture (`READ_ON`) |
| `src/constants/index.ts` | Réglages : verres au départ (`START_EACH`), bouteilles déjà chez l'utilisateur (`AT_HOME`), clés de stockage |
| `src/helpers/calc.ts` | Besoins, paquets entiers, prix, verres standard d'alcool |
| `src/components/` | Un dossier par composant, avec `index.ts` ; pièces partagées dans `ui/` |
| `commande.html`, `src/components/Order/` | Page des invités : `useParty` lit la base, `Menu` affiche |
| `hote.html`, `src/components/Host/` | Page du bar : commandes en direct, commander pour quelqu'un |
| `src/components/Stats/` | Stats, chez les invités |
| `journal.html`, `src/components/Logs/` | Journal des connexions et des commandes, page cachée |
| `src/helpers/orders/`, `firestore.rules` | Lectures et écritures de la base, par rôle : `guest`, `host`, `logs`, et `base` partagé ; ce que chacun a le droit de faire |
| `src/helpers/stats.ts` | Chiffres du bilan, sur les verres servis seulement |
| `src/constants/firebase.ts` | Configuration web, publique. `null` : les pages de commande disent « Bientôt » |
| `public/sw.js` | Garde la page pour un magasin sans réseau. Changer `CACHE` si son format change |
| `tests/` | Vitest ; `fake-firebase.ts` est une base en mémoire, sans les règles : elles ont `check:rules` |
| `scripts/check.mjs` | Contrôles : à compléter avec toute nouvelle règle de calcul |

## Règles

- Interface, commentaires et textes en français ; code en anglais.
- Commits en anglais, Conventional Commits, au nom de l'utilisateur, sans mention d'assistant.
- `README.md` : le titre, rien d'autre. Pas l'adresse du site, à sa demande.
- Dépôt et site publics : aucune donnée personnelle, ni le magasin de l'utilisateur.
- Pas de dépendance de plus que React sans raison : `firebase` (commandes) et `uqr` (carré à scanner) ne servent qu'aux pages de soirée, la page des recettes ne les charge pas.

### Recettes et produits

- Une recette suit le livre. Ce qui vient de nous (mesure estimée, produit remplacé) est dit dans la page : `text`, `note`, `status`, `about` (signe ≈).
- Un prix se lit sur la page du produit, jamais de tête. En reprendre un : corriger aussi `READ_ON`.
- « Trouvé » veut dire vendu sur carrefour.fr avec le magasin de l'utilisateur choisi, sauf note « pas vérifié en magasin ». Ne jamais nommer ce magasin.
- Un ingrédient que plus aucune recette n'utilise se retire (`npm run check` le signale).
- À sa demande : jus en bouteille plutôt que fruits à presser, plus simple en soirée ; pas de cocktail trop cher ni d'ingrédient introuvable en supermarché.
- Caipirinha, Daiquiri, Planteur, Vodka Sunrise, French 75 : proportions classiques, choisies avec lui parce qu'elles servent des produits déjà dans la liste.
- Cinq cocktails sans alcool, choisis par lui, de couleurs variées, avec les produits de la liste. Rose des vergers est inventé ici, jamais goûté : la recette le dit.
- `barbotage` : baby = 2 cl, maxi = 4 cl, champagne ≈ 8 cl, supposés.
- Ne jamais retirer l'avertissement : champagne jamais dans le shaker. En bas de la recette, discret : fond jaune très pâle, bordure de 1 px, sans icône, à sa demande (`ui/Warning`). Pas d'avertissement d'alcool ni d'œuf cru, à sa demande.
- Recette au bar : boutons 1, 2, 3, 4 pour en faire plusieurs à la fois, seulement au shaker ou au blender, 1 au départ, à sa demande (`helpers/batch`). Les quantités suivent, jamais le film ; ce qui se verse au verre est dit « par verre ». La taille de son shaker n'est pas connue : garder le volume total et « si ça ne tient pas ».
- Glaçons (`ice`) : combien par verre, au shaker et dans le verre, estimés. Le dessin suit la recette, à sa demande : glaçons, glace pilée, ou rien si le verre n'en a pas. Jamais dans les courses, à sa demande : il les fait.

### Soirée

- Le mot de passe du bar n'est écrit nulle part dans le dépôt, qui est public : il est dans la base, `secrets/bar`, illisible, et les règles le comparent. Demandé une seule fois par appareil, dans un champ où il se lit, à sa demande.
- Invités sans compte : un pseudo choisi dans sa liste (`NAMES`), gardé dans l'appareil, puis deux boutons, Valider et Confirmer, à sa demande, avec « Je certifie sur la vie que je suis … ». **Pas de code à donner**, à sa demande : la page trouve la soirée toute seule (`watchParty`). Qui a l'adresse peut donc entrer et lire les commandes : c'est accepté, le journal et « Bloquer » servent à s'en apercevoir. Dans la base, la soirée a un nom fixe (`PARTY`), que personne ne voit.
- **Une seule soirée, ouverte ou fermée**, à sa demande : un bouton au bar, « Ouvrir la soirée » ou « Fermer la soirée ». Fermée, les invités voient tout mais ne commandent plus ; le bar, si.
- Deux téléphones peuvent prendre le même pseudo, à sa demande : pas de blocage, le journal le montre en rouge. La commande en cours est partagée.
- Journal des connexions, à sa demande (`visits`, page `journal.html`) : jour, heure, pseudo, modèle et version du téléphone (`helpers/device`), signature courte de l'identifiant Firebase, ville et opérateur à peu près, et « même wifi que le bar » ou « ailleurs, ou en 4G » (`helpers/place`). Ces deux-là viennent de GeoJS, service extérieur qui voit donc l'adresse internet des invités : accepté par lui. L'adresse n'est jamais enregistrée, seulement une empreinte de quatre signes ; le bar note la sienne dans la soirée à l'ouverture de sa page. Le modèle aide à savoir qui c'est, il ne donne aucun droit : il se copie. Page cachée : un seul lien vers elle, au bar, à côté de « Fermer la soirée », à sa demande ; **nulle part ailleurs**, ni README, ni pages des invités. Son code de quatre chiffres est dans `secrets/logs`, jamais écrit ici. L'écran d'entrée ne le dit plus, à sa demande. Les commandes y sont mêlées, par heure, sur fond bleu, avec leur état. « Effacer la soirée » le vide.
- Ellanou, Cyrielou, Charlidou et Alicianou n'ont pas de téléphone (`HELPED`), à sa demande : absents du choix des pseudos, n'importe quel invité commande à leur place. Pour eux et Aliçou (`SOFT_ONLY`), sans alcool seulement : pour le reste, le bouton « Commander » passe en gris, sans changer de texte ni griser la carte, à sa demande ; au bar aussi, et les règles le refusent. Pour Alicianou (`MILK_ONLY`), seulement un « Biberon de lait » (`MILK`), montré pour ce pseudo seul, hors de la carte, des courses et de « Ce qu'il reste ». Dans « Avec alcool », un faux « Biberon de lait au whisky » (`Whisky.tsx`), pour rire : « Commander » montre 😡 et n'envoie rien. Jamais d'œuf cru dans un sans-alcool. Un cocktail sans alcool ajouté va aussi dans `firestore.rules`, à publier (`npm run check` le rappelle).
- Code du journal : quatre chiffres différents, sur un pavé de 0 à 9 où un chiffre touché se verrouille (`ui/Keypad`), à sa demande.
- Erreurs, à sa demande : « Une erreur est survenue, pas de chance », en fenêtre (`ui/Oops`), pour un refus du serveur, un plantage ou une erreur que personne n'a traitée (`Guard`, autour de chaque page). Restent en clair, sur la page : code du journal ou mot de passe faux, soirée fermée, pas de réseau, « Déjà une commande en cours ». La limite gratuite atteinte garde son conseil, en fenêtre.
- « Connexion… » et « Chargement… » : un shaker qui secoue, remplit un verre, puis deux glaçons et de la menthe qui tombe comme de la neige, et le verre fini 2 s (`ui/Loading`), à sa demande. Chez l'invité, il fait toujours au moins un tour (`LOADING_TURN`, 6,4 s, avant que le verre fini ne s’efface), même si la carte est prête avant ; un refus l'arrête.
- Attente estimée (`helpers/wait`), à sa demande : temps supposé par cocktail (`prep`), un verre à la fois, avec la file devant, plus une marge (`SLACK`). Avec le nombre de personnes devant : « ≈ 5 min / 3 pers. », à sa demande. Toujours annoncée avec « ≈ ». Fish House Punch : 15 min annoncées (`announced`), pas vraies, à sa demande ; les autres n'attendent pas plus. À partir d'une heure, toutes les durées s'écrivent « 4h43min », à sa demande (`minutesText`).
- « Je l'ai » : une fois la commande prise par le bar, l'invité peut la marquer servie lui-même (la sienne ou celle d'un enfant), à sa demande. Prise, elle ne s'annule plus chez lui.
- « Passer devant tout le monde », pour rire, à sa demande : « Payer 100 € » ou « Attendre ». Payer renvoie en fin de file (`paid`), une fois par personne et par soirée (les règles l'imposent par commande), le dit avec un mot drôle et débloque un haut fait. Aucun paiement, aucune donnée demandée : le rester. Pas de « rien n'est débité » dans le message, à sa demande.
- Un bouton gris dit toujours pourquoi (commande en cours, soirée fermée, limite).
- Une seule commande à la fois **par personne**, pas par téléphone, à sa demande : un adulte enchaîne pour plusieurs enfants, puis pour lui. Numérotées par pseudo (`Thibou_1`) : la suivante attend que la précédente soit servie. Après un envoi, retour à « Moi ». Les pseudos permis sont dans les règles. Les règles l'imposent, pas seulement le bouton.
- Le pseudo seul, sans « Salut », collé en haut de la page, sur gris clair comme les onglets du bas, au bar aussi, avec une croix qui déconnecte, à sa demande : le téléphone oublie le pseudo.
- Chez l'invité, trois onglets, à sa demande : Cocktails, Commandes (ouvert après une commande), Stats.
- Au bar, deux onglets : « Board » (pas « Commandes », trop proche de « Commander », à sa demande) et Commander : pour qui et quoi, tout sur un écran de téléphone sans défiler (`Host/Take`), puis retour à « Board » après l'envoi. Ceux sans téléphone, et les cocktails avec alcool, à part sous un trait, sans titre. Garder ça en ajoutant un pseudo ou un cocktail.
- En haut du Board, toujours visible, et pas dans Commander, à sa demande : « Bar », « Carré à scanner », qui le montre en plein milieu (un clic n'importe où le cache), et une croix qui déconnecte, après confirmation (`Host/Header`).
- Au bar, à sa demande : Prendre ou Refuser, puis Servi ; la recette, avec le verre dessiné, s'ouvre à « Prendre » (« Voir », tout à droite des boutons, même avant « Prendre », la joue en film sur tout l'écran, un clic la ferme : `src/components/Movie`, l'ordre de chaque film dans `script.ts`, `FILMS`, à écrire pour un nouveau cocktail ; les tests vérifient que tout y est, et le champagne jamais dans le shaker ; le shaker coupé est en acier épais, son couvercle à côté, pour ne pas ressembler à un verre, à sa demande) ; Annuler rend une commande prise à la file. Servie : Supprimer, puis « Oui, supprimer », l'efface de partout avec sa note (`removeOrder`). Une commande passée par le bar se voit aussi chez l'invité du même pseudo.
- Derrière les stats, un tas d'exactement autant de glaçons que la soirée en a pris (`ui/IcePile`), à sa demande, sans texte ni place à part. Glaçons de taille fixe, le haut en pyramide, à sa demande : il monte derrière toute la page, presque jusqu'en haut quand les verres prévus (`START_GLASSES`) sont bus. Il défile avec la page, jamais fixe, à sa demande.
- « Désactiver les commandes », au bar, à sa demande (`menu` de la soirée, vérifié par les règles) : les invités n'ont plus que la liste des cocktails (`Order/Card`), avec leur pseudo, « Bar » et la croix en haut (les mêmes que sur la page Commander), sans « Pour ? » ni bouton pour commander, avec en bas deux boutons, « Avec alcool » et « Sans alcool », à sa demande ; « Plus de … » les grise toujours. Pas de biberon dans cette liste, et le Fish House Punch y dit « Servi après minuit » (`late`), à sa demande. Au bar, plus d'onglets : la liste, « Plus de … », « Recette » et « Voir ». Une commande pas finie y reste visible. « Réactiver les commandes » remet tout, en direct.
- « Anonyme » (`ANONYMOUS`), dans Commander au bar, à sa demande : un verre rapide sans savoir pour qui. Compté dans les verres et les stocks, jamais comme une personne : ni classement, ni nombre d'invités, ni rang des verres avec alcool.
- Stats chez les invités seulement, pas au bar, à sa demande : les siennes, ses hauts faits, puis la soirée. Un invité lit les commandes et les notes des autres une fois son pseudo choisi (`members`).
- Classement des invités au nombre de verres, avec ou sans alcool, à sa demande : jamais sur l'alcool bu. À sa demande, pas de repère santé, pas de « dont 3 sans alcool » (ne stigmatiser personne, qu'il en boive ou non), pas de total d'alcool bu, et les stats de la soirée commencent par les chiffres et s'arrêtent au classement des cocktails, sans remise de prix. Les prix de bar (`BAR`) sont supposés : le dire.
- Fish House Punch (`bonus`), à sa demande : en rouge, « Gratos », fait avec les restes ; de 0 à 8 verres, les courses coûtent pareil (`npm run check` le vérifie). Chez l'invité, ses ingrédients sont cachés (`teaser` : « La surprise du chef »), à débloquer après 4 cocktails différents servis (`UNLOCK`), avec ou sans alcool, puis une seule fois par personne ; rien ne l’annonce sur la carte, à sa demande : seul « Commander » dit ce qu’il manque, dans une fenêtre (`Popup`). Au bar, sans condition. Vérifié par la page seulement, pas par les règles.
- « Ce qu'il reste », sur le Board, à sa demande, avec « Recette » (dépliée sous la ligne) et « Voir » (le film) pour chaque cocktail, commandes désactivées ou non : verres prévus (`start`) moins ceux commandés, en théorie. « Plus de … », avec son verre en petit dans le bouton, le grise chez les invités et au bar (`out` de la soirée, vérifié par les règles) ; « Remettre » l'annule. Ce n'est jamais automatique à zéro : c'est le bar qui décide.
- Notes de 1 à 5 étoiles, en un clic, sur un verre servi ; les règles le vérifient. Moyenne sur chaque cocktail.
- Hauts faits (`helpers/achievements`), à sa demande : cachés, seule leur icône grisée se voit. Aucun ne demande de l'alcool ; « Oiseau de nuit » compte n'importe quel verre après minuit, à sa demande.
- Pas d'avertissement sur la carte des invités, à sa demande : liste plus courte, et l'alcool y est déjà refusé aux pseudos concernés. Sous « Pour ? » et les pseudos, un trait puis deux onglets, à sa demande : Avec alcool, ouvert au départ, puis Sans alcool, ouvert d'office pour Aliçou et en choisissant un enfant.
- Garde-fous, légers, à sa demande : 20 commandes par personne, annulées comprises (une annulation n'efface pas) ; soirée fermée au bout de 24 h ; refuser, bloquer ; le bar lit 400 commandes au plus. Offre gratuite : 50 000 lectures et 20 000 écritures par jour, puis tout s'arrête, sans facture.
- « Effacer la soirée » supprime commandes et pseudos : garder sa confirmation.

### Affichage

- Fond blanc, thème clair seulement. Une seule police partout (`system-ui`), titres compris, à sa demande. Deux sections : avec alcool en rose pâle tirant sur le vin, sans alcool en bleu ; gris pour ce qui est refusé à l'invité. Cocktails ajoutés après coup (`extra`) : cadre orange épais, à sa demande.
- Œufs : à 0, il les prend à part (`aside` du produit).
- Pas de section « Déjà chez toi » : ses bouteilles comptent par `AT_HOME`.
- Fish House Punch : adapté ici d'un vieux punch américain, jamais goûté : la recette le dit.
- Rhum : ambré pour le Painkiller et le Planteur, blanc pour le Daiquiri, choisi avec lui.
- Verres dessinés d'après de vraies photos (`src/constants/looks.ts`), à sa demande : couleur du mélange, mousse, glaçons, bulles, et la déco de la recette seulement.
- Citron : jus en bouteille, plus simple, à sa demande. Vrais citrons seulement pilés (Caipirinha) et en rondelles (Daiquiri, French 75, Virgin Sunrise).
- Vanille : une demi-gousse par Summertime (une entière dans le livre), paquet Vahiné de 4, choisi par lui pour le prix.
- Menthe : une tête sur les cocktails de fruits, à sa demande.
- Nombres choisis avec lui, à garder au départ : 8 de chaque, sauf 6 Virgin Coladas (ses 50 cl de crème de coco suffisent), 5 Caipirinhas (sa cachaça suffit), 7 French 75 et 4 Barbotages (une bouteille de champagne). `start` de la recette.
- Une seule mise en page, celle du téléphone, sur tous les écrans et toute la largeur, à sa demande : les cartes et les lignes se rangent en colonnes selon la place. Grandes lignes à toucher, sans défilement de côté.
- Accueil (`index.html`, `src/components/App`), à sa demande : au milieu, l'animation de l'attente (`Drawing`) en boucle, puis deux boutons, « Commandes » et « Bar », rien d'autre. Ni courses (faites) ni recettes : le bar les lit dans chaque commande. `shoppingOf` et les prix restent, pour les contrôles et les stats.
- Changer la forme d'une donnée gardée dans le navigateur (`STORAGE`) : changer sa clé.

Ajouter, remplacer ou retirer un cocktail : skill `ajouter-cocktail`, à tenir à jour avec ses nouvelles demandes.
