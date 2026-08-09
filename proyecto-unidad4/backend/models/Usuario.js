const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: false, // los usuarios de Google no tienen password
    },
    edad: {
      type: Number,
      required: false,
    },
    googleId: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true, // crea createdAt y updatedAt automáticamente
  }
);

module.exports = mongoose.model("Usuario", usuarioSchema);
