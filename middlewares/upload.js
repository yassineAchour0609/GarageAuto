const multer = require('multer');
const path = require('path');

// 📁 Configuration du stockage des fichiers sur le disque
const storage = multer.diskStorage({
  // Dossier de destination pour les fichiers uploadés
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Tous les fichiers seront enregistrés ici
  },

  // Génération d’un nom unique pour chaque fichier
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // On garde l’extension originale (.jpg, .png, etc.)
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

// 🧩 Filtre pour autoriser uniquement les images
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif/; // Types autorisés
  const ext = allowed.test(path.extname(file.originalname).toLowerCase()); // Vérifie extension
  const mime = allowed.test(file.mimetype); // Vérifie le type MIME
  if (ext && mime) cb(null, true); // ✅ Fichier accepté
  else cb(new Error('Seules les images sont autorisées'));
};

// Création du middleware multer avec config du stockage et du filtre
const upload = multer({ storage, fileFilter });

// Export du middleware pour l’utiliser dans d’autres fichiers (routes, contrôleurs)
module.exports = upload;
