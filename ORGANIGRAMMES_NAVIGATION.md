# Organigrammes de Navigation — Plateforme Thesymo

Ce document contient des organigrammes (Mermaid) et une courte description des principaux flux pour chaque interface : Client, Vendeur et Administrateur.

---

## Principes
- Chaque organigramme montre les pages/sections principales et les flux usuels.
- Les descriptions qui suivent résument les chemins critiques (parcours d'achat, traitement de commande, modération plateforme).
- Les captures d'écran ont été retirées : les diagrammes sont suffisants pour la documentation fonctionnelle.

---

## 1) Interface Client

Description
- Objectif : permettre la découverte des produits, l'achat et le suivi des commandes.
- Points d'entrée : Accueil, Recherche, Notifications.

Organigramme (flux inclus)

```mermaid
flowchart TD
    A[Accueil]
    A --> B[Recherche/Filtre]
    A --> C[Catalogue / Catégories]
    B --> C
    C --> D[Détail produit]
    D --> E[Ajouter au panier]
    E --> F[Panier]
    F --> G[Commande]
    G --> H[Adresse]
    H --> I[Paiement]
    I --> J[Confirmation]

    subgraph Compte
        K[Connexion / Inscription]
        L[Tableau de bord]
        L --> M[Mes commandes]
        L --> N[Profil / Adresses]
    end

    A --> K
    K --> L
    M --> O[Suivi commande]
    O --> P[Évaluer / Retour]

    style A fill:#f9f,stroke:#333,stroke-width:1px
    style J fill:#cfc,stroke:#333
```

Flux principaux (résumé)
- Découverte : Accueil → Catalogue → Produit
- Achat : Produit → Panier → Commande → Paiement → Confirmation
- Gestion : Connexion → Tableau de bord → Mes commandes / Profil

---

## 2) Interface Vendeur

Description
- Objectif : gérer la boutique, les produits et le traitement des commandes.
- Points d'entrée : Connexion vendeur, Notifications commande.

Organigramme (flux inclus)

```mermaid
flowchart TD
    A[Connexion Vendeur] --> B[Tableau de bord]
    B --> C[Produits]
    B --> D[Commandes]
    B --> E[Finances]
    B --> F[Marketing]
    C --> C1[Liste produits]
    C --> C2[Ajouter produit]
    C1 --> C3[Modifier produit]
    C3 --> C4[Gérer stock / variantes]

    D --> D1[Commandes - Nouvel ordre]
    D --> D2[En préparation]
    D --> D3[Expédiées]
    D1 --> D1a[Accepter / Refuser]
    D1a --> D1b[Préparer → Expédier]
    D1b --> D3

    E --> E1[Solde]
    E --> E2[Retrait]

    style B fill:#fffae6,stroke:#333
    style D3 fill:#cfe
```

Flux principaux (résumé)
- Catalogue produit : Liste → Ajouter / Modifier → Stock
- Commandes : Nouvelle → Accepter → Préparer → Expédier → Livré
- Finances : Solde → Retrait / Historique

---

## 3) Interface Administrateur

Description
- Objectif : superviser la plateforme (utilisateurs, vendeurs, produits, commandes, finances, contenu).
- Points d'entrée : Connexion admin, Alertes système.

Organigramme (flux inclus)

```mermaid
flowchart TD
    A[Connexion Admin] --> B[Tableau de bord]
    B --> C[Gestion utilisateurs]
    B --> D[Gestion vendeurs]
    B --> E[Produits]
    B --> F[Commandes]
    B --> G[Finances]
    B --> H[Contenu & Marketing]
    C --> C1[Liste utilisateurs]
    C1 --> C2[Détail → Modifier / Suspendre]
    D --> D1[Demandes → Approuver / Rejeter]
    E --> E1[Liste produits → Modération]
    F --> F1[Toutes commandes → Litiges / Remboursements]
    G --> G1[Commissions → Transactions]

    style B fill:#eef
    style F1 fill:#fdd
```

Flux principaux (résumé)
- Modération : Produits / Signaux → Action (modifier / retirer)
- Opérations : Commandes → Litiges → Remboursement
- Gouvernance : Vendeurs → Validation / Sanction

---

## Légende & remarques
- Flèches : chemin de navigation ou flux d'action.
- Les organigrammes mettent l'accent sur les parcours critiques (achat, traitement commande, modération).
- Authentification requise pour Vendeur et Admin ; 2FA recommandé pour comptes sensibles.

Si tu veux, je peux :
- générer des SVG/PNG exportés des diagrammes pour inclusion dans la documentation,
- ou découper chaque organigramme en images séparées et ajouter un court guide d'utilisation.

