# 📖 GUIDE COMPLET - ADMINISTRATEUR

## 🎯 Vue d'ensemble
Ce guide documente **TOUTES** les actions, fonctionnalités et droits disponibles pour les utilisateurs avec le rôle **ADMIN** ou **SUPER_ADMIN** sur la plateforme AfrikMode.

---

## 🔐 ACCÈS & AUTHENTIFICATION

### Accès Admin
- ✅ **Accéder au dashboard admin** (/admin/dashboard)
- ✅ **Voir le menu admin** avec toutes les sections
- ✅ **Navigation entre les sections** admin
- ✅ **Se déconnecter** de l'espace admin
- ✅ **Voir les logs** d'accès admin

### Rôles Admin
- ✅ **Admin** - Accès complet aux fonctionnalités
- ✅ **Super Admin** - Accès complet + privilèges système

---

## 📊 DASHBOARD ADMIN

### Vue d'Ensemble
- ✅ **Voir les KPIs globaux** :
  - Utilisateurs totaux
  - Vendeurs actifs
  - Commandes du jour
  - Revenus plateforme (commissions 10%)
  - Tickets support en attente
  - Produits actifs
  - Boutiques actives
  - Boutiques en attente
- ✅ **Voir les graphiques** :
  - Évolution utilisateurs
  - Ventes plateforme
  - Commissions générées
  - Commandes par mois
  - Revenus par mois
  - Utilisateurs par rôle
  - Boutiques par statut
- ✅ **Voir l'activité récente**
- ✅ **Voir les actions en attente**
- ✅ **Voir les top produits**
- ✅ **Voir les alertes** critiques

### Actions Rapides
- ✅ **Ajouter un utilisateur**
- ✅ **Ajouter une boutique**
- ✅ **Ajouter un produit**
- ✅ **Voir les commandes**
- ✅ **Voir les analytics**
- ✅ **Gérer les tickets support**

---

## 👥 GESTION DES UTILISATEURS

### Liste des Utilisateurs
- ✅ **Voir tous les utilisateurs** (/admin/users)
- ✅ **Filtrer les utilisateurs** par :
  - Rôle (client, vendor, admin, super_admin)
  - Statut (actif, suspendu, banni, pending)
  - Email vérifié
  - Date d'inscription
  - Pays
- ✅ **Rechercher un utilisateur** :
  - Par email
  - Par nom
  - Par ID
- ✅ **Trier les utilisateurs**
- ✅ **Voir la pagination**

### Détails Utilisateur
- ✅ **Voir les détails** complets d'un utilisateur
- ✅ **Voir l'historique** des actions
- ✅ **Voir les commandes** de l'utilisateur
- ✅ **Voir les produits** (si vendeur)
- ✅ **Voir les adresses**
- ✅ **Voir les tickets** support

### Actions sur les Utilisateurs
- ✅ **Créer un utilisateur** manuellement
- ✅ **Modifier un utilisateur** :
  - Informations personnelles
  - Email
  - Téléphone
  - Adresse
- ✅ **Changer le rôle** d'un utilisateur :
  - Client → Vendeur
  - Vendeur → Client
  - Client/Vendeur → Admin
- ✅ **Suspendre un compte** :
  - Temporairement
  - Avec raison
  - Date de fin (optionnel)
- ✅ **Activer un compte** suspendu
- ✅ **Bannir un utilisateur** :
  - Définitivement
  - Avec raison
- ✅ **Réinitialiser le mot de passe** d'un utilisateur
- ✅ **Forcer la vérification** d'email
- ✅ **Supprimer un compte** (soft delete)
- ✅ **Restaurer un compte** supprimé

### Export & Rapports
- ✅ **Exporter la liste** des utilisateurs (CSV/Excel)
- ✅ **Générer un rapport** utilisateurs
- ✅ **Voir les statistiques** :
  - Nouveaux inscrits
  - Utilisateurs actifs
  - Taux de conversion
  - Répartition par rôle

---

## 🏪 VALIDATION DEMANDES VENDEURS

### Liste des Candidatures
- ✅ **Voir toutes les candidatures** (/admin/vendor-requests)
- ✅ **Filtrer par statut** :
  - En attente
  - En examen
  - Approuvées
  - Rejetées
  - Informations demandées
- ✅ **Rechercher une candidature**
- ✅ **Trier les candidatures**

### Détails Candidature
- ✅ **Voir les détails** complets :
  - Informations du demandeur
  - Nom boutique souhaité
  - Description
  - Type d'entreprise
  - Catégories produits prévues
  - Documents fournis (téléchargeables)
  - Date de soumission
  - Numéro de candidature
- ✅ **Télécharger les documents** :
  - Pièce d'identité
  - Justificatif de domicile
  - Certificat d'entreprise

### Actions sur les Candidatures
- ✅ **Approuver une candidature** :
  - Changer le rôle en "vendor"
  - Créer le profil vendeur
  - Activer la boutique
  - Envoyer un email de confirmation
- ✅ **Rejeter une candidature** :
  - Ajouter une raison de rejet
  - Envoyer un email de notification
- ✅ **Demander des informations** supplémentaires :
  - Ajouter un message
  - Changer le statut en "info_requested"
- ✅ **Mettre en examen** (statut "under_review")
- ✅ **Ajouter des notes** internes

---

## 🏬 GESTION DES BOUTIQUES

### Liste des Boutiques
- ✅ **Voir toutes les boutiques** (/admin/stores)
- ✅ **Filtrer par** :
  - Statut (active, pending, suspended, banned)
  - Vérifiée/Non vérifiée
  - Vendeur
  - Pays
  - Date de création
- ✅ **Rechercher une boutique**
- ✅ **Trier les boutiques**

### Détails Boutique
- ✅ **Voir les détails** complets
- ✅ **Voir les produits** de la boutique
- ✅ **Voir les commandes** de la boutique
- ✅ **Voir les revenus** de la boutique
- ✅ **Voir les avis** reçus
- ✅ **Voir l'historique** des modifications

### Actions sur les Boutiques
- ✅ **Créer une boutique** manuellement
- ✅ **Modifier une boutique** :
  - Informations
  - Statut
  - Paramètres
- ✅ **Vérifier une boutique** (badge vérifié)
- ✅ **Suspendre une boutique** :
  - Temporairement
  - Avec raison
  - Date de fin
- ✅ **Réactiver une boutique** suspendue
- ✅ **Bannir une boutique** :
  - Définitivement
  - Avec raison
- ✅ **Supprimer une boutique**
- ✅ **Voir les statistiques** de la boutique

---

## 📦 GESTION DES PRODUITS

### Liste des Produits
- ✅ **Voir tous les produits** (/admin/products)
- ✅ **Filtrer par** :
  - Vendeur
  - Catégorie
  - Statut (actif, brouillon, supprimé)
  - En stock/Rupture
  - Date de création
- ✅ **Rechercher un produit**
- ✅ **Trier les produits**

### Détails Produit
- ✅ **Voir les détails** complets
- ✅ **Voir le vendeur**
- ✅ **Voir les commandes** contenant ce produit
- ✅ **Voir les avis** du produit
- ✅ **Voir l'historique** des modifications

### Actions sur les Produits
- ✅ **Créer un produit** manuellement
- ✅ **Modifier un produit**
- ✅ **Désactiver un produit** (modération)
- ✅ **Réactiver un produit**
- ✅ **Supprimer un produit**
- ✅ **Mettre en vedette** un produit
- ✅ **Retirer de la vedette**
- ✅ **Modérer le contenu** :
  - Vérifier les images
  - Vérifier la description
  - Vérifier le prix

### Modération Contenu
- ✅ **Voir les signalements** de produits
- ✅ **Examiner un produit** signalé
- ✅ **Approuver un produit** signalé
- ✅ **Rejeter un produit** signalé
- ✅ **Supprimer un produit** inapproprié

---

## 🛒 GESTION DES COMMANDES

### Liste des Commandes
- ✅ **Voir toutes les commandes** (/admin/orders)
- ✅ **Filtrer par** :
  - Statut
  - Vendeur
  - Client
  - Date
  - Montant
- ✅ **Rechercher une commande**
- ✅ **Trier les commandes**

### Détails Commande
- ✅ **Voir les détails** complets :
  - Client
  - Vendeur
  - Produits
  - Quantités
  - Prix
  - Adresse de livraison
  - Statut
  - Historique des statuts
- ✅ **Voir le montant total**
- ✅ **Voir la commission** plateforme (10%)
- ✅ **Voir le montant vendeur** (90%)

### Actions sur les Commandes
- ✅ **Modifier une commande**
- ✅ **Annuler une commande** :
  - Avec remboursement
  - Sans remboursement
- ✅ **Changer le statut** manuellement
- ✅ **Voir l'historique** des modifications
- ✅ **Exporter les commandes** (CSV/Excel)
- ✅ **Générer un rapport** commandes

---

## 💰 GESTION PAIEMENTS & COMMISSIONS

### Finances Plateforme
- ✅ **Voir le solde** de la plateforme (/admin/finances)
- ✅ **Voir les commissions** totales générées
- ✅ **Voir les commissions** par période
- ✅ **Voir le graphique** d'évolution

### Paiements Vendeurs
- ✅ **Voir les paiements** en attente
- ✅ **Voir l'historique** des paiements
- ✅ **Approuver un paiement** vendeur
- ✅ **Rejeter un paiement** vendeur
- ✅ **Valider manuellement** un paiement

### Détails par Commande
- ✅ **Voir les détails** financiers :
  - Montant total commande
  - Commission prélevée (10%)
  - Date de commission
  - Statut (pending/available)
  - Montant net vendeur (90%)

### Rapports Financiers
- ✅ **Générer un rapport** financier
- ✅ **Voir les commissions** par mois
- ✅ **Voir les commissions** par vendeur
- ✅ **Exporter les données** (PDF/Excel)
- ✅ **Voir les statistiques** :
  - Total commissions
  - Moyenne par commande
  - Évolution mensuelle

---

## 🎫 GESTION DES COUPONS

### Liste des Coupons
- ✅ **Voir tous les coupons** (/admin/coupons)
- ✅ **Filtrer par** :
  - Statut (actif, inactif, expiré)
  - Type (pourcentage, montant fixe)
  - Date de création
- ✅ **Rechercher un coupon**

### Création de Coupon
- ✅ **Créer un coupon** (/admin/coupons/create)
- ✅ **Définir le code** (ex: BIENVENUE10)
- ✅ **Choisir le type** :
  - Pourcentage de réduction
  - Montant fixe
- ✅ **Définir la valeur** de réduction
- ✅ **Définir les conditions** :
  - Montant minimum d'achat
  - Limite d'utilisation totale
  - Limite par utilisateur
- ✅ **Définir les dates** (début/fin)
- ✅ **Choisir les utilisateurs** éligibles :
  - Tous
  - Premiers achats uniquement
  - Utilisateurs spécifiques
- ✅ **Activer/Désactiver** le coupon

### Gestion des Coupons
- ✅ **Modifier un coupon**
- ✅ **Désactiver un coupon**
- ✅ **Supprimer un coupon**
- ✅ **Voir les statistiques** :
  - Nombre d'utilisations
  - Montant total économisé
  - Liste des commandes avec coupon

---

## 🎫 GESTION DES TICKETS SUPPORT

### Liste des Tickets
- ✅ **Voir tous les tickets** (/admin/support)
- ✅ **Filtrer par** :
  - Statut (ouvert, en cours, fermé)
  - Priorité
  - Utilisateur
  - Catégorie
  - Date
- ✅ **Rechercher un ticket**

### Détails Ticket
- ✅ **Voir les détails** complets :
  - Utilisateur
  - Sujet
  - Catégorie
  - Priorité
  - Statut
  - Messages échangés
  - Pièces jointes
  - Historique

### Actions sur les Tickets
- ✅ **Répondre à un ticket**
- ✅ **Assigner un ticket** à un admin
- ✅ **Changer le statut** :
  - Ouvert
  - En cours
  - Fermé
- ✅ **Changer la priorité**
- ✅ **Fermer un ticket**
- ✅ **Rouvrir un ticket**
- ✅ **Ajouter des notes** internes
- ✅ **Envoyer des fichiers** en réponse

### Notifications
- ✅ **Envoyer une notification** email au client
- ✅ **Voir les notifications** envoyées

---

## 📢 GESTION DES NOTIFICATIONS

### Notifications Globales
- ✅ **Envoyer une notification** globale (/admin/notifications)
- ✅ **Choisir les destinataires** :
  - Tous les utilisateurs
  - Tous les vendeurs
  - Tous les clients
  - Segment spécifique
- ✅ **Créer le contenu** :
  - Titre
  - Message
  - Lien (optionnel)
- ✅ **Choisir le canal** :
  - Email
  - SMS
  - Notification in-app
  - Push notification

### Templates Emails
- ✅ **Voir les templates** disponibles
- ✅ **Créer un template** :
  - Confirmation commande
  - Expédition commande
  - Livraison commande
  - Validation vendeur
  - Réponse ticket support
- ✅ **Modifier un template**
- ✅ **Supprimer un template**

### Historique & Statistiques
- ✅ **Voir l'historique** des notifications
- ✅ **Voir les statistiques** :
  - Taux d'ouverture emails
  - Taux de clic
  - Notifications envoyées

---

## 📝 GESTION DU CONTENU

### Catégories
- ✅ **Voir toutes les catégories** (/admin/categories)
- ✅ **Créer une catégorie** :
  - Nom
  - Description
  - Image
  - Catégorie parente
  - Ordre d'affichage
- ✅ **Modifier une catégorie**
- ✅ **Supprimer une catégorie**
- ✅ **Réorganiser** l'ordre
- ✅ **Upload image** de catégorie

### Produits en Vedette
- ✅ **Voir les produits** en vedette
- ✅ **Ajouter un produit** en vedette
- ✅ **Retirer un produit** de la vedette
- ✅ **Réorganiser** l'ordre

---

## ⚙️ PARAMÈTRES SYSTÈME

### Configuration Générale
- ✅ **Voir les paramètres** (/admin/settings)
- ✅ **Modifier le nom** du site
- ✅ **Upload le logo** du site
- ✅ **Modifier le taux** de commission (10%)
- ✅ **Modifier la devise** par défaut
- ✅ **Modifier l'email** de contact
- ✅ **Ajouter les réseaux** sociaux

### Configuration Paiement
- ✅ **Configurer les méthodes** de paiement (/admin/payment-config)
- ✅ **Activer/Désactiver** une méthode
- ✅ **Configurer les clés** API :
  - Stripe
  - PayPal
  - Mobile Money (Mixx by Yas, MOOV Money, Orange Money, MTN)
- ✅ **Modifier les paramètres** de chaque méthode

### Configuration Livraison
- ✅ **Voir les zones** de livraison globales
- ✅ **Configurer les transporteurs** par défaut
- ✅ **Modifier les tarifs** par défaut

### Apparence
- ✅ **Modifier le thème** du site (/admin/appearance)
- ✅ **Choisir les couleurs** principales
- ✅ **Configurer le header** et footer
- ✅ **Modifier les polices**

---

## 📊 RAPPORTS & ANALYTICS

### Rapports Ventes
- ✅ **Générer un rapport** ventes (/admin/reports)
- ✅ **Choisir la période** :
  - Jour
  - Semaine
  - Mois
  - Année
  - Personnalisée
- ✅ **Voir les graphiques** :
  - Ventes par jour/semaine/mois/année
  - Top vendeurs
  - Top produits
  - Top catégories
- ✅ **Exporter le rapport** (PDF/Excel)

### Rapports Utilisateurs
- ✅ **Générer un rapport** utilisateurs
- ✅ **Voir les statistiques** :
  - Nouveaux inscrits
  - Utilisateurs actifs
  - Taux de conversion
  - Répartition par rôle
- ✅ **Exporter le rapport**

### Rapports Financiers
- ✅ **Générer un rapport** financier
- ✅ **Voir les statistiques** :
  - Commissions générées
  - Paiements vendeurs
  - Revenus par période
- ✅ **Exporter le rapport**

### Rapports Programmés
- ✅ **Créer un rapport** programmé
- ✅ **Choisir la fréquence** :
  - Quotidien
  - Hebdomadaire
  - Mensuel
- ✅ **Choisir les destinataires**
- ✅ **Voir l'historique** des rapports

---

## 🔒 SÉCURITÉ & MODÉRATION

### Modération Contenu
- ✅ **Voir les signalements** (/admin/content-moderation)
- ✅ **Examiner un contenu** signalé :
  - Produit
  - Avis
  - Message
  - Boutique
- ✅ **Approuver un contenu** signalé
- ✅ **Rejeter un contenu** signalé
- ✅ **Supprimer un contenu** inapproprié

### Transactions & Litiges
- ✅ **Voir toutes les transactions** (/admin/transactions)
- ✅ **Voir les litiges** :
  - Remboursements demandés
  - Réclamations
- ✅ **Résoudre un litige**
- ✅ **Approuver un remboursement**
- ✅ **Rejeter un remboursement**

### Logs & Audit
- ✅ **Voir les logs** système (/admin/logs)
- ✅ **Voir les actions** des admins
- ✅ **Voir les tentatives** de connexion
- ✅ **Voir les erreurs** système
- ✅ **Exporter les logs**

---

## 🚫 ACTIONS INTERDITES

### Ce qu'un Admin NE PEUT PAS faire (sauf Super Admin)
- ❌ **Modifier les privilèges** système
- ❌ **Supprimer un Super Admin**
- ❌ **Modifier la configuration** serveur
- ❌ **Accéder aux données** sensibles système

---

## 📝 RÉSUMÉ DES PERMISSIONS

### Permissions Admin
- ✅ **dashboard:view** - Voir le dashboard
- ✅ **dashboard:edit** - Modifier le dashboard
- ✅ **users:view** - Voir les utilisateurs
- ✅ **users:create** - Créer un utilisateur
- ✅ **users:edit** - Modifier un utilisateur
- ✅ **users:delete** - Supprimer un utilisateur
- ✅ **users:suspend** - Suspendre un utilisateur
- ✅ **users:change_role** - Changer le rôle
- ✅ **stores:view** - Voir les boutiques
- ✅ **stores:create** - Créer une boutique
- ✅ **stores:edit** - Modifier une boutique
- ✅ **stores:delete** - Supprimer une boutique
- ✅ **stores:verify** - Vérifier une boutique
- ✅ **stores:suspend** - Suspendre une boutique
- ✅ **products:view** - Voir les produits
- ✅ **products:create** - Créer un produit
- ✅ **products:edit** - Modifier un produit
- ✅ **products:delete** - Supprimer un produit
- ✅ **products:moderate** - Modérer les produits
- ✅ **orders:view** - Voir les commandes
- ✅ **orders:edit** - Modifier une commande
- ✅ **orders:cancel** - Annuler une commande
- ✅ **orders:refund** - Rembourser une commande
- ✅ **reports:view** - Voir les rapports
- ✅ **reports:export** - Exporter les rapports
- ✅ **tickets:manage** - Gérer les tickets
- ✅ **coupons:manage** - Gérer les coupons
- ✅ **categories:manage** - Gérer les catégories
- ✅ **settings:manage** - Gérer les paramètres

---

## 🎯 WORKFLOWS TYPIQUES

### Validation d'une Candidature Vendeur
1. Voir la liste des candidatures en attente
2. Ouvrir une candidature
3. Examiner les documents
4. Vérifier les informations
5. Approuver ou rejeter
6. Si approuvé : créer le profil vendeur et activer la boutique
7. Envoyer l'email de notification

### Gestion d'un Ticket Support
1. Voir les nouveaux tickets
2. Ouvrir un ticket
3. Lire le message du client
4. Répondre au ticket
5. Assigner si nécessaire
6. Changer le statut
7. Fermer une fois résolu

### Création d'un Coupon
1. Aller dans Coupons
2. Cliquer sur "Créer un coupon"
3. Définir le code et la valeur
4. Configurer les conditions
5. Définir les dates
6. Activer le coupon
7. Voir les statistiques d'utilisation

---

**Dernière mise à jour : Novembre 2025**


