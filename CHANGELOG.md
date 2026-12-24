# Journal des modifications — TCG Manager

Chaque version est listée avec ce qui a été ajouté, corrigé ou modifié. Le design n'est jamais modifié sans validation.

## 0.5.8 — 22/12/2026 · Annonce de lot

**Ajouté**
- **Un lot = des lignes « En vente » liées par un identifiant** (`lotId`, dans les données de chaque carte : aucune nouvelle table, aucune migration). Le **prix du lot est la somme des prix de ses lignes** (prix par carte × quantité) : il n'y a jamais deux prix à tenir à jour.
- **« Annonce de lot »** dans la barre de sélection multiple : fenêtre avec plateforme, prix du lot (proposé à partir des prix affichés, sinon de la cote), coût d'achat et marge en direct, et « Aussi publié sur … ». À la validation, les lignes passent « En vente », la date de mise en vente est posée, le prix est réparti **au prorata de la cote au centime près** (parts égales si aucune cote ; prix par carte à 4 décimales, total exact) et l'historique des prix retient « mise en vente » ou « modification ». Refus clairs : moins de deux lignes, ligne vendue, ligne déjà dans un lot, prix absent ; confirmation sous le coût d'achat.
- **Texte du lot** dans la fenêtre d'annonce existante (bascule Vinted/Cardmarket masquée) : titre « Lot de N cartes Pokémon - extension » (une ou deux licences, sinon « à collectionner »), description avec la liste (« • 3× Pikachu (58/102) — Set de Base · Bon · FR », notes comprises), prix du lot et mention d'envoi, copie en un geste. **Partage des photos du lot** : une photo par carte d'abord, 10 maximum.
- **Onglet Alertes** : un lot est **un seul élément** (niveau de sa ligne la plus ancienne, compteurs, badge de l'onglet et bloc « À faire » comptés une fois). Boutons : « -10 % & Relancer » (total arrondi à 0,5 €, réparti proportionnellement aux prix actuels, avertissement sous le coût d'achat, historique « relance » sur chaque ligne), « Vendu », « Modifier le prix du lot », « Réserver » / « Annuler la réservation » (toutes les lignes), « Texte de l'annonce », « Dissoudre le lot ».
- **Vendre le lot** : ouvre la vente de plusieurs cartes avec les lignes du lot sélectionnées, la plateforme du lot et le prix du lot réparti. La vente garde un numéro de vente commun, l'historique des ventes et les calculs de bénéfice habituels.
- **Fiche d'une carte** : encart « Fait partie d'un lot de N cartes · prix du lot » avec « Texte de l'annonce » et « Retirer du lot ».
- **Nettoyage automatique** : une ligne qui n'est plus « En vente » (statut, vente, annulation…) quitte son lot ; un lot de moins de deux lignes est dissous. Vendre une seule carte d'un lot la fait sortir du lot, le reste continue.
- **« À vérifier »** : un lot est jugé dans son ensemble (une photo sur l'une des lignes suffit, prix du lot comparé au coût d'achat total, plateformes différentes). Plus de faux « sans photo », « sous le coût » ou « doublon de prix » ligne par ligne.
- **Import et export** : colonne « N° de lot » en dernière position (xlsx, csv, sauvegarde .json). À l'import, les lignes de même numéro forment un lot ; les numéros d'un fichier externe sont préfixés (`lot_i…`), ceux de l'appli (`lot_…`) sont conservés ; numéro invalide ou hors annonce ignoré et signalé.

**Modifié**
- Rappel « Retire les autres annonces » : les cartes vendues ensemble sur les mêmes plateformes sont regroupées en une ligne (« 3 cartes (dont Pikachu) · Cardmarket »).
- Les lignes d'un lot ne se regroupent pas avec d'autres lignes (« ligne dans un lot »).

**Sécurité**
- Nouvelles actions d'écriture (`selLotCreate`, `lotCreateApply`, `bumpLot`, `lotPriceApply`, `toggleLotReserve`, `lotDissolve`, `lotRemoveLine`) bloquées en mode démonstration. Identifiants de lot revalidés à l'import et dans la sauvegarde .json ; tous les textes affichés échappés.

**Inchangé** : design, connexion Supabase, synchronisation, service worker, calculs financiers, ventes, historique des ventes. Cette version clôt le plan d'amélioration.

## 0.5.7 — 20/12/2026 · Lot 9 : tableau de bord et automatisations

**Ajouté**
- **Bloc « À faire »** en haut du tableau de bord, au style des cartes existantes : cartes à trier (quantités additionnées), annonces à relancer (dont urgentes ; une annonce réservée n'est pas comptée), points à vérifier, lignes identiques qui peuvent être regroupées. Chaque ligne s'ouvre d'un toucher (Trier, Alertes, ou l'aperçu de regroupement avec les lignes concernées déjà sélectionnées). Sans rien à faire : « Tout est à jour ✓ ». La détection des lignes à regrouper compare par paquets de cartes identiques : 6 000 lignes en moins de 1,5 s.
- **Période pour les ventes** (Tout, Ce mois, 3 derniers mois = mois en cours et deux précédents, Cette année) : elle s'applique à la carte « Ventes réalisées » et à son écart cote, à la carte « Bénéfice réalisé » et au groupe « Ventes » de la Rentabilité (chiffre d'affaires, frais de vente, recettes nettes, bénéfice). Le stock, les achats, les frais d'achat et la plus-value restent des états actuels. Une vente sans date n'entre que dans « Tout », avec une note ; la période est mémorisée sur l'appareil.
- **Date d'achat** (`dateAchat`, facultative) : champ « Acheté le » dans la fiche (prérempli à aujourd'hui pour une nouvelle carte), date proposée dans « Coût du lot », colonne « Date d'achat » à la fin des fichiers xlsx et csv, import (jj/mm/aa, ISO…) et sauvegarde .json revalidés. Deux lignes dont la date d'achat diffère ne se regroupent pas, et l'annulation d'une vente ne recolle pas une ligne à du stock acheté un autre jour.
- **Graphique mensuel** : barres « Achats » (sky) à côté des « Recettes » dès qu'une carte avec coût a une date d'achat, légende, montant des achats sous chaque mois, note sur les cartes au coût sans date d'achat.
- **Extensions** : toutes les extensions sont consultables (« Afficher tout (N extensions) » / « Réduire » au-delà de 6).
- **Automatisation** : passer des cartes « En vente » par la sélection multiple reprend la cote comme prix affiché (si elle existe et si aucun prix n'est saisi) et inscrit « mise en vente » dans l'historique des prix. Une annonce déjà en vente n'est pas modifiée ; une carte sans cote reste sans prix et est signalée dans « À vérifier ».

**Modifié**
- **Source de calcul unique** : le tableau de bord, la Rentabilité et l'export Excel utilisent le même modèle (`dashModel`, `finTotals`), y compris la valeur du stock, les annonces en ligne et la cote des cartes vendues. Les tests comparent les trois.
- **Rentabilité** en deux groupes, « Ventes · période » et « Achats et stock · actuels ». La ligne « Dépenses annexes » est répartie en « Frais d'achat » et « Frais de vente » ; l'export Excel garde « Dépenses annexes ».

**Corrigé**
- Le graphique mensuel couvre six mois consécutifs, mois sans vente compris (avant : seulement les mois avec une vente), avec des barres proportionnelles (la hauteur minimale de 15 % faussait les écarts). Les ventes sans date sont signalées sous le graphique (avant : barre « N/A »). Cliquer sur un mois absent de la liste ne vide plus le choix.

**Inchangé** : design, connexion Supabase, synchronisation, service worker, import et export existants, finances et ventes.

## 0.5.6 — 19/12/2026 · Inventaire plus lisible sur téléphone

**Amélioré (téléphone uniquement, moins de 768 px de large)**
- La **recherche** occupe toute la largeur sur la première ligne. Avant, elle était écrasée entre « Sélectionner » et le tri jusqu'à ne plus montrer que son icône.
- La deuxième ligne regroupe « Sélectionner », un bouton **« Filtres »** et le **tri**. Le tri est maintenant contenu dans l'écran (il dépassait du cadre).
- Les **filtres** sont repliés derrière le bouton « Filtres », qui affiche une pastille avec le nombre de filtres actifs (licence, extension, emplacement, plateforme, état, langue, rareté, alerte). Ouverts, ils s'affichent sur **deux colonnes** ; « Mes vues » et « Réinitialiser » prennent toute la largeur. La recherche et les pastilles de statut restent toujours visibles et ne sont pas comptées dans la pastille.
- La ligne des **totaux** ne coupe plus un montant en deux (« 100,00 » / « € ») : chaque bloc passe à la ligne entier.

**Inchangé** : ordinateur et tablette (768 px et plus), couleurs, polices, tailles de champs (16 px sur téléphone, pour éviter le zoom automatique de Safari), logique de recherche et de filtrage, données, import et export, synchronisation, service worker.

## 0.5.5 — 19/12/2026 · Lot 8 : recherche, filtres et vues

**Ajouté**
- **Recherche tolérante** : accents et majuscules ignorés (« etoile » trouve « Étoile »), plusieurs mots dans n'importe quel ordre (tous doivent apparaître), « 143/147 » inchangé. Elle cherche maintenant dans le nom, le n°, l'extension, la licence, la rareté, l'édition, la langue, l'état, la plateforme, le statut, l'emplacement, l'emplacement d'origine des cartes vendues et les notes.
- **Filtres Langue et Rareté** (listes construites à partir de l'inventaire), combinables avec les autres et pris en compte par « Réinitialiser ».
- **« Non rangé »** dans la liste des emplacements : cartes sans emplacement, hors cartes vendues (elles ont quitté leur emplacement).
- **Quatre tris** : « Extension puis n° » (ordre naturel : 2/102 avant 10/102), « Prix d'achat ↓ », « Quantité ↓ » et « Vendu récemment ». Les cartes sans la donnée passent toujours en fin de liste ; les tris existants sont inchangés.
- **Tri mémorisé** d'une ouverture à l'autre (préférence `invSort`, valeur inconnue ignorée). Les filtres ne sont volontairement pas restaurés automatiquement.
- **« Mes vues »** : enregistrer la combinaison actuelle (statut, recherche, licence, extension, emplacement, plateforme, état, langue, rareté, alerte, tri) sous un nom, l'appliquer en un toucher, la remplacer (confirmation) ou la supprimer (fenêtre « Gérer les vues »). 20 vues au maximum, 40 caractères par nom. Un critère qui n'existe plus est signalé à l'application. Les vues sont stockées dans les préférences de l'appareil (`invViews`), comme les seuils d'alerte et les emplacements personnalisés : elles ne se synchronisent pas entre appareils et rien n'est enregistré en mode démonstration.

**Inchangé** : données, import et export, finances, ventes, annonces, design, connexion Supabase, synchronisation, service worker.

## 0.5.4 — 16/12/2026 · Lot 7 : annonces

**Ajouté**
- **Historique des prix affichés** (`prixHistorique`, 40 entrées maximum) : chaque mise en vente, relance, modification de prix ou changement dans la fiche est enregistré (date, prix, motif). L'ancien prix est mémorisé à sa date de mise en vente lors de la première relance. Affiché dans la fiche de la carte, conservé dans la sauvegarde .json (revalidé à l'import), absent des fichiers Excel et CSV.
- **Modifier le prix** : bouton dans chaque annonce de l'onglet Alertes. Fenêtre avec le coût d'achat par carte et la marge avant frais ; confirmation si le prix passe sous le coût ; la date de relance est remise à aujourd'hui.
- **Relance -10 %** : affiche l'ancien prix, l'enregistre dans l'historique, prévient si le nouveau prix passe sous le coût d'achat, et refuse une annonce réservée.
- **Annonce réservée** (`reserveDepuis`) : simple repère sur une ligne « En vente », sans nouveau statut. Boutons « Réserver » / « Annuler la réservation » dans l'onglet Alertes et champ « Annonce réservée depuis » dans la fiche. Une annonce réservée est au niveau « OK » (plus d'alerte de relance) avec le badge « Réservée · Nj ». La réservation disparaît dès que l'annonce n'est plus « En vente » (statut, sélection multiple, fiche, vente) et n'est pas copiée par « Dupliquer ».
- **« À vérifier »** en haut de l'onglet Alertes (masqué quand tout va bien, 15 lignes affichées) : annonce sans prix affiché, sans plateforme ou sans photo ; prix affiché inférieur au coût d'achat ; réservation de plus de 3 jours ; même carte, même état, à des prix différents ; vente enregistrée sans prix ou sans date. Chaque ligne a un bouton « Ouvrir » vers la fiche.
- **Annonces croisées** : dans la fenêtre d'annonce, « Aussi publiée sur » (Vinted, Cardmarket, eBay, Leboncoin, Main propre). À la vente complète d'une ligne (vente rapide ou multi-cartes), une fenêtre « Retire les autres annonces » liste les plateformes concernées, sauf celle de la vente. Pas de rappel pour une vente partielle. « aussi sur … » apparaît dans l'onglet Alertes.
- **Annonce liée à la vente** : dans l'historique des ventes, chaque ligne indique « mise en vente le … · vendue en N jours » et « affiché X → vendu Y / carte » quand les données existent.

**Corrigé**
- La relance ne faisait que remplacer le prix, sans trace ni avertissement sous le coût d'achat.
- Repasser une annonce réservée à un autre statut par la fiche n'effaçait pas la réservation (détecté par les tests avant livraison).

**Sécurité**
- Nouvelles actions d'écriture (`toggleReserve`, `priceEditApply`, `toggleAlso`) bloquées en mode démonstration. Tous les textes affichés (noms, plateformes, messages) sont échappés. Sauvegarde .json : historique, dates de réservation et plateformes revalidés (types, dates, motifs et plateformes autorisés seulement, 40 entrées maximum).

**Inchangé** : design, connexion Supabase, synchronisation, service worker, calculs financiers, import et export Excel et CSV. L'annonce de lot est reportée à un lot à part.

## 0.5.3 — 15/12/2026 · Lot 6 : exemplaires et sortie d'emplacement

**Étude (option retenue : A)** : une ligne reste un groupe d'exemplaires identiques (carte, état, statut, emplacement, coût). Aucune migration, compatible avec les ventes, les finances, l'import/export, la synchro et le hors-ligne. Écartées : une ligne par exemplaire partout (≈ 540 octets par ligne, stockage local limité à environ 5 Mo) et une table d'exemplaires dans Supabase (migration SQL, règles d'accès, synchro).

**Ajouté**
- **Séparer des exemplaires** : bouton (icône « calques ») sur les lignes de plusieurs cartes non vendues, à côté de « Dupliquer ». On choisit le nombre d'exemplaires à détacher (1 à quantité − 1) ; la nouvelle ligne reprend tous les champs (photos copiées) et sa fiche s'ouvre pour modifier état, coût, statut ou emplacement.
- **Tout éclater** : une ligne de N cartes devient N lignes d'une carte (confirmation, 200 cartes maximum).
- **Regrouper** (sélection multiple) : aperçu « N lignes → M lignes » et recollage des lignes identiques (même carte, état, statut, emplacement, coût d'achat, prix affiché et plateforme, sans perte de photo ni de note). Les lignes qui restent séparées sont listées avec la raison (« état différent », « coût d'achat différent », « ligne vendue »…).
- **Autres exemplaires de cette carte** : dans la fiche d'une carte, liste des autres lignes de la même carte (quantité, état, coût d'achat, statut, prix de vente) ; toucher une ligne l'ouvre, avec confirmation si la fiche en cours a des modifications non enregistrées.
- **Sortie d'emplacement à la vente** : une carte vendue (vente rapide, vente multi-cartes ou statut « Vendu » dans le formulaire) sort de son emplacement ; l'ancien emplacement est conservé (`ancienEmplacement`). Le reste d'une ligne partiellement vendue garde son emplacement. L'historique indique « sortie de … » et annuler la vente remet chaque carte à sa place (avant le recollage avec le stock identique).
- Export xlsx et csv : la colonne « Emplacement » d'une vente contient l'emplacement d'origine ; à l'import, une ligne vendue le remet dans `ancienEmplacement`. La sauvegarde .json conserve les deux champs.

**Corrigé**
- Un emplacement n'est plus proposé (listes) ni compté (message de suppression d'un emplacement) à cause de cartes déjà vendues ; supprimer un emplacement nettoie aussi la mémoire des ventes qui y étaient rangées.
- Enregistrer la fiche d'une carte vendue ne lui réattribue plus l'emplacement par défaut « Classeur ».
- L'avertissement « ligne identique » d'un fichier importé tient maintenant compte du coût d'achat.

**Inchangé** : design, connexion Supabase, synchronisation, service worker, calculs financiers. Les ventes enregistrées avant cette version gardent leur emplacement dans les données (elles sont déjà exclues du rangement).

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
