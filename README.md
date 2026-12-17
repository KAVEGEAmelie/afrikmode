# AfrikMode

**Marketplace e-commerce multi-vendeurs dédiée à la mode africaine, avec ERP intégré.**

Projet de fin d'études — Licence Professionnelle en Génie Logiciel et Systèmes d'Information (IAI-Togo, 2026).

AfrikMode permet à des créateurs et boutiques de mode africaine de vendre leurs produits en ligne, de gérer leur activité (produits, stocks, commandes) et d'être payés automatiquement par Mobile Money.

![Flux financier AfrikMode](flux-financier-afrikmode.png)

## Fonctionnalités

- **Clients** : catalogue et recherche de produits, panier synchronisé en temps réel, commande et paiement en ligne, suivi des commandes, avis.
- **Vendeurs** : création de boutique, gestion des produits et des stocks, suivi des commandes et des ventes, reversements automatiques.
- **Administrateurs** : validation des vendeurs, gestion des catégories, des utilisateurs et des commandes, tableau de bord.
- **Module ERP** : gestion des vendeurs, des produits et des commandes.
- **Paiement** : intégration FedaPay (Mobile Money) et système de commissions pour les reversements aux vendeurs.
- **Sécurité** : authentification JWT avec rafraîchissement du token, double authentification (2FA), protection CSRF, limitation de requêtes.
- **Temps réel** : notifications et messagerie via Socket.IO.

## Technologies

| Partie | Technologies |
|---|---|
| Frontend | Angular 20, Angular Material, NgRx, RxJS, Socket.IO client |
| Backend | Node.js, Express, REST + GraphQL (Apollo), Knex, Socket.IO, Swagger |
| Base de données | PostgreSQL, Redis (files de tâches avec Bull) |
| Paiement | FedaPay (Mobile Money) |
| Autres | JWT, bcrypt, Multer et Sharp (images), Nodemailer, PDFKit, Docker |

## Structure du dépôt

```
backend/                                  API Node.js / Express (port 3001)
thesymo-platform/afrikmode-client-app/    Application Angular (port 4200)
GUIDE_*.md                                Guides client, vendeur, admin et installation
```

## Installation rapide

Prérequis : Node.js 20+, PostgreSQL 14+, Git.

```bash
git clone https://github.com/KAVEGEAmelie/afrikmode.git
cd afrikmode

# Dépendances
cd backend && npm install
cd ../thesymo-platform/afrikmode-client-app && npm install
cd ../..

# Base de données
createdb -U postgres afrikmode_db

# Configuration : copier backend/.env.example et le remplir
```

Le guide complet est dans [GUIDE_INSTALLATION_COMPLETE.md](GUIDE_INSTALLATION_COMPLETE.md).

## Documentation

- [Guide client](GUIDE_CLIENT.md) · [Guide vendeur](GUIDE_VENDEUR.md) · [Guide administrateur](GUIDE_ADMIN.md)
- [Parcours utilisateurs](RAPPORT_PARCOURS_UTILISATEURS.pdf)
- [Scénario de démonstration](SCENARIO_DEMO_SOUTENANCE.md)

## Auteure

**KAVEGE Amélie** — Développeuse web et mobile, Lomé (Togo)

- GitHub : [KAVEGEAmelie](https://github.com/KAVEGEAmelie)
- Portfolio : [ameliekvg.vercel.app](https://ameliekvg.vercel.app)
- LinkedIn : [amkvg](https://www.linkedin.com/in/amkvg/)
