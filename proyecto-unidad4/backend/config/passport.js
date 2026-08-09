const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const Usuario = require("../models/Usuario");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Buscar si el usuario ya existe por googleId
        let usuario = await Usuario.findOne({ googleId: profile.id });

        if (!usuario) {
          // Si no existe, buscar por email por si ya se registró antes
          usuario = await Usuario.findOne({ email: profile.emails[0].value });

          if (usuario) {
            // Vincular la cuenta de Google al usuario existente
            usuario.googleId = profile.id;
            await usuario.save();
          } else {
            // Crear un nuevo usuario
            usuario = await Usuario.create({
              nombre: profile.displayName,
              email: profile.emails[0].value,
              googleId: profile.id,
            });
          }
        }

        return done(null, usuario);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

// Guardar el id del usuario en la sesión
passport.serializeUser((usuario, done) => {
  done(null, usuario.id);
});

// Recuperar el usuario desde la sesión
passport.deserializeUser(async (id, done) => {
  try {
    const usuario = await Usuario.findById(id);
    done(null, usuario);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;
