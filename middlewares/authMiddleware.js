const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.cookies.token; // si token stocké dans cookie
  console.log('Token reçu :', token);

  if (!token) return res.status(401).send('Token requis');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('User décodé :', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).send('Token invalide');
  }
};
