import User from '../models/User.js';
import { generateToken } from '../config/generateToken.js';

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Publico
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Verifica que el correo no este ya registrado
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'El correo ya esta registrado' });
    }

    // Crea el usuario (la contrasena se encripta en el modelo)
    const user = await User.create({ name, email, password });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Iniciar sesion
// @route   POST /api/auth/login
// @access  Publico
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    // Verifica que exista y que la contrasena coincida
    if (user && (await user.matchPassword(password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    }

    res.status(401).json({ message: 'Correo o contrasena incorrectos' });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener perfil del usuario autenticado
// @route   GET /api/auth/profile
// @access  Privado
export const getProfile = async (req, res) => {
  // req.user viene del middleware protect
  res.json(req.user);
};
