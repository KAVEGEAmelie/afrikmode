const nodemailer = require('nodemailer');
const ticketEmailTemplates = require('./ticketEmailTemplates');
const db = require('../config/database');
require('dotenv').config();

/**
 * Configuration du transporteur email
 */
const createTransporter = () => {
  // Vérifier que les variables d'environnement sont présentes
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    throw new Error('Configuration email manquante: MAIL_USER et MAIL_PASS requis');
  }

  // Configuration Gmail avec App Password
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.MAIL_PORT) || 587,
    secure: false, // true pour 465, false pour les autres ports
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS // App Password de Gmail (format: xxxx xxxx xxxx xxxx)
    },
    tls: {
      rejectUnauthorized: false
    },
    // Configuration supplémentaire pour Gmail
    pool: true,
    maxConnections: 1,
    maxMessages: 100,
    rateDelta: 20000,
    rateLimit: 5
  });

  return transporter;
};

/**
 * Templates d'emails
 */
const emailTemplates = {
  // Template de vérification d'email
  verification: (firstName, verificationUrl) => ({
    subject: 'Vérifiez votre compte AfrikMode 🌍',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Mode Africaine Authentique</p>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Bonjour ${firstName} ! 👋</h2>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Bienvenue sur AfrikMode ! Nous sommes ravis de vous accueillir dans notre communauté passionnée de mode africaine.
          </p>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 30px;">
            Pour finaliser votre inscription et découvrir nos magnifiques collections, veuillez cliquer sur le bouton ci-dessous :
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 25px; 
                      font-weight: bold; 
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              ✨ Vérifier mon compte
            </a>
          </div>
          
          <p style="color: #6B6B6B; font-size: 14px; line-height: 1.6;">
            Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
            <a href="${verificationUrl}" style="color: #8B2E2E; word-break: break-all;">${verificationUrl}</a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #F5E4D7; margin: 30px 0;">
          
          <p style="color: #6B6B6B; font-size: 12px; line-height: 1.4;">
            Ce lien de vérification expirera dans 24 heures. Si vous n'avez pas créé de compte sur AfrikMode, ignorez simplement cet email.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Célébrer la beauté africaine</p>
          <p>🌍 Lomé, Togo | 📧 contact@afrikmode.com</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},
      
      Bienvenue sur AfrikMode !
      
      Pour vérifier votre compte, cliquez sur ce lien : ${verificationUrl}
      
      Ce lien expirera dans 24 heures.
      
      L'équipe AfrikMode
    `
  }),

  // Template de réinitialisation de mot de passe
  passwordReset: (firstName, resetUrl) => ({
    subject: 'Réinitialisez votre mot de passe AfrikMode 🔐',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Mode Africaine Authentique</p>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Bonjour ${firstName},</h2>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Vous avez demandé la réinitialisation de votre mot de passe sur AfrikMode.
          </p>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 30px;">
            Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 25px; 
                      font-weight: bold; 
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              🔐 Réinitialiser mon mot de passe
            </a>
          </div>
          
          <p style="color: #6B6B6B; font-size: 14px; line-height: 1.6;">
            Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
            <a href="${resetUrl}" style="color: #8B2E2E; word-break: break-all;">${resetUrl}</a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #F5E4D7; margin: 30px 0;">
          
          <p style="color: #D9744F; font-size: 14px; font-weight: bold;">
            ⚠️ Important : Ce lien expirera dans 1 heure pour votre sécurité.
          </p>
          
          <p style="color: #6B6B6B; font-size: 12px; line-height: 1.4;">
            Si vous n'avez pas demandé cette réinitialisation, ignorez cet email. Votre mot de passe restera inchangé.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Votre sécurité est notre priorité</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},
      
      Vous avez demandé la réinitialisation de votre mot de passe.
      
      Cliquez sur ce lien pour créer un nouveau mot de passe : ${resetUrl}
      
      Ce lien expirera dans 1 heure.
      
      L'équipe AfrikMode
    `
  }),

  // Template de confirmation de commande
  orderConfirmation: (firstName, orderNumber, orderTotal, orderItems) => ({
    subject: `Commande confirmée #${orderNumber} - AfrikMode 🛍️`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Votre commande est confirmée !</p>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Merci ${firstName} ! 🎉</h2>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Votre commande <strong>#${orderNumber}</strong> a été confirmée et sera traitée sous peu.
          </p>
          
          <div style="background: #F5E4D7; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #8B2E2E; margin-top: 0;">Récapitulatif de votre commande</h3>
            ${orderItems.map(item => `
              <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; border-bottom: 1px solid #E0E0E0;">
                <span>${item.name} x${item.quantity}</span>
                <span style="font-weight: bold;">${item.price} FCFA</span>
              </div>
            `).join('')}
            <div style="display: flex; justify-content: space-between; margin-top: 20px; padding-top: 15px; border-top: 2px solid #8B2E2E; font-size: 18px; font-weight: bold; color: #8B2E2E;">
              <span>Total</span>
              <span>${orderTotal} FCFA</span>
            </div>
          </div>
          
          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 30px;">
            Nous vous enverrons une notification dès que votre commande sera expédiée avec les informations de suivi.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Merci de votre confiance</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},
      
      Votre commande #${orderNumber} a été confirmée !
      Total : ${orderTotal} FCFA
      
      Nous vous tiendrons informé(e) du suivi de votre commande.
      
      L'équipe AfrikMode
    `
  }),

  // Template de changement de statut de commande
  orderStatusUpdate: (firstName, orderNumber, status, trackingInfo = {}) => {
    const statusConfig = {
      processing: {
        title: 'Commande en préparation 📦',
        message: 'Votre commande est en cours de préparation par le vendeur.',
        color: '#17a2b8',
        icon: '📦'
      },
      shipped: {
        title: 'Commande expédiée 🚚',
        message: 'Votre commande a été expédiée et est en route vers vous !',
        color: '#007bff',
        icon: '🚚'
      },
      delivered: {
        title: 'Commande livrée ✅',
        message: 'Votre commande a été livrée avec succès !',
        color: '#28a745',
        icon: '✅'
      },
      cancelled: {
        title: 'Commande annulée ❌',
        message: 'Votre commande a été annulée.',
        color: '#dc3545',
        icon: '❌'
      }
    };

    const config = statusConfig[status] || statusConfig.processing;

    return {
      subject: `${config.icon} ${config.title} - Commande #${orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
            <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Suivi de commande</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="background: ${config.color}; width: 80px; height: 80px; border-radius: 50%;
                          margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;
                          font-size: 40px;">
                ${config.icon}
              </div>
              <h2 style="color: ${config.color}; margin: 0;">${config.title}</h2>
            </div>
            
            <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
              Bonjour ${firstName},
            </p>
            
            <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
              ${config.message}
            </p>
            
            <div style="background: #F5E4D7; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Numéro de commande:</strong> #${orderNumber}</p>
              <p style="margin: 5px 0;"><strong>Statut:</strong> ${config.title}</p>
              ${trackingInfo.trackingNumber ? `<p style="margin: 5px 0;"><strong>N° de suivi:</strong> ${trackingInfo.trackingNumber}</p>` : ''}
              ${trackingInfo.carrier ? `<p style="margin: 5px 0;"><strong>Transporteur:</strong> ${trackingInfo.carrier}</p>` : ''}
              ${trackingInfo.estimatedDelivery ? `<p style="margin: 5px 0;"><strong>Livraison estimée:</strong> ${new Date(trackingInfo.estimatedDelivery).toLocaleDateString('fr-FR')}</p>` : ''}
            </div>
            
            ${status === 'delivered' ? `
              <div style="background: #E8F5E9; padding: 20px; border-radius: 8px; border-left: 4px solid #6B8E23; margin: 20px 0;">
                <p style="margin: 0; color: #3A3A3A;">
                  <strong>🎉 N'oubliez pas de confirmer la réception de votre commande dans votre compte !</strong>
                </p>
                <p style="margin: 10px 0 0; color: #666; font-size: 14px;">
                  Cela permettra au vendeur de recevoir son paiement.
                </p>
              </div>
            ` : ''}
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.CLIENT_URL || 'http://localhost:4200'}/orders/${orderNumber}" 
                 style="display: inline-block; background: linear-gradient(135deg, #6B8E23 0%, #8B2E2E 100%);
                        color: white; padding: 15px 40px; text-decoration: none; 
                        border-radius: 25px; font-weight: bold;">
                Voir ma commande
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
            <p>© 2024 AfrikMode - Merci de votre confiance</p>
          </div>
        </div>
      `,
      text: `
        Bonjour ${firstName},
        
        ${config.message}
        
        Numéro de commande: #${orderNumber}
        Statut: ${config.title}
        ${trackingInfo.trackingNumber ? `N° de suivi: ${trackingInfo.trackingNumber}` : ''}
        ${trackingInfo.carrier ? `Transporteur: ${trackingInfo.carrier}` : ''}
        
        Consultez votre commande sur ${process.env.CLIENT_URL || 'http://localhost:4200'}/orders/${orderNumber}
        
        L'équipe AfrikMode
      `
    };
  },

  // === TEMPLATES TICKETS SUPPORT ===
  ...ticketEmailTemplates,

  // === TEMPLATES VENDEURS ===
  // Template d'approbation vendeur
  vendorApproval: (firstName, businessName) => ({
    subject: `Félicitations ! Votre candidature vendeur est approuvée 🎉`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 20px;">
            <div style="background: linear-gradient(135deg, #6B8E23 0%, #8B2E2E 100%);
                        width: 80px; height: 80px; border-radius: 50%;
                        margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;
                        font-size: 40px;">
              ✅
            </div>
            <h2 style="color: #8B2E2E; margin: 0;">Candidature Approuvée !</h2>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Bonjour <strong>${firstName}</strong>,
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Nous avons le plaisir de vous informer que votre candidature pour <strong>${businessName}</strong>
            a été approuvée par notre équipe ! 🎊
          </p>

          <div style="background: #E8F5E9; padding: 20px; border-radius: 8px; border-left: 4px solid #6B8E23; margin: 20px 0;">
            <h3 style="color: #6B8E23; margin-top: 0;">Prochaines étapes :</h3>
            <ul style="color: #3A3A3A; line-height: 1.8;">
              <li>Connectez-vous à votre tableau de bord vendeur</li>
              <li>Configurez votre boutique et ajoutez vos produits</li>
              <li>Définissez vos informations de paiement</li>
              <li>Commencez à vendre sur AfrikMode !</li>
            </ul>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/dashboard"
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
                      color: white;
                      padding: 15px 30px;
                      text-decoration: none;
                      border-radius: 25px;
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              🚀 Accéder au tableau de bord
            </a>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-top: 30px;">
            Notre équipe est là pour vous accompagner. N'hésitez pas à nous contacter si vous avez des questions.
          </p>

          <p style="color: #3A3A3A; line-height: 1.6;">
            Bienvenue dans la famille AfrikMode ! 🌍
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      Félicitations ! Votre candidature pour ${businessName} a été approuvée.

      Vous pouvez maintenant accéder à votre tableau de bord vendeur et commencer à vendre sur AfrikMode.

      URL: ${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/dashboard

      L'équipe AfrikMode
    `
  }),

  // Template de rejet vendeur
  vendorRejection: (firstName, businessName, rejectionReason) => ({
    subject: `Mise à jour de votre candidature vendeur`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Bonjour ${firstName},</h2>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Nous vous remercions pour votre candidature concernant <strong>${businessName}</strong>.
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Après examen attentif de votre dossier, nous regrettons de vous informer que nous ne pouvons pas
            donner suite à votre candidature pour le moment.
          </p>

          <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; border-left: 4px solid #D9744F; margin: 20px 0;">
            <h3 style="color: #D9744F; margin-top: 0;">Raison :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0;">
              ${rejectionReason}
            </p>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Nous vous encourageons à revoir votre dossier et à soumettre une nouvelle candidature lorsque vous
            aurez apporté les améliorations nécessaires.
          </p>

          <p style="color: #3A3A3A; line-height: 1.6;">
            Si vous avez des questions concernant cette décision, n'hésitez pas à contacter notre équipe.
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      Nous vous remercions pour votre candidature concernant ${businessName}.

      Après examen, nous ne pouvons pas donner suite à votre candidature pour le moment.

      Raison: ${rejectionReason}

      Vous pouvez soumettre une nouvelle candidature après avoir apporté les améliorations nécessaires.

      L'équipe AfrikMode
    `
  }),

  // Template de demande d'informations
  vendorInfoRequest: (firstName, businessName, infoRequestMessage) => ({
    subject: `Informations complémentaires requises - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Bonjour ${firstName},</h2>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Nous examinons actuellement votre candidature pour <strong>${businessName}</strong>.
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Afin de poursuivre le traitement de votre dossier, nous avons besoin d'informations complémentaires :
          </p>

          <div style="background: #E3F2FD; padding: 20px; border-radius: 8px; border-left: 4px solid #2196F3; margin: 20px 0;">
            <h3 style="color: #2196F3; margin-top: 0;">Informations requises :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0; white-space: pre-line;">
              ${infoRequestMessage}
            </p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/application"
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
                      color: white;
                      padding: 15px 30px;
                      text-decoration: none;
                      border-radius: 25px;
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              📝 Compléter ma candidature
            </a>
          </div>

          <p style="color: #6B6B6B; font-size: 14px; line-height: 1.6;">
            Merci de nous fournir ces informations dans les plus brefs délais afin que nous puissions finaliser
            l'examen de votre dossier.
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      Nous examinons votre candidature pour ${businessName}.

      Informations complémentaires requises:
      ${infoRequestMessage}

      Veuillez compléter votre candidature: ${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/application

      L'équipe AfrikMode
    `
  }),

  // Template d'avertissement vendeur
  vendorWarning: (firstName, businessName, sanction) => ({
    subject: `⚠️ Avertissement - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 20px;">
            <div style="background: #FFF3E0;
                        width: 80px; height: 80px; border-radius: 50%;
                        margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;
                        font-size: 40px;">
              ⚠️
            </div>
            <h2 style="color: #F57C00; margin: 0;">Avertissement</h2>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Bonjour <strong>${firstName}</strong>,
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Nous vous contactons concernant <strong>${businessName}</strong>.
          </p>

          <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; border-left: 4px solid #F57C00; margin: 20px 0;">
            <h3 style="color: #F57C00; margin-top: 0;">Motif de l'avertissement :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0;">
              ${sanction.reason}
            </p>
            ${sanction.details ? `
              <hr style="border: none; border-top: 1px solid #E0E0E0; margin: 15px 0;">
              <p style="color: #6B6B6B; line-height: 1.6; margin: 0; font-size: 14px;">
                ${sanction.details}
              </p>
            ` : ''}
          </div>

          <div style="background: #FFEBEE; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #C62828; line-height: 1.6; margin: 0; font-weight: bold;">
              Gravité: ${sanction.severity}/5
            </p>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Veuillez prendre les mesures nécessaires pour corriger cette situation.
            Des avertissements répétés peuvent entraîner une suspension ou un bannissement de votre compte.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/sanctions"
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
                      color: white;
                      padding: 15px 30px;
                      text-decoration: none;
                      border-radius: 25px;
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              📋 Voir les détails
            </a>
          </div>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      AVERTISSEMENT concernant ${businessName}

      Motif: ${sanction.reason}
      Gravité: ${sanction.severity}/5

      Veuillez corriger cette situation rapidement.

      L'équipe AfrikMode
    `
  }),

  // Template de suspension vendeur
  vendorSuspension: (firstName, businessName, sanction) => ({
    subject: `🚫 Suspension de compte - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 20px;">
            <div style="background: #FFEBEE;
                        width: 80px; height: 80px; border-radius: 50%;
                        margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;
                        font-size: 40px;">
              🚫
            </div>
            <h2 style="color: #D32F2F; margin: 0;">Compte Suspendu</h2>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Bonjour <strong>${firstName}</strong>,
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Votre compte vendeur <strong>${businessName}</strong> a été suspendu.
          </p>

          <div style="background: #FFEBEE; padding: 20px; border-radius: 8px; border-left: 4px solid #D32F2F; margin: 20px 0;">
            <h3 style="color: #D32F2F; margin-top: 0;">Motif de la suspension :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0;">
              ${sanction.reason}
            </p>
            ${sanction.details ? `
              <hr style="border: none; border-top: 1px solid #E0E0E0; margin: 15px 0;">
              <p style="color: #6B6B6B; line-height: 1.6; margin: 0; font-size: 14px;">
                ${sanction.details}
              </p>
            ` : ''}
          </div>

          <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #F57C00; margin-top: 0;">Durée de la suspension :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0;">
              <strong>${sanction.duration_days} jours</strong><br>
              Du ${new Date(sanction.effective_from).toLocaleDateString('fr-FR')}
              au ${new Date(sanction.effective_until).toLocaleDateString('fr-FR')}
            </p>
          </div>

          <div style="background: #F5F5F5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4 style="color: #3A3A3A; margin-top: 0;">Pendant la suspension :</h4>
            <ul style="color: #6B6B6B; line-height: 1.8; margin: 0;">
              ${sanction.products_hidden ? '<li>Vos produits sont cachés</li>' : ''}
              ${sanction.orders_blocked ? '<li>Vous ne pouvez pas recevoir de nouvelles commandes</li>' : ''}
              ${sanction.withdrawals_blocked ? '<li>Les retraits sont bloqués</li>' : ''}
            </ul>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Vous pouvez faire appel de cette décision en nous contactant avec des explications et preuves à l'appui.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/sanctions/appeal/${sanction.id}"
               style="background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
                      color: white;
                      padding: 15px 30px;
                      text-decoration: none;
                      border-radius: 25px;
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(139, 46, 46, 0.3);">
              📝 Faire appel
            </a>
          </div>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      SUSPENSION DE COMPTE: ${businessName}

      Motif: ${sanction.reason}
      Durée: ${sanction.duration_days} jours
      Du ${new Date(sanction.effective_from).toLocaleDateString('fr-FR')} au ${new Date(sanction.effective_until).toLocaleDateString('fr-FR')}

      Vous pouvez faire appel de cette décision.

      L'équipe AfrikMode
    `
  }),

  // Template de bannissement vendeur
  vendorBan: (firstName, businessName, sanction) => ({
    subject: `❌ Bannissement définitif - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Espace Vendeurs</p>
        </div>

        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 20px;">
            <div style="background: #B71C1C;
                        width: 80px; height: 80px; border-radius: 50%;
                        margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;
                        font-size: 40px; color: white;">
              ❌
            </div>
            <h2 style="color: #B71C1C; margin: 0;">Compte Banni</h2>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Bonjour <strong>${firstName}</strong>,
          </p>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Suite à des violations graves de nos conditions d'utilisation, votre compte vendeur
            <strong>${businessName}</strong> a été banni définitivement de la plateforme AfrikMode.
          </p>

          <div style="background: #FFEBEE; padding: 20px; border-radius: 8px; border-left: 4px solid #B71C1C; margin: 20px 0;">
            <h3 style="color: #B71C1C; margin-top: 0;">Motif du bannissement :</h3>
            <p style="color: #3A3A3A; line-height: 1.6; margin: 0;">
              ${sanction.reason}
            </p>
            ${sanction.details ? `
              <hr style="border: none; border-top: 1px solid #E0E0E0; margin: 15px 0;">
              <p style="color: #6B6B6B; line-height: 1.6; margin: 0; font-size: 14px;">
                ${sanction.details}
              </p>
            ` : ''}
          </div>

          <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #F57C00; margin-top: 0;">⚠️ Conséquences :</h3>
            <ul style="color: #3A3A3A; line-height: 1.8; margin: 10px 0;">
              <li>Accès définitivement révoqué à votre compte vendeur</li>
              <li>Tous vos produits sont retirés de la plateforme</li>
              <li>Vous ne pouvez plus recevoir de commandes</li>
              <li>Le solde restant sera traité selon nos conditions générales</li>
            </ul>
          </div>

          <p style="color: #3A3A3A; line-height: 1.6; margin-bottom: 20px;">
            Cette décision est effective immédiatement. Si vous estimez que cette décision est injustifiée,
            vous pouvez soumettre un appel avec des preuves dans les 30 jours suivant ce bannissement.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/sanctions/appeal/${sanction.id}"
               style="background: linear-gradient(135deg, #B71C1C 0%, #D32F2F 100%);
                      color: white;
                      padding: 15px 30px;
                      text-decoration: none;
                      border-radius: 25px;
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(183, 28, 28, 0.3);">
              📝 Faire appel du bannissement
            </a>
          </div>

          <p style="color: #6B6B6B; font-size: 12px; line-height: 1.4;">
            Pour toute question concernant cette décision, veuillez contacter notre service juridique à
            <a href="mailto:legal@afrikmode.com" style="color: #8B2E2E;">legal@afrikmode.com</a>
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode - Espace Vendeurs</p>
        </div>
      </div>
    `,
    text: `
      Bonjour ${firstName},

      BANNISSEMENT DÉFINITIF: ${businessName}

      Motif: ${sanction.reason}

      Votre compte vendeur a été banni définitivement de la plateforme AfrikMode.

      Vous pouvez faire appel dans les 30 jours.

      L'équipe AfrikMode
    `
  }),

  // Template de newsletter
  newsletter: (firstName, subject, content) => ({
    subject: subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
          <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Newsletter</p>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #8B2E2E; margin-bottom: 20px;">Bonjour ${firstName} ! 👋</h2>
          ${content}
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #6B6B6B; font-size: 12px;">
          <p>© 2024 AfrikMode</p>
          <p><a href="#" style="color: #8B2E2E;">Se désabonner</a></p>
        </div>
      </div>
    `,
    text: `Bonjour ${firstName},\n\n${content}\n\nL'équipe AfrikMode`
  })
};

/**
 * Envoyer un email de vérification
 */
const sendVerificationEmail = async (email, token, firstName) => {
  try {
    console.log('\n📧 ===== ENVOI EMAIL DE VÉRIFICATION =====');
    console.log(`📨 Destinataire: ${email}`);
    console.log(`👤 Nom: ${firstName}`);
    console.log(`🔑 Token: ${token.substring(0, 20)}...`);
    
    // Vérifier la configuration email
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      throw new Error('Configuration email manquante: MAIL_USER et MAIL_PASS requis');
    }
    
    const transporter = createTransporter();
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/verify-email?token=${token}`;
    
    console.log(`🔗 URL de vérification: ${verificationUrl}`);
    
    const template = emailTemplates.verification(firstName, verificationUrl);
    
    console.log(`📧 Configuration email:`);
    console.log(`   - From: ${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`);
    console.log(`   - To: ${email}`);
    console.log(`   - Subject: ${template.subject}`);
    
    // Vérifier la connexion avant d'envoyer
    console.log('🔌 Vérification de la connexion SMTP...');
    await transporter.verify();
    console.log('✅ Connexion SMTP vérifiée');
    
    const info = await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    
    console.log(`✅ Email de vérification envoyé avec succès !`);
    console.log(`📬 Message ID: ${info.messageId}`);
    console.log(`📊 Réponse serveur: ${info.response}`);
    console.log('==========================================\n');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ ===== ERREUR ENVOI EMAIL DE VÉRIFICATION =====');
    console.error(`📧 Destinataire: ${email}`);
    console.error(`🚨 Type d'erreur: ${error.name}`);
    console.error(`💬 Message: ${error.message}`);
    
    if (error.code) {
      console.error(`🔢 Code d'erreur: ${error.code}`);
    }
    
    if (error.response) {
      console.error(`📡 Réponse serveur: ${error.response}`);
    }
    
    console.error(`📚 Stack: ${error.stack}`);
    console.error('==========================================\n');
    
    // Ne pas faire échouer l'inscription si l'email échoue
    console.log('⚠️  L\'inscription continue malgré l\'échec de l\'envoi d\'email');
    return false;
  }
};

/**
 * Envoyer un email de réinitialisation de mot de passe
 */
const sendPasswordResetEmail = async (email, token, firstName) => {
  try {
    const transporter = createTransporter();
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset-password?token=${token}`;
    const template = emailTemplates.passwordReset(firstName, resetUrl);
    
    if (process.env.NODE_ENV === 'development' && process.env.MAIL_DEBUG === 'true') {
      // En mode développement, afficher l'email dans la console
      console.log('\n📧 ===== EMAIL DE RÉINITIALISATION DE MOT DE PASSE =====');
      console.log(`📨 À: ${email}`);
      console.log(`📋 Sujet: ${template.subject}`);
      console.log(`🔗 URL de réinitialisation: ${resetUrl}`);
      console.log('📄 Contenu HTML:');
      console.log(template.html);
      console.log('================================================\n');
      
      return true;
    }
    
    await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    
    console.log(`✅ Email de réinitialisation envoyé à ${email}`);
    return true;
    
  } catch (error) {
    console.error('❌ Erreur envoi email de réinitialisation:', error);
    throw error;
  }
};

/**
 * Envoyer un email de confirmation de commande
 */
const sendOrderConfirmationEmail = async (email, firstName, orderData) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates.orderConfirmation(
      firstName,
      orderData.orderNumber,
      orderData.total,
      orderData.items
    );
    
    await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    
    console.log(`✅ Email de confirmation de commande envoyé à ${email}`);
    return true;
    
  } catch (error) {
    console.error('❌ Erreur envoi email de confirmation:', error);
    throw error;
  }
};

/**
 * Envoyer un email de changement de statut de commande
 */
const sendOrderStatusUpdateEmail = async (email, firstName, orderNumber, status, trackingInfo = {}) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates.orderStatusUpdate(firstName, orderNumber, status, trackingInfo);
    
    await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    
    console.log(`✅ Email de changement de statut (${status}) envoyé à ${email}`);
    return true;
    
  } catch (error) {
    console.error(`❌ Erreur envoi email changement statut (${status}):`, error);
    throw error;
  }
};

/**
 * Envoyer une newsletter
 */
const sendNewsletterEmail = async (email, firstName, subject, content) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates.newsletter(firstName, subject, content);
    
    await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    
    console.log(`✅ Newsletter envoyée à ${email}`);
    return true;
    
  } catch (error) {
    console.error('❌ Erreur envoi newsletter:', error);
    throw error;
  }
};

/**
 * Envoi générique d'un email (utilisé par la queue des campagnes marketing)
 */
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `${process.env.MAIL_FROM_NAME || 'AfrikMode'} <${process.env.MAIL_FROM}>`,
      to,
      subject,
      html,
      text: text || undefined
    });
    console.log(`✅ Email envoyé à ${to}`);
    return true;
  } catch (error) {
    console.error(`❌ Erreur envoi email à ${to}:`, error.message);
    throw error;
  }
};

/**
 * Envoyer email de création de ticket
 */
const sendTicketCreatedNotification = async (user, ticket) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketCreated(user.first_name, ticket);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email ticket créé envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email ticket créé:', error);
    throw error;
  }
};

/**
 * Envoyer email d'assignation de ticket à l'agent
 */
const sendTicketAssignedNotification = async (agent, ticket) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketAssigned(agent.first_name, ticket);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: agent.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email ticket assigné envoyé à ${agent.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email ticket assigné:', error);
    throw error;
  }
};

/**
 * Envoyer email de réponse agent au client
 */
const sendTicketResponseNotification = async (ticket, message) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketResponse(ticket.customer.name.split(' ')[0], ticket, message);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: ticket.customer.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email réponse ticket envoyé à ${ticket.customer.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email réponse ticket:', error);
    throw error;
  }
};

/**
 * Envoyer email de message client à l'agent
 */
const sendTicketMessageNotification = async (ticket, message) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketMessage(ticket.agent.name.split(' ')[0], ticket, message);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: ticket.agent.email, // Email de l'agent via une jointure
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email message ticket envoyé à l'agent`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email message ticket:', error);
    throw error;
  }
};

/**
 * Envoyer email de ticket résolu
 */
const sendTicketResolvedNotification = async (ticket) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketResolved(ticket.customer.name.split(' ')[0], ticket);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: ticket.customer.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email ticket résolu envoyé à ${ticket.customer.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email ticket résolu:', error);
    throw error;
  }
};

/**
 * Envoyer email de ticket fermé
 */
const sendTicketClosedNotification = async (ticket) => {
  try {
    const transporter = createTransporter();
    
    const template = emailTemplates.ticketClosed(ticket.customer.name.split(' ')[0], ticket);
    
    const mailOptions = {
      from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
      to: ticket.customer.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email ticket fermé envoyé à ${ticket.customer.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email ticket fermé:', error);
    throw error;
  }
};

/**
 * Envoyer email d'escalade aux managers
 */
const sendTicketEscalatedNotification = async (ticket, reason) => {
  try {
    const transporter = createTransporter();
    
    // Récupérer les emails des managers
    const managers = await db('users')
      .select('email', 'first_name')
      .whereIn('role', ['admin'])
      .where('status', 'active')
      .whereNull('deleted_at');

    if (managers.length === 0) return;

    const template = emailTemplates.ticketEscalated(ticket, reason);
    
    // Envoyer à tous les managers
    const promises = managers.map(manager => {
      const mailOptions = {
        from: `"Support AfrikMode" <${process.env.MAIL_FROM}>`,
        to: manager.email,
        subject: template.subject,
        html: template.html.replace('{{managerName}}', manager.first_name),
        text: template.text.replace('{{managerName}}', manager.first_name)
      };

      return transporter.sendMail(mailOptions);
    });

    await Promise.all(promises);
    console.log(`✅ Email escalade envoyé à ${managers.length} managers`);
  } catch (error) {
    console.error('❌ Erreur envoi email escalade:', error);
    throw error;
  }
};

/**
 * Envoyer email d'approbation de candidature vendeur
 */
const sendVendorApprovalEmail = async (user, vendorRequest) => {
  try {
    // Validation des paramètres
    if (!user || !user.email) {
      throw new Error('Email utilisateur manquant');
    }

    if (!vendorRequest || !vendorRequest.business_name) {
      throw new Error('Informations boutique manquantes');
    }

    const transporter = createTransporter();

    // Utiliser first_name ou firstName
    const firstName = user.first_name || user.firstName || 'Cher vendeur';
    const businessName = vendorRequest.business_name || 'Votre boutique';

    const template = emailTemplates.vendorApproval(firstName, businessName);

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    console.log(`📧 Tentative d'envoi email approbation à ${user.email}...`);
    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email approbation vendeur envoyé avec succès à ${user.email}`, {
      messageId: result.messageId,
      response: result.response
    });
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email approbation vendeur:', error);
    console.error('Détails:', {
      userEmail: user?.email,
      businessName: vendorRequest?.business_name,
      errorMessage: error.message,
      errorCode: error.code
    });
    throw error;
  }
};

/**
 * Envoyer email de rejet de candidature vendeur
 */
const sendVendorRejectionEmail = async (user, vendorRequest, rejectionReason) => {
  try {
    const transporter = createTransporter();

    const template = emailTemplates.vendorRejection(
      user.first_name,
      vendorRequest.business_name,
      rejectionReason
    );

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email rejet vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email rejet vendeur:', error);
    throw error;
  }
};

/**
 * Envoyer email de demande d'informations complémentaires
 */
const sendVendorInfoRequestEmail = async (user, vendorRequest, infoRequestMessage) => {
  try {
    const transporter = createTransporter();

    const template = emailTemplates.vendorInfoRequest(
      user.first_name,
      vendorRequest.business_name,
      infoRequestMessage
    );

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email demande info vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email demande info vendeur:', error);
    throw error;
  }
};

/**
 * Envoyer email d'avertissement vendeur
 */
const sendVendorWarningEmail = async (user, vendor, sanction) => {
  try {
    const transporter = createTransporter();

    const template = emailTemplates.vendorWarning(
      user.first_name,
      vendor.business_name,
      sanction
    );

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email avertissement vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email avertissement vendeur:', error);
    throw error;
  }
};

/**
 * Envoyer email de suspension vendeur
 */
const sendVendorSuspensionEmail = async (user, vendor, sanction) => {
  try {
    const transporter = createTransporter();

    const template = emailTemplates.vendorSuspension(
      user.first_name,
      vendor.business_name,
      sanction
    );

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email suspension vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email suspension vendeur:', error);
    throw error;
  }
};

/**
 * Envoyer email de bannissement vendeur
 */
const sendVendorBanEmail = async (user, vendor, sanction) => {
  try {
    const transporter = createTransporter();

    const template = emailTemplates.vendorBan(
      user.first_name,
      vendor.business_name,
      sanction
    );

    const mailOptions = {
      from: `"AfrikMode Vendeurs" <${process.env.MAIL_FROM}>`,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email bannissement vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email bannissement vendeur:', error);
    throw error;
  }
};

/**
 * Email de confirmation de soumission de demande vendeur
 */
const sendVendorRequestConfirmationEmail = async (user, vendorRequest) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"AfrikMode" <${process.env.MAIL_USER}>`,
      to: user.email,
      subject: 'Demande vendeur reçue - AfrikMode 🌍',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
            <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Mode Africaine Authentique</p>
          </div>

          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #8B2E2E; margin-top: 0;">Demande vendeur reçue</h2>

            <p style="color: #333; line-height: 1.6;">Bonjour ${user.first_name},</p>

            <p style="color: #333; line-height: 1.6;">
              Nous avons bien reçu votre demande pour devenir vendeur sur AfrikMode. Votre dossier est en cours d'examen.
            </p>

            <div style="background-color: #F0F8F0; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #6B8E23; margin-top: 0;">Détails de votre demande:</h3>
              <ul style="color: #333; line-height: 1.8;">
                <li><strong>Nom de l'entreprise:</strong> ${vendorRequest.business_name}</li>
                <li><strong>Type d'entreprise:</strong> ${vendorRequest.business_type}</li>
                <li><strong>Email de contact:</strong> ${vendorRequest.contact_email}</li>
                <li><strong>Date de soumission:</strong> ${new Date(vendorRequest.created_at).toLocaleDateString('fr-FR')}</li>
              </ul>
            </div>

            <p style="color: #333; line-height: 1.6;">
              Nous examinerons votre demande dans les prochains jours et vous tiendrons informé par email de l'avancement.
            </p>

            <p style="color: #333; line-height: 1.6; margin-top: 20px;">
              Cordialement,<br>
              L'équipe AfrikMode
            </p>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>AfrikMode - Plateforme e-commerce de mode africaine</p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email confirmation demande vendeur envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email confirmation:', error);
    throw error;
  }
};

/**
 * Email de notification aux admins pour nouvelle demande vendeur
 */
const sendNewVendorRequestNotificationEmail = async (admin, vendorRequest) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"AfrikMode" <${process.env.MAIL_USER}>`,
      to: admin.email,
      subject: 'Nouvelle demande vendeur à examiner - AfrikMode',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
          <h2 style="color: #8B2E2E;">Nouvelle demande vendeur</h2>

          <p>Bonjour ${admin.first_name},</p>

          <p>Une nouvelle demande vendeur a été soumise et nécessite votre examen.</p>

          <div style="background-color: #F0F8F0; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #6B8E23;">Détails:</h3>
            <ul>
              <li><strong>Nom de l'entreprise:</strong> ${vendorRequest.business_name}</li>
              <li><strong>Type:</strong> ${vendorRequest.business_type}</li>
              <li><strong>Email:</strong> ${vendorRequest.contact_email}</li>
              <li><strong>Téléphone:</strong> ${vendorRequest.contact_phone}</li>
            </ul>
          </div>

          <p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/admin/vendor-requests/${vendorRequest.id}"
               style="display: inline-block; padding: 12px 24px; background-color: #8B2E2E; color: white; text-decoration: none; border-radius: 5px;">
              Examiner la demande
            </a>
          </p>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email notification admin envoyé à ${admin.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi notification admin:', error);
    throw error;
  }
};

/**
 * Email de notification aux admins pour demande vendeur mise à jour
 */
const sendVendorRequestUpdatedNotificationEmail = async (admin, vendorRequest) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"AfrikMode" <${process.env.MAIL_USER}>`,
      to: admin.email,
      subject: 'Demande vendeur mise à jour - AfrikMode',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #8B2E2E;">Demande vendeur mise à jour</h2>

          <p>Bonjour ${admin.first_name},</p>

          <p>Une demande vendeur a été mise à jour suite à votre demande d'informations complémentaires.</p>

          <div style="background-color: #F0F8F0; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Entreprise: ${vendorRequest.business_name}</h3>
          </div>

          <p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/admin/vendor-requests/${vendorRequest.id}"
               style="display: inline-block; padding: 12px 24px; background-color: #8B2E2E; color: white; text-decoration: none; border-radius: 5px;">
              Voir les modifications
            </a>
          </p>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email notification mise à jour envoyé à ${admin.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi notification:', error);
    throw error;
  }
};

/**
 * Email de confirmation de candidature vendeur (boutique)
 */
const sendVendorApplicationConfirmationEmail = async (user, store, applicationNumber) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: user.email,
      subject: 'Candidature vendeur reçue - AfrikMode 🌍',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #8B2E2E; font-size: 28px; margin: 0;">AfrikMode</h1>
            <p style="color: #6B8E23; font-size: 16px; margin: 5px 0;">Mode Africaine Authentique</p>
          </div>

          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #8B2E2E; margin-top: 0;">Candidature reçue avec succès !</h2>

            <p style="color: #333; line-height: 1.6;">Bonjour ${user.first_name || 'Cher vendeur'},</p>

            <p style="color: #333; line-height: 1.6;">
              Nous avons bien reçu votre candidature pour ouvrir une boutique sur AfrikMode. Votre dossier est en cours d'examen.
            </p>

            <div style="background-color: #F0F8F0; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #6B8E23; margin-top: 0;">Détails de votre candidature:</h3>
              <ul style="color: #333; line-height: 1.8;">
                <li><strong>Numéro de candidature:</strong> <span style="font-family: monospace; font-weight: bold; color: #8B2E2E;">${applicationNumber}</span></li>
                <li><strong>Nom de la boutique:</strong> ${store.name}</li>
                <li><strong>Type d'entreprise:</strong> ${store.business_type || 'Non spécifié'}</li>
                <li><strong>Email de contact:</strong> ${store.email || user.email}</li>
                <li><strong>Date de soumission:</strong> ${new Date(store.created_at).toLocaleDateString('fr-FR', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</li>
              </ul>
            </div>

            <div style="background-color: #FFF4E6; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #FFA500;">
              <p style="color: #333; line-height: 1.6; margin: 0;">
                <strong>📋 Prochaines étapes:</strong><br>
                Notre équipe examinera votre candidature dans un délai de <strong>24 à 48 heures</strong>. 
                Vous recevrez un email une fois votre boutique approuvée.
              </p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/application-status?number=${applicationNumber}"
                 style="display: inline-block; padding: 12px 24px; background-color: #8B2E2E; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Suivre ma candidature
              </a>
            </div>

            <p style="color: #333; line-height: 1.6; margin-top: 20px;">
              Cordialement,<br>
              L'équipe AfrikMode
            </p>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>AfrikMode - Plateforme e-commerce de mode africaine</p>
            <p>Conservez ce numéro de candidature pour suivre l'avancement: <strong>${applicationNumber}</strong></p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email confirmation candidature envoyé à ${user.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email confirmation candidature:', error);
    throw error;
  }
};

/**
 * Email de notification aux admins pour nouvelle candidature boutique
 */
const sendNewVendorApplicationNotificationEmail = async (admin, store, applicationNumber) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: admin.email,
      subject: `Nouvelle candidature boutique à examiner - ${applicationNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF9F6;">
          <h2 style="color: #8B2E2E;">Nouvelle candidature boutique</h2>

          <p>Bonjour ${admin.first_name || 'Admin'},</p>

          <p>Une nouvelle candidature pour ouvrir une boutique a été soumise et nécessite votre examen.</p>

          <div style="background-color: #F0F8F0; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #6B8E23;">Détails:</h3>
            <ul style="color: #333; line-height: 1.8;">
              <li><strong>Numéro:</strong> <span style="font-family: monospace; font-weight: bold;">${applicationNumber}</span></li>
              <li><strong>Nom de la boutique:</strong> ${store.name}</li>
              <li><strong>Type:</strong> ${store.business_type || 'Non spécifié'}</li>
              <li><strong>Email:</strong> ${store.email || 'Non spécifié'}</li>
              <li><strong>Téléphone:</strong> ${store.phone || 'Non spécifié'}</li>
              <li><strong>Ville:</strong> ${store.city || 'Non spécifié'}</li>
              <li><strong>Pays:</strong> ${store.country || 'Non spécifié'}</li>
            </ul>
          </div>

          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/admin/stores/${store.id}"
               style="display: inline-block; padding: 12px 24px; background-color: #8B2E2E; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Examiner la candidature
            </a>
          </p>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Email notification admin envoyé à ${admin.email}`);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi notification admin:', error);
    throw error;
  }
};

/**
 * Test de la connexion email
 */
const testConnection = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Connexion email vérifiée avec succès');
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion email:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusUpdateEmail,
  sendNewsletterEmail,
  sendTicketCreatedNotification,
  sendTicketAssignedNotification,
  sendTicketResponseNotification,
  sendTicketMessageNotification,
  sendTicketResolvedNotification,
  sendTicketClosedNotification,
  sendTicketEscalatedNotification,
  sendVendorApprovalEmail,
  sendVendorRejectionEmail,
  sendVendorInfoRequestEmail,
  sendVendorWarningEmail,
  sendVendorSuspensionEmail,
  sendVendorBanEmail,
  sendVendorRequestConfirmationEmail,
  sendNewVendorRequestNotificationEmail,
  sendVendorRequestUpdatedNotificationEmail,
  sendVendorApplicationConfirmationEmail,
  sendNewVendorApplicationNotificationEmail,
  testConnection
};

/**
 * Email simplifié de soumission candidature vendeur
 */
const sendVendorApplicationSubmitted = async (userEmail, userName, storeName) => {
  if (process.env.MAIL_DEBUG === 'true') {
    console.log('📧 [EMAIL DEBUG] Confirmation candidature vendeur:', {
      to: userEmail,
      userName,
      storeName
    });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: userEmail,
      subject: 'Candidature vendeur reçue - AfrikMode',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #8B2E2E;">Candidature reçue !</h2>
          <p>Bonjour ${userName},</p>
          <p>Nous avons bien reçu votre candidature pour ouvrir la boutique <strong>${storeName}</strong> sur AfrikMode.</p>
          <p>Notre équipe examinera votre dossier dans les prochaines 24-48 heures.</p>
          <p>Vous recevrez un email dès que votre candidature sera traitée.</p>
          <p>Cordialement,<br>L'équipe AfrikMode</p>
        </div>
      `
    });
    console.log(`✅ Email confirmation candidature envoyé à ${userEmail}`);
  } catch (error) {
    console.error('❌ Erreur envoi email confirmation:', error);
    throw error;
  }
};

/**
 * Email notification nouvelle candidature pour admin
 */
const sendNewVendorApplicationNotification = async (adminEmail, adminName, applicantData) => {
  if (process.env.MAIL_DEBUG === 'true') {
    console.log('📧 [EMAIL DEBUG] Notification admin nouvelle candidature:', {
      to: adminEmail,
      applicant: applicantData.applicantName,
      store: applicantData.storeName
    });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: adminEmail,
      subject: `Nouvelle candidature vendeur - ${applicantData.storeName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #8B2E2E;">Nouvelle candidature vendeur</h2>
          <p>Bonjour ${adminName},</p>
          <p>Une nouvelle candidature vendeur a été soumise:</p>
          <ul>
            <li><strong>Candidat:</strong> ${applicantData.applicantName}</li>
            <li><strong>Email:</strong> ${applicantData.applicantEmail}</li>
            <li><strong>Boutique:</strong> ${applicantData.storeName}</li>
            <li><strong>ID:</strong> ${applicantData.applicationId}</li>
          </ul>
          <p><a href="${process.env.ADMIN_URL || 'http://localhost:4200'}/admin/vendor-applications/${applicantData.applicationId}" style="background-color: #8B2E2E; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Examiner la candidature</a></p>
        </div>
      `
    });
    console.log(`✅ Email notification admin envoyé à ${adminEmail}`);
  } catch (error) {
    console.error('❌ Erreur envoi email admin:', error);
    throw error;
  }
};

/**
 * Email d'approbation candidature vendeur
 */
const sendVendorApplicationApproved = async (userEmail, userName, storeName) => {
  if (process.env.MAIL_DEBUG === 'true') {
    console.log('📧 [EMAIL DEBUG] Candidature approuvée:', {
      to: userEmail,
      userName,
      storeName
    });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: userEmail,
      subject: '🎉 Candidature acceptée - Bienvenue chez AfrikMode !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #6B8E23;">Félicitations !</h2>
          <p>Bonjour ${userName},</p>
          <p>Excellente nouvelle ! Votre candidature pour ouvrir la boutique <strong>${storeName}</strong> a été approuvée.</p>
          <p>Vous pouvez maintenant accéder à votre espace vendeur et commencer à ajouter vos produits.</p>
          <p><a href="${process.env.FRONTEND_URL || 'http://localhost:4200'}/vendor/dashboard" style="background-color: #6B8E23; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Accéder au tableau de bord</a></p>
          <p>Bienvenue dans la famille AfrikMode ! 🌍</p>
          <p>L'équipe AfrikMode</p>
        </div>
      `
    });
    console.log(`✅ Email approbation envoyé à ${userEmail}`);
  } catch (error) {
    console.error('❌ Erreur envoi email approbation:', error);
    throw error;
  }
};

/**
 * Email de rejet candidature vendeur
 */
const sendVendorApplicationRejected = async (userEmail, userName, storeName, reason) => {
  if (process.env.MAIL_DEBUG === 'true') {
    console.log('📧 [EMAIL DEBUG] Candidature rejetée:', {
      to: userEmail,
      userName,
      storeName,
      reason
    });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"AfrikMode" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
      to: userEmail,
      subject: 'Candidature vendeur - AfrikMode',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #8B2E2E;">Candidature non retenue</h2>
          <p>Bonjour ${userName},</p>
          <p>Nous avons examiné votre candidature pour la boutique <strong>${storeName}</strong>.</p>
          <p>Malheureusement, nous ne pouvons pas donner suite à votre demande pour la raison suivante:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-left: 4px solid #8B2E2E; margin: 20px 0;">
            ${reason}
          </div>
          <p>N'hésitez pas à nous contacter si vous avez des questions ou si vous souhaitez soumettre une nouvelle candidature.</p>
          <p>Cordialement,<br>L'équipe AfrikMode</p>
        </div>
      `
    });
    console.log(`✅ Email rejet envoyé à ${userEmail}`);
  } catch (error) {
    console.error('❌ Erreur envoi email rejet:', error);
    throw error;
  }
};