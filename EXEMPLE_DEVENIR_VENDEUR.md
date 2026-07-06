# Exemple - Devenir Vendeur (Verifie)

Ce fichier contient un exemple complet verifie sur le formulaire actuel (frontend + backend).

## Champs strictement requis (validation serveur)

```text
name
description
city
address
idCard (fichier)
proofOfAddress (fichier)
```

## Valeurs businessType acceptees

```text
individual
company
cooperative
association
```

## 1) Infos personnelles

```text
Prenom: Amelie
Nom: Kavege
Email: amelie.kavege@example.com
Telephone: +2250701020304
Pays: Togo
Ville: Lome
Adresse: Agoe Assiyeye, Lome
Piece d'identite (type): CNI
Numero de piece: CI0123456789
```

## 2) Infos boutique

```text
Nom de la boutique: Atelier Kavege Wax
Slug souhaite: atelier-kavege-wax
Type de business (businessType): individual
Categorie principale: Femmes
Sous-categories: Robes, Ensembles, Accessoires
Site web (optionnel): https://atelier-kavege.example.com
Instagram (optionnel): https://instagram.com/atelier.kavege
```

## 3) Description boutique (copier-coller)

```text
Atelier Kavege Wax est une boutique specialisee dans la mode africaine contemporaine.
Nous proposons des pieces en wax, bogolan et tissus locaux, confectionnees en petite serie.
Notre objectif est de livrer des produits de qualite, avec des finitions propres,
une logistique fiable et un service client reactif.
```

## 4) Politique de livraison (copier-coller)

```text
- Zone de livraison: Togo et sous-region
 - Zone de livraison: Togo et sous-region
- Delai moyen: 2 a 5 jours ouvres
- Frais de livraison: 3000 FCFA local, 6000 FCFA sous-region
- Retour: accepte sous 7 jours si article non porte
```

## 5) Documents a preparer

```text
Obligatoires:
- idCard: piece d'identite (image ou PDF)
- proofOfAddress: justificatif de domicile (image ou PDF)

Optionnels selon votre process:
- businessCertificate: registre de commerce / attestation d'entreprise
- logo: logo de la boutique
- banner: banniere de la boutique
```

## 6) Exemple payload texte (champs formulaire)

```text
name: Atelier Kavege Wax
description: Boutique specialisee en mode africaine contemporaine, pieces en wax et bogolan.
shortDescription: Mode africaine en petite serie
email: amelie.kavege@example.com
phone: +2250701020304
whatsapp: +2250701020304
website: https://atelier-kavege.example.com
country: TG
region: Maritime
city: Lome
postalCode: 225
address: Agoe Assiyeye, Lome
businessType: individual
returnPolicy: Retour accepte sous 7 jours si article non porte.
shippingPolicy: Livraison locale 2 a 5 jours ouvres.
defaultLanguage: fr
defaultCurrency: XOF
```

## 7) Exemple API (Postman) - IMPORTANT

Le endpoint de candidature attend un envoi multipart/form-data (pas JSON pur) pour inclure les fichiers.

```text
POST /api/stores
Content-Type: multipart/form-data

Champs texte:
- name
- description
- city
- address
- (optionnels) shortDescription, email, phone, whatsapp, website, country, region,
  postalCode, businessType, returnPolicy, shippingPolicy, defaultLanguage, defaultCurrency

Fichiers:
- idCard (obligatoire)
- proofOfAddress (obligatoire)
- businessCertificate (optionnel)
```

## 8) Exemple JSON (reference seulement)

Tu peux utiliser ce JSON comme brouillon de contenu, puis le convertir en champs form-data:

```json
{
  "name": "Atelier Kavege Wax",
  "description": "Boutique specialisee en mode africaine contemporaine, pieces en wax et bogolan.",
  "businessType": "individual",
  "phone": "+2250701020304",
  "email": "amelie.kavege@example.com",
  "country": "TG",
  "city": "Lome",
  "address": "Agoe Assiyeye, Lome",
  "website": "https://atelier-kavege.example.com",
  "instagram": "https://instagram.com/atelier.kavege"
}
```

## 9) Exemple rapide pour champ message admin

```text
Bonjour equipe admin,
Je souhaite ouvrir ma boutique Atelier Kavege Wax sur la plateforme.
Vous trouverez en pieces jointes ma piece d'identite et mon justificatif de domicile.
Je reste disponible pour tout complement d'information.
Merci.
```

## 10) Checklist avant envoi

```text
[ ] Nom boutique verifie
[ ] Description >= 50 caracteres
[ ] Ville renseignee
[ ] Adresse renseignee
[ ] Telephone et email valides (si utilises)
[ ] idCard joint
[ ] proofOfAddress joint
[ ] Description boutique renseignee
[ ] Politique de livraison renseignee
```
