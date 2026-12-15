# Journal des modifications — TCG Manager

Chaque version est listée avec ce qui a été ajouté, corrigé ou modifié. Le design n'est jamais modifié sans validation.

## 0.5.2 — 15/12/2026 · Lot 5 : ventes de plusieurs cartes

**Ajouté**
- Transactions : les lignes vendues ensemble partagent un numéro de vente (`venteId`, dans les données de la carte, aucune nouvelle table ni migration SQL). Les anciennes ventes restent valides : chacune apparaît comme une transaction d'une ligne.
- « Vendre la sélection » (barre de sélection multiple) : une fenêtre avec, pour chaque ligne, la quantité vendue (jusqu'au stock) et son prix de vente total ; pour toute la vente, la plateforme, la date, les frais de plateforme et de port. Résumé en direct (nombre de cartes, total, frais, recettes nettes, bénéfice si les coûts sont connus, cartes sans prix d'achat). Le prix de chaque ligne suit sa quantité tant qu'il n'a pas été saisi.
- Prix global du lot : montant réparti entre les lignes au prorata de la cote (parts égales si aucune cote), au centime près.
- Frais répartis entre les lignes au prorata du prix de vente (méthode du plus grand reste : la somme est toujours exacte). Le calcul du bénéfice par ligne reste celui du lot 4.
- Mise à jour de l'inventaire identique à la vente rapide : ligne entière vendue, ou découpe avec le reste conservant son statut.
- « Historique des ventes » dans Mes données : transactions (plus récentes d'abord, 30 par page), détail des lignes avec frais et bénéfice, bouton « Annuler la vente ».
- Annulation d'une vente : retour « En stock » (ou « En vente » si un prix affiché existe), prix de vente, date, frais et numéro effacés, puis recollage avec une ligne identique (même carte, statut, emplacement et coût d'achat, sans perdre de photo ni de note). Un coût d'achat différent ou une photo propre à la ligne empêchent le recollage.
- Colonne « N° de vente » ajoutée en fin de fichier (xlsx, csv, json). À l'import, les lignes de même numéro forment une vente. Les numéros d'un fichier externe (1, 2, 3…) sont préfixés pour ne jamais se mélanger aux ventes existantes ; ceux de l'appli (`vte_…`) sont conservés. Un numéro invalide est ignoré et signalé.

**Corrigé**
- Repasser à la main une ligne vendue à un autre statut (menu de statut, bouton mobile, sélection multiple, formulaire) demande maintenant de confirmer l'annulation de la vente : prix, date, frais et numéro sont effacés, au lieu de rester orphelins dans les données et les exports.

**Modifié**
- La vente rapide utilise le même moteur que la vente multi-cartes (numéro de vente créé, frais répartis). Comportement visible inchangé.

**Sécurité**
- Nouvelles actions d'écriture (`selSellMulti`, `msApply`, `salesCancel`) bloquées en mode démonstration. Noms, extensions et plateformes échappés dans l'historique. Quantités, prix, frais et date contrôlés avant toute vente.

**Inchangé** : design, connexion Supabase, synchronisation, service worker, calculs financiers du lot 4.

## 0.5.1 — 14/12/2026 · Lot 4 : finances

**Ajouté**
- Quatre champs optionnels par carte, stockés dans les données de la carte (aucune migration SQL, les cartes existantes ne changent pas) :
  - prix d'achat et frais d'achat, **par carte** (comme la cote et le prix affiché), donc le coût d'une ligne reste juste après une vente partielle ;
  - frais de plateforme et frais de port, saisis à la vente (**total** de la ligne vendue).
- Module de calcul unique (`finLine`, `finTotals`), en centimes, utilisé par le tableau de bord, le récap PDF et l'export :
  - total des achats = Σ prix d'achat × quantité (hors frais) ;
  - dépenses annexes = frais d'achat + frais de plateforme et de port ;
  - valeur estimée du stock (inchangée) ;
  - chiffre d'affaires = Σ prix vendu (inchangé) ;
  - recettes nettes = chiffre d'affaires − frais de vente ;
  - **bénéfice réalisé** = recettes nettes − coût d'achat (prix + frais d'achat) des cartes vendues, uniquement pour les ventes dont le coût est renseigné ;
  - plus-value potentielle = (prix affiché, sinon cote) × quantité − coût d'achat, sur le stock avec coût renseigné.
- Les cartes vendues ou en stock **sans prix d'achat** ne sont pas comptées dans le bénéfice ni la plus-value ; leur nombre est indiqué dans une note.
- Tableau de bord : carte « Bénéfice réalisé » (grille à 5 colonnes quand elle est visible) et section « Rentabilité » détaillant les 7 indicateurs. Les deux restent masquées tant qu'aucun prix d'achat ni frais n'est saisi.
- Sélection multiple : bouton « Coût du lot » qui répartit le prix d'un lot (et ses frais) sur les cartes choisies, à parts égales par carte ou au prorata de la cote. Aperçu avec avertissement si un prix d'achat existe déjà.
- Vente rapide : champs frais de plateforme et frais de port, ligne « Bénéfice de cette vente » en direct quand le coût est connu.
- Récap PDF : recettes nettes et bénéfice quand des frais ou des coûts existent.
- Import (xlsx, csv, json) et exports : quatre colonnes ajoutées **à la fin** (« Frais de plateforme (€) », « Frais de port (€) », « Prix d'achat (€ / carte) », « Frais d'achat (€ / carte) »). Les anciens fichiers s'importent comme avant, sans avertissement de colonnes absentes. Feuilles « Tableau de bord » et « Récap mensuel » de l'export xlsx complétées quand des coûts existent.

**Corrigé**
- Le prix de la vente rapide suit désormais la quantité (avant : prix par carte, à corriger à la main si on vendait plusieurs cartes, ce qui sous-estimait le chiffre d'affaires).
- Libellé du formulaire : « Prix vendu (€, total) ».

**Sécurité**
- Les nouvelles actions d'écriture (`selSplitCost`, `splitApply`) sont bloquées en mode démonstration comme les autres. Montants négatifs refusés à la saisie, à l'import et à la restauration d'une sauvegarde .json.

**Inchangé** : design, connexion Supabase, synchronisation, service worker, export .xlsx existant (colonnes d'origine).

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
