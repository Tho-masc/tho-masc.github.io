# Journal des modifications — TCG Manager

Chaque version est listée avec ce qui a été ajouté, corrigé ou modifié. Le design n'est jamais modifié sans validation.

## 0.5.0 — 14/12/2026 · Lot 3 : import et export

**Ajouté**
- Fenêtre de prévisualisation avant tout import (Excel, CSV ou sauvegarde .json) : lignes lues, nouvelles cartes, cartes déjà présentes, lignes ignorées, avertissements détaillés ligne par ligne (20 premiers), colonnes absentes du fichier. Elle remplace les deux confirmations successives.
- Trois modes d'import :
  - **Ajouter les nouvelles** (par défaut) : une carte est « déjà présente » si licence, nom, extension, n°, édition, langue et état sont identiques. Le statut et l'emplacement, qui changent au fil du tri, ne comptent pas. Les ventes sont reconnues par carte, date de vente, prix et quantité. Réimporter un fichier ne double plus rien.
  - **Additionner** : ajoute les quantités aux lignes identiques (même statut et même emplacement), comme l'ancienne fusion. Les ventes déjà enregistrées sont ignorées.
  - **Remplacer tout** : comme avant, avec confirmation et sauvegarde en ligne vérifiée.
- Export CSV (séparateur « ; », UTF-8 avec BOM, décimales à virgule, protection contre les formules Excel) et sauvegarde complète .json (tous les champs, emplacements personnalisés), réimportable.
- Import .csv sans dépendre de SheetJS : détection du séparateur (; , tabulation), guillemets et retours à la ligne, reprise automatique en Windows-1252 pour les CSV enregistrés par Excel.
- Détection des doublons à l'intérieur d'un même fichier (avertissement).

**Corrigé**
- Nombres `1.234,56`, `1 234,56 €`, `1,234.56` lus correctement (avant : `1.234,56` donnait 1,234).
- Dates `jj/mm/aa`, `jj/mm/aaaa`, `jj-mm-aaaa`, `jj.mm.aaaa`, ISO et numéros de série Excel ; une date impossible (31/02) est signalée au lieu d'être vidée sans prévenir.
- Statut inconnu, quantité illisible ou négative, prix illisible, licence vide : valeur de repli **signalée** dans la prévisualisation.
- Une ligne sans nom de carte est ignorée et listée (avant : « Carte sans nom »).
- Emplacement vide à l'import : reste vide (« Non rangé ») au lieu de « Classeur » imposé. Le formulaire d'une carte garde son comportement actuel.
- Les emplacements personnalisés ne sont plus créés par une analyse annulée.
- Colonnes reconnues sans tenir compte de la casse, des accents ni de la ponctuation (`Qte`, `Etat`, `N°`).

**Sécurité**
- Valeurs du fichier et nom du fichier échappés dans la prévisualisation. Fichiers limités à 15 Mo et 20 000 lignes, extensions contrôlées.
- Sauvegarde .json revalidée champ par champ : types, identifiants, dates, valeurs négatives, photos limitées à celles du compte connecté, aucun champ inconnu conservé.

**Inchangé** : export .xlsx (mêmes colonnes), design, connexion Supabase, synchronisation, service worker.

## 0.4.5 — 14/12/2026 · Remplissage automatique des cartes Pokémon

**Ajouté**
- Pour une carte Pokémon, quand on valide le nom, le numéro ou la licence, la recherche TCGdex se lance seule (après 0,6 s) et remplit l'extension, le n° (ex. 143/147) et la rareté.
- Seuls les champs vides sont remplis : ce que l'utilisateur a tapé n'est jamais écrasé.
- Si plusieurs cartes (ou une seule peu sûre) correspondent, la liste de choix existante s'affiche. Choisir une carte sans prix Cardmarket remplit quand même les champs.

**Modifié**
- Message du bouton de recherche manuelle pour une licence non Pokémon : « Recherche automatique disponible pour les Pokémon uniquement ».

**Inchangé** : design, connexion Supabase, synchronisation, service worker.

## 0.4.4 — 13/12/2026 · Lot 2 : installation et hors-ligne

**Ajouté**
- Ouverture de l'appli hors connexion (service worker) : la dernière version connue s'affiche quand le réseau est absent ou ne répond pas en 5 s. Quand le réseau marche, la page vient toujours du réseau, donc toujours à jour.
- Fenêtre « Nouveautés » (notes de version), ouverte en touchant le numéro de version dans le pied de page. Elle réutilise la fenêtre existante des mentions légales, sans nouveau style.
- Manifest d'installation (nom, couleurs du thème, mode plein écran) et icônes PNG (180, 192, 512 et version Android « maskable »), tirées du dessin existant.

**Modifié**
- Icône de l'écran d'accueil iPhone : PNG au lieu d'un SVG, car iOS ne prend pas en charge le SVG. Une installation existante garde son ancienne icône jusqu'à ce qu'on la retire de l'écran d'accueil et qu'on la rajoute.
- Tailwind épinglé sur la version 3.4.17 (celle déjà servie), pour éviter un changement de version imprévu.

**Inchangé** : interface, couleurs, navigation, données, synchronisation.

## 0.4.3 — 12/12/2026 · Lot 1 : sécurité et fiabilité

**Sécurité**
- Les champs des cartes (nom, set, numéro, notes, licence, emplacement, etc.) sont échappés à l'affichage : un nom contenant du code HTML ne peut plus s'exécuter.

**Fiabilité**
- Vidage de la base, restauration et import : la sauvegarde en ligne est attendue avant l'action. Si elle échoue, une confirmation explicite est demandée.
- Import en mode fusion : la sauvegarde « avant import » contient désormais l'état d'origine (avant la fusion).
- Déconnexion : synchronisation d'abord, avertissement s'il reste des modifications non envoyées.
- Panne du serveur ou du réseau : la session est conservée. Déconnexion forcée seulement si le serveur refuse explicitement le jeton.
- Synchronisation : confirmation demandée si le serveur ne contient plus au moins 10 cartes (et plus de 30 % de l'inventaire) que l'appareil possède encore.

**Accessibilité**
- Le zoom par pincement n'est plus bloqué.

## 0.4.2 — version de départ de l'audit
