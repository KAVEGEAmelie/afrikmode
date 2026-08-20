# 🎬 SCÉNARIO DE DÉMONSTRATION — SOUTENANCE AFRIKMODE
> **Durée cible : 12 minutes.** Chaque étape contient : 🗣️ ce qu'il faut DIRE (mot pour mot) et 🖱️ ce qu'il faut FAIRE.
> Pas d'inscription en direct (trop long avec le code email) → connexion avec des comptes déjà vérifiés.

---

## ⚙️ PRÉPARATION (30 min avant, jamais devant le jury)

### Serveurs (3 fenêtres PowerShell)
```powershell
# 1 — Backend
cd C:\Users\kaveg\OneDrive\Desktop\SoutenanceAmélie\projet\backend; npm run dev

# 2 — Tunnel ngrok
& "C:\Users\kaveg\AppData\Local\Microsoft\WinGet\Packages\Ngrok.Ngrok_Microsoft.Winget.Source_8wekyb3d8bbwe\ngrok.exe" http --url=pentagon-street-aqua.ngrok-free.dev 3001

# 3 — Frontend
cd C:\Users\kaveg\OneDrive\Desktop\SoutenanceAmélie\projet\thesymo-platform\afrikmode-client-app; npm start
```
✅ Test : http://localhost:4200 affiche l'accueil avec les produits.

### Fenêtres Chrome (3 fenêtres séparées, pas des onglets)
| Fenêtre | Mode | Compte |
|---|---|---|
| 1 — CLIENT | Normale | Déconnecté au départ, puis `moijuste755@gmail.com` |
| 2 — VENDEUR | Privée (Ctrl+Maj+N) | `ameliekavege8@gmail.com` (déjà connecté) |
| 3 — ADMIN | 2e privée | `manager@afrikmode.com` (déjà connecté, sur le tableau de bord) |

### Fichiers prêts sur le Bureau (dossier `Demo`)
- Documents candidature vendeur (pièce d'identité, enregistrement commercial, certificat fiscal)
- 1 ou 2 photos de produit (vêtements)

### Divers
- **Windows + N** → « Ne pas déranger » activé
- WhatsApp Web connecté (pour la démo livreur)
- Chargeur branché

---

# 🎬 LA DÉMONSTRATION

## ÉTAPE 1 — LE VISITEUR (2 min) — Fenêtre 1, déconnectée

🗣️ **Dire :**
> « Nous allons maintenant vous présenter la plateforme en conditions réelles, en suivant les quatre profils d'utilisateurs que nous venons de voir.
> Commençons par le **visiteur** : toute personne qui découvre AfrikMode sans avoir de compte. »

🖱️ **Faire** (en parlant) :
1. Faire défiler la **page d'accueil** → 🗣️ « Dès l'accueil, le visiteur découvre les produits vedettes et les catégories de mode africaine. »
2. Cliquer sur une **catégorie** → 🗣️ « Il peut parcourir le catalogue librement, filtrer par prix, trier les résultats. »
3. Ouvrir une **fiche produit** → 🗣️ « Chaque fiche présente les photos, le prix en FCFA, la description et les avis clients. »
4. Cliquer sur la boutique **Afro Essence** → 🗣️ « Chaque vendeur dispose de sa propre vitrine avec l'ensemble de ses créations. »
5. Cliquer sur **Ajouter au panier** → la connexion est demandée.

🗣️ **Transition :**
> « Comme vous le voyez, pour acheter, une connexion est nécessaire. En temps normal, l'inscription se fait en deux minutes avec une vérification par code envoyé par email. Pour respecter le temps qui nous est imparti, nous allons nous connecter avec un compte client déjà vérifié. »

---

## ÉTAPE 2 — LE CLIENT : ACHAT ET PAIEMENT (3 min) — Fenêtre 1

🖱️ **Faire :** Se connecter avec `moijuste755@gmail.com` + mot de passe habituel.

🗣️ **Dire :**
> « Nous voici connectés en tant que client. Nous allons passer une commande complète, jusqu'au paiement par Mobile Money. »

🖱️ **Faire** (en parlant) :
1. Rechercher **« Vetement femme classe »** (100 FCFA) → **Ajouter au panier**
   - 🗣️ « Le client ajoute l'article à son panier… »
2. Ouvrir le **panier** → **Commander**
   - 🗣️ « …puis passe à la commande. Il renseigne son adresse de livraison. »
3. Adresse (si demandée) : `Quartier Tokoin, Rue 45` / `Lomé` / `Togo` / `+228 90 11 22 33`
4. Choisir **FedaPay / Mobile Money**
   - 🗣️ « Pour le paiement, la plateforme est intégrée à **FedaPay**, l'agrégateur de paiement mobile leader en Afrique de l'Ouest. Nous sommes ici en **environnement de test** : le parcours est identique à la production, mais aucun argent réel ne circule. »
5. Sur la page FedaPay : opérateur **MTN Bénin**, numéro **`64000001`**, valider (OTP : `123456` si demandé)
   - 🗣️ « Le client paie avec son numéro Mobile Money… le paiement est validé… et nous sommes automatiquement redirigés vers la confirmation de commande. »
6. Montrer **« Mes commandes »** → la commande est là, payée. Montrer que **le panier s'est vidé**.
   - 🗣️ « La commande est enregistrée, le paiement confirmé — et notez que le panier ne se vide qu'une fois le paiement réellement validé : si le client annule, il retrouve sa sélection. »

🗣️ **Transition :**
> « Notre client est satisfait de la plateforme… au point de vouloir y vendre ses propres créations. Voyons comment un client devient vendeur. »

---

## ÉTAPE 3 — DEVENIR VENDEUR : LA CANDIDATURE (2 min) — Fenêtre 1 (toujours le client)

🖱️ **Faire :** Cliquer sur **« Devenir vendeur »**.

🗣️ **Dire :**
> « Le client remplit un formulaire de candidature avec les informations de sa future boutique et les pièces justificatives : pièce d'identité, enregistrement commercial, certificat fiscal. »

🖱️ **Faire :** Remplir le formulaire avec les fichiers du dossier `Demo` :

| Champ | Valeur |
|---|---|
| Nom de la boutique | `Adjoa Wax Créations` |
| Type | Entreprise |
| Téléphone | `+228 91 23 45 67` |
| Adresse | `Quartier Bè-Kpota, Rue des Tisserands, Lomé` |
| Description | `Adjoa Wax Créations propose des vêtements sur mesure en tissu wax et bogolan, confectionnés par des couturiers locaux à Lomé.` |
| Documents | les 3 fichiers du dossier `Demo` |

🖱️ **Faire :** Soumettre → page de succès avec le **numéro de candidature** → cliquer **« Suivre ma candidature »**.

🗣️ **Dire :**
> « La candidature est enregistrée avec un numéro de suivi. Le candidat peut suivre son avancement en temps réel sur cette page — et il est notifié par email à chaque étape. Cette validation manuelle nous permet de garantir le sérieux des vendeurs présents sur la plateforme. »

---

## ÉTAPE 4 — LE VENDEUR AU QUOTIDIEN (2 min 30) — Fenêtre 2 (`ameliekavege8@gmail.com`)

🗣️ **Dire :**
> « Pendant que cette candidature attend sa validation, découvrons l'espace d'un vendeur déjà actif : la boutique **Afro Essence**. »

🖱️ **Faire** (en parlant) :
1. **Tableau de bord** → 🗣️ « Le vendeur suit ses ventes, ses revenus et ses statistiques en un coup d'œil. »
2. **Commandes** → ouvrir la commande passée à l'étape 2 → 🗣️ « La commande de notre client est arrivée instantanément. Le vendeur la prépare… puis l'expédie. »
3. Cliquer **Expédier** → le formulaire s'ouvre (numéro de suivi pré-généré, livreur, dates — champs obligatoires) → montrer l'option d'**envoi des infos au livreur par WhatsApp** → confirmer
   - 🗣️ « Le numéro de suivi est généré automatiquement, et les informations de livraison peuvent être transmises directement au livreur par WhatsApp — un choix adapté au contexte local, sans abonnement à une passerelle SMS. Le client, lui, est notifié par email. »
4. **Finances** → 🗣️ « Voici le cœur du modèle économique : les ventes alimentent le solde du vendeur, après déduction de la **commission de 10 %** de la plateforme. Le graphique montre l'évolution réelle des revenus, commissions et retraits. »
5. Cliquer **Demande de retrait** → montant `1000` FCFA → Mobile Money TMoney → valider
   - 🗣️ « Le vendeur demande le versement de ses gains sur son compte Mobile Money. Les frais sont calculés et affichés automatiquement. Cette demande part chez l'administrateur. »

🗣️ **Transition :**
> « Passons justement du côté de l'administrateur, qui supervise l'ensemble de la plateforme. »

---

## ÉTAPE 5 — L'ADMINISTRATEUR (2 min 30) — Fenêtre 3 (`manager@afrikmode.com`)

🖱️ **Faire** (en parlant) :
1. **Tableau de bord admin** → 🗣️ « L'administrateur dispose d'une vue globale : utilisateurs, revenus, commandes, boutiques — et un fil d'activité en temps réel. Vous y voyez d'ailleurs apparaître la demande de retrait de notre vendeur, et la nouvelle candidature. Les graphiques sont alimentés par les données réelles de la base. »
2. **Utilisateurs → Candidatures Vendeur** → retrouver `Adjoa Wax Créations` → **Mettre en examen** → puis **Approuver**
   - 🗣️ « L'administrateur examine la candidature soumise tout à l'heure : les documents sont consultables directement. Il la met en examen — le candidat voit sa barre de progression avancer — puis l'approuve. Le candidat reçoit un email de confirmation et devient officiellement vendeur, avec son propre espace. »
   - *(Optionnel : Fenêtre 1 → actualiser → le bouton devient « Mon Dashboard »)*
3. **Finances → Versements** → retrouver la demande de 1000 FCFA → **Approuver** → dans le dialogue, cliquer **« Approuver en manuel »**
   - 🗣️ « Enfin, l'administrateur valide le versement du vendeur. En production, le transfert Mobile Money part automatiquement via l'API FedaPay ; l'environnement de test n'autorise pas les transferts sortants, c'est pourquoi la plateforme prévoit une approbation manuelle de secours — utile également en cas d'incident de paiement réel. »

---

## 🎤 CONCLUSION DE LA DÉMO (30 s)

🗣️ **Dire** (revenir au PowerPoint avec Alt+Tab) :
> « Nous venons de parcourir le circuit complet de la plateforme : le visiteur découvre, le client achète et paie par Mobile Money, le vendeur gère sa boutique et expédie, et l'administrateur contrôle les validations et les flux financiers.
> Du paiement du client jusqu'au versement du vendeur, en passant par la commission de la plateforme, **l'argent suit un parcours entièrement tracé et sécurisé**. »

---

## 🆘 PLAN B

| Problème | Réaction immédiate |
|---|---|
| Paiement FedaPay ne répond pas | Montrer la commande déjà payée `AFM-20260803-2907` + le dashboard sandbox FedaPay (Transactions) |
| Page blanche | F5 ; sinon continuer avec la fenêtre suivante et revenir plus tard |
| Backend planté | Fenêtre PowerShell 1 → taper `rs` + Entrée (30 s) — meubler avec une slide |
| Internet coupé | Tout fonctionne en local sauf la page FedaPay → montrer la commande déjà payée |
| Candidature bloquée | Montrer la candidature déjà soumise via « Suivre ma candidature » |
| Connexion échoue | Compte de secours : `customer@test.com` / `AfrikMode2024!` |

## ⏱️ MINUTAGE
| Étape | Durée | Cumul |
|---|---|---|
| 1. Visiteur | 2:00 | 2:00 |
| 2. Client : achat + paiement | 3:00 | 5:00 |
| 3. Candidature vendeur | 2:00 | 7:00 |
| 4. Vendeur : commande, expédition, retrait | 2:30 | 9:30 |
| 5. Admin : validations | 2:30 | 12:00 |
| Conclusion | 0:30 | 12:30 |

> 💡 Si le temps presse : sautez l'étape 3 (candidature) et dites simplement « tout client peut candidater pour devenir vendeur, avec validation par l'administrateur » en montrant la page Candidatures côté admin.
