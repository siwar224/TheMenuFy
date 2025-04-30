const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Ton e-mail
    pass: process.env.EMAIL_PASS, // Ton mot de passe e-mail
  },
});

const sendResetEmail = async (email, token) => {
  const resetLink = `http://localhost:5173/Reset?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Réinitialisation du mot de passe",
    html: `
      <!DOCTYPE html>
      <html lang="fr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Réinitialisation du mot de passe</title>
          <style>
            /* Tailwind CSS intégré pour l'email */
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f4f4f4;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #ffffff;
              border-radius: 8px;
              box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            }
            .navbar {
              background-color: #ffcabc; /* Couleur de fond : Jaune pâle */
              padding: 10px 0;
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-radius: 8px;
            }
            .navbar h1 {
              color: white;
              font-size: 24px;
              margin-left: 20px;
            }
            .navbar .nav-links {
              display: flex;
              gap: 20px;
            }
            .navbar .nav-links a {
              color: white;
              text-decoration: none;
              font-weight: bold;
            }
            .navbar .nav-links a:hover {
              color: #f18574; /* Couleur au survol : Orange doux */
            }
            .footer {
              background-color: #f18574; /* Couleur de fond : Orange doux */
              padding: 20px;
              text-align: center;
              color: white;
              border-radius: 8px;
            }
            .button {
              display: inline-block;
              padding: 15px 30px;
              background-color: #f18574; /* Couleur de fond : Orange doux */
              color: white;
              text-decoration: none;
              font-weight: bold;
              border-radius: 5px;
            }
            .button:hover {
              background-color: #e15c5c; /* Couleur au survol : Teinte plus foncée */
            }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Navbar -->
            <div class="navbar">
              <h1>TheMenuFy</h1>
              <div class="nav-links">
                <a href="#">Home</a>
                <a href="#">About Us</a>
                <a href="#">Our Menu</a>
                <a href="#">Services</a>
                <a href="#">Contact</a>
              </div>
            </div>

            <!-- Main content -->
            <main style="margin-top: 20px;">
              <h2 style="font-size: 24px; color: #333;">Bonjour,</h2>
              <p style="font-size: 16px; color: #555;">
                Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe pour votre compte.
              </p>
              <a href="${resetLink}" class="button">Réinitialiser le mot de passe</a>
              <p style="font-size: 16px; color: #555;">
                Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail.
              </p>
              <p style="font-size: 16px; color: #555;">
                Merci, <br> L'équipe de Mealesse
              </p>
            </main>

            <!-- Footer -->
            <div class="footer">
              <p>
                Cet e-mail a été envoyé à <a href="mailto:${email}" style="color: #ffffff;">${email}</a>.
                Si vous ne souhaitez plus recevoir ces e-mails, vous pouvez <a href="#" style="color: #ff9800;">vous désabonner</a>.
              </p>
              <p>&copy; 2025 Mealesse. Tous droits réservés.</p>
            </div>
          </div>
        </body>
      </html>
    `,
  });
};

module.exports = { sendResetEmail };
