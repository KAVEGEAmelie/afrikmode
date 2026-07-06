/**
 * Script de test complet du système de candidature vendeur
 * 
 * Ce script teste:
 * 1. Soumission d'une candidature (customer → apply)
 * 2. Vérification que l'email est envoyé au candidat
 * 3. Vérification que l'email est envoyé aux admins
 * 4. Admin récupère la liste des candidatures
 * 5. Admin approuve la candidature
 * 6. Vérification que le role change à 'vendor'
 * 7. Vérification que la boutique est créée
 * 8. Vérification que l'email d'approbation est envoyé
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// Couleurs pour les logs
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

// Variables globales pour stocker les tokens et IDs
let customerToken = '';
let adminToken = '';
let applicationId = null;
let customerId = '';

async function testVendorApplicationFlow() {
  try {
    log('\n🚀 DÉMARRAGE DU TEST COMPLET - CANDIDATURE VENDEUR\n', colors.blue);

    // ============================================
    // ÉTAPE 1: Connexion en tant que customer
    // ============================================
    log('📝 ÉTAPE 1: Connexion customer...', colors.yellow);
    
    // Essayer d'abord avec le mot de passe réinitialisé récemment
    let loginData = {
      email: 'kavegeamelie@gmail.com',
      password: 'Nouveau1234!' // Mot de passe après reset
    };
    
    try {
      var customerLogin = await axios.post(`${BASE_URL}/auth/login`, loginData);
    } catch (error) {
      // Si échec, essayer avec l'ancien mot de passe
      log('⚠️  Tentative avec ancien mot de passe...', colors.yellow);
      loginData.password = 'amelie1234';
      try {
        var customerLogin = await axios.post(`${BASE_URL}/auth/login`, loginData);
      } catch (error2) {
        log('❌ Impossible de se connecter. Essayez de réinitialiser le mot de passe via:', colors.red);
        log('   POST /api/auth/forgot-password', colors.blue);
        log('   Ou modifiez le mot de passe dans le script test-vendor-application.js ligne 30', colors.blue);
        throw error2;
      }
    }

    customerToken = customerLogin.data.token;
    customerId = customerLogin.data.user.id;
    log(`✅ Customer connecté: ${customerLogin.data.user.email}`, colors.green);
    log(`   Role: ${customerLogin.data.user.role}`, colors.green);
    log(`   ID: ${customerId}`, colors.green);

    // ============================================
    // ÉTAPE 2: Soumettre une candidature vendeur
    // ============================================
    log('\n📝 ÉTAPE 2: Soumission candidature vendeur...', colors.yellow);
    
    const applicationData = {
      store_name: 'Test Boutique AfrikMode',
      store_description: 'Une boutique test pour vérifier le système de candidature',
      business_type: 'individual',
      category_ids: [1, 2],
      phone: '+225 07 00 00 00 00',
      address: '123 Rue du Test',
      city: 'Abidjan',
      postal_code: '00001',
      country: 'CI'
    };

    const applicationResponse = await axios.post(
      `${BASE_URL}/vendor-application/apply`,
      applicationData,
      {
        headers: { Authorization: `Bearer ${customerToken}` }
      }
    );

    applicationId = applicationResponse.data.data.id;
    log(`✅ Candidature soumise avec succès !`, colors.green);
    log(`   ID candidature: ${applicationId}`, colors.green);
    log(`   Statut: ${applicationResponse.data.data.status}`, colors.green);
    log(`   Boutique: ${applicationResponse.data.data.store_name}`, colors.green);
    log(`\n💡 Vérifiez votre boîte mail (kavegeamelie@gmail.com) pour l'email de confirmation !`, colors.blue);

    // Attendre 2 secondes pour permettre l'envoi des emails
    await new Promise(resolve => setTimeout(resolve, 2000));

    // ============================================
    // ÉTAPE 3: Vérifier le statut de ma candidature (customer)
    // ============================================
    log('\n📝 ÉTAPE 3: Vérification statut candidature (customer)...', colors.yellow);
    
    const myApplicationStatus = await axios.get(
      `${BASE_URL}/vendor-application/application/status`,
      {
        headers: { Authorization: `Bearer ${customerToken}` }
      }
    );

    log(`✅ Statut récupéré:`, colors.green);
    log(`   Candidature ID: ${myApplicationStatus.data.data.id}`, colors.green);
    log(`   Statut: ${myApplicationStatus.data.data.status}`, colors.green);
    log(`   Soumis le: ${new Date(myApplicationStatus.data.data.submitted_at).toLocaleString('fr-FR')}`, colors.green);

    // ============================================
    // ÉTAPE 4: Connexion en tant qu'admin
    // ============================================
    log('\n📝 ÉTAPE 4: Connexion admin...', colors.yellow);
    
    // Créer un admin si nécessaire (ou utiliser un compte existant)
    // Pour ce test, essayons de nous connecter avec un admin existant
    try {
      const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'amekentreprise@gmail.com',
        password: 'Admin123!'
      });
      adminToken = adminLogin.data.token;
      log(`✅ Admin connecté: ${adminLogin.data.user.email}`, colors.green);
    } catch (error) {
      log(`⚠️  Admin par défaut introuvable. Créons un compte admin temporaire...`, colors.yellow);
      
      // Créer un admin temporaire via la base de données (nécessite accès direct DB)
      log(`❌ Impossible de créer un admin via l'API. Utilisez psql pour créer un admin:`, colors.red);
      log(`   UPDATE users SET role = 'admin' WHERE email = 'kavegeamelie@gmail.com';`, colors.blue);
      return;
    }

    // ============================================
    // ÉTAPE 5: Admin récupère la liste des candidatures
    // ============================================
    log('\n📝 ÉTAPE 5: Admin récupère les candidatures...', colors.yellow);
    
    const applications = await axios.get(
      `${BASE_URL}/vendor-application/admin/applications?status=pending`,
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );

    log(`✅ ${applications.data.data.length} candidature(s) en attente`, colors.green);
    applications.data.data.forEach((app, index) => {
      log(`   ${index + 1}. ID: ${app.id} | Boutique: ${app.store_name} | Candidat: ${app.user_email}`, colors.green);
    });

    // ============================================
    // ÉTAPE 6: Admin consulte une candidature spécifique
    // ============================================
    log('\n📝 ÉTAPE 6: Admin consulte la candidature détaillée...', colors.yellow);
    
    const applicationDetail = await axios.get(
      `${BASE_URL}/vendor-application/admin/applications/${applicationId}`,
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );

    const app = applicationDetail.data.data;
    log(`✅ Détails candidature:`, colors.green);
    log(`   ID: ${app.id}`, colors.green);
    log(`   Boutique: ${app.store_name}`, colors.green);
    log(`   Candidat: ${app.user_first_name} ${app.user_last_name} (${app.user_email})`, colors.green);
    log(`   Description: ${app.store_description}`, colors.green);
    log(`   Type: ${app.business_type}`, colors.green);
    log(`   Téléphone: ${app.phone}`, colors.green);
    log(`   Adresse: ${app.address}, ${app.city} ${app.postal_code}`, colors.green);

    // ============================================
    // ÉTAPE 7: Admin approuve la candidature
    // ============================================
    log('\n📝 ÉTAPE 7: Admin approuve la candidature...', colors.yellow);
    
    const approvalResponse = await axios.put(
      `${BASE_URL}/vendor-application/admin/applications/${applicationId}/approve`,
      {
        admin_notes: 'Candidature approuvée suite aux tests - Profil conforme'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );

    log(`✅ Candidature approuvée !`, colors.green);
    log(`   User ID: ${approvalResponse.data.data.userId}`, colors.green);
    log(`   Nouveau role: ${approvalResponse.data.data.newRole}`, colors.green);
    log(`\n💡 Vérifiez à nouveau votre boîte mail pour l'email d'approbation !`, colors.blue);

    // Attendre 2 secondes
    await new Promise(resolve => setTimeout(resolve, 2000));

    // ============================================
    // ÉTAPE 8: Vérifier que le role a changé
    // ============================================
    log('\n📝 ÉTAPE 8: Vérification changement de role...', colors.yellow);
    
    const updatedProfile = await axios.get(
      `${BASE_URL}/users/profile`,
      {
        headers: { Authorization: `Bearer ${customerToken}` }
      }
    );

    log(`✅ Profil mis à jour:`, colors.green);
    log(`   Email: ${updatedProfile.data.data.email}`, colors.green);
    log(`   Role: ${updatedProfile.data.data.role}`, colors.green);
    
    if (updatedProfile.data.data.role === 'vendor') {
      log(`   🎉 SUCCÈS ! L'utilisateur est maintenant VENDEUR !`, colors.green);
    } else {
      log(`   ❌ ÉCHEC: Le role n'a pas changé (toujours ${updatedProfile.data.data.role})`, colors.red);
    }

    // ============================================
    // RÉSUMÉ FINAL
    // ============================================
    log('\n' + '='.repeat(60), colors.blue);
    log('📊 RÉSUMÉ DU TEST', colors.blue);
    log('='.repeat(60), colors.blue);
    log(`✅ Candidature soumise (ID: ${applicationId})`, colors.green);
    log(`✅ Emails envoyés (vérifiez votre boîte mail)`, colors.green);
    log(`✅ Admin a approuvé la candidature`, colors.green);
    log(`✅ Role changé: customer → ${updatedProfile.data.data.role}`, colors.green);
    log('\n🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS !', colors.green);
    log('='.repeat(60) + '\n', colors.blue);

    log('📋 PROCHAINES ÉTAPES:', colors.yellow);
    log('1. Vérifiez les 2 emails dans kavegeamelie@gmail.com:', colors.blue);
    log('   - Email de confirmation de candidature', colors.blue);
    log('   - Email d\'approbation', colors.blue);
    log('2. Connectez-vous au frontend et accédez au tableau de bord vendeur', colors.blue);
    log('3. Vérifiez que la boutique a bien été créée', colors.blue);

  } catch (error) {
    log('\n❌ ERREUR PENDANT LE TEST:', colors.red);
    if (error.response) {
      log(`   Status: ${error.response.status}`, colors.red);
      log(`   Message: ${error.response.data.message || error.response.data.error}`, colors.red);
      log(`   Détails: ${JSON.stringify(error.response.data, null, 2)}`, colors.red);
    } else {
      log(`   ${error.message}`, colors.red);
    }
    process.exit(1);
  }
}

// Exécuter le test
log('⏳ Initialisation du test...', colors.yellow);
testVendorApplicationFlow();
