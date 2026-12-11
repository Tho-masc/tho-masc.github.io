# 🎴 TCG Manager

**TCG Manager** est une application web progressive (PWA) destinée à la gestion d'une collection de cartes à collectionner.

L'objectif est de centraliser le suivi de son inventaire, de ses achats, de ses ventes et de ses annonces, dans une interface simple, moderne et accessible aussi bien sur ordinateur que sur smartphone.

L'application est conçue pour être installable sur iPhone depuis Safari, directement sur l'écran d'accueil, comme une application classique.

## ✨ Fonctionnalités

### 📦 Gestion de collection
- Ajouter et gérer ses cartes.
- Consulter son inventaire.
- Suivre l'évolution de sa collection.
- Associer des photos aux cartes.
- Retrouver facilement ses cartes.

### 💰 Suivi des achats et des ventes
- Enregistrer ses achats.
- Suivre les dépenses liées à sa collection.
- Enregistrer les ventes.
- Suivre les recettes et les bénéfices.

### 🏷️ Gestion des annonces
- Préparer et suivre ses annonces.
- Suivre les cartes mises en vente.
- Centraliser les informations nécessaires à la vente.

### 📊 Progression et statistiques
- Visualiser l'évolution de sa collection.
- Suivre ses achats et ses ventes.
- Consulter des indicateurs de progression.

### 📱 Application mobile (PWA)
- Installation sur l'écran d'accueil de l'iPhone.
- Utilisation depuis Safari.
- Interface adaptée aux smartphones et aux ordinateurs.
- Expérience proche d'une application native.

## 🛠️ Technologies

Le projet s'appuie sur les technologies suivantes :

- **HTML / CSS / JavaScript** : interface utilisateur.
- **PWA** : installation sur les appareils compatibles.
- **GitHub Pages** : hébergement du frontend.
- **Supabase** : backend, base de données PostgreSQL, authentification et stockage des photos.

> L'architecture cible sépare le frontend et le backend : le site est hébergé sur GitHub Pages tandis que les services Supabase sont destinés à être hébergés.

## 🏗️ Architecture du projet

```text
TCG-Manager/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/
│   ├── images/
│   └── icons/
├── manifest.json
├── service-worker.js
└── README.md
```

*Cette arborescence est indicative et pourra être adaptée à l'organisation réelle du dépôt.*

## 🚀 Installation

### Accéder à l'application

L'application sera accessible depuis son adresse GitHub Pages.

### Installation sur iPhone

1. Ouvrir l'application dans Safari.
2. Appuyer sur le bouton de partage.
3. Sélectionner **Sur l'écran d'accueil**.
4. Valider l'ajout.

L'application sera alors accessible depuis l'écran d'accueil de l'iPhone.

## 🔧 Configuration

Le frontend doit être configuré pour communiquer avec l'instance Supabase utilisée par le projet.

Les paramètres de connexion doivent être renseignés dans la configuration JavaScript de l'application :

- URL de l'instance Supabase.
- Clé publique (publishable key ou anon key selon la configuration).

**Important :** aucune clé `service_role`, aucun secret serveur et aucun mot de passe de base de données ne doivent être intégrés au frontend ou publiés dans ce dépôt.

## 📌 État du projet

Le projet est en cours de développement.

| Élément | État |
|---|---|
| Application web | En développement |
| Interface mobile | En développement |
| Installation PWA | Objectif du projet |
| Gestion de collection | En développement |
| Suivi des achats et ventes | En développement |
| Gestion des annonces | En développement |
| Backend Supabase auto-hébergé | Prévu |
| Hébergement frontend GitHub Pages | Prévu |

## 🎯 Objectif

Créer un outil personnel, pratique et évolutif permettant de gérer efficacement une collection de cartes à collectionner, de suivre ses investissements et de garder une vision claire de son activité.

---

**TCG Manager** – Toute sa collection, au même endroit. 🎴
