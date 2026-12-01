// src/controllers/authController.js
const prisma = require('../utils/prisma.js');

const bcrypt = require("bcrypt");
const crypto = require("crypto");

const {
  enviarTokenPorCorreo,
  enviarUsuarioPorCorreo,
} = require("../utils/emailSender");

// -----------------------------
// REGISTRO DE USUARIO
// -----------------------------
exports.register = async (req, res) => {
  const { name, email, password, rolType } = req.body;

  try {
    // Validación de campos requeridos
    if (!name || !email || !password || !rolType) {
      return res.status(400).json({ error: "Llene todos los campos requeridos." });
    }

    // Validación de rolType
    const rolesPermitidos = ["ENTRENADOR", "CLIENTE"];
    if (!rolesPermitidos.includes(rolType)) {
      return res.status(400).json({ error: "Rol inválido. Debe ser ENTRENADOR o CLIENTE." });
    }

    // Verificar si el usuario ya existe por email
    const existingUsuario = await prisma.usuario.findUnique({
      where: { email: email.trim() },
    });
    if (existingUsuario) {
      return res.status(400).json({ error: "Ya existe un usuario con este correo." });
    }

    // Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario con el rol indicado
    const user = await prisma.usuario.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        password: hashedPassword,
        rol: rolType, // Usa el rol enviado en el body
      },
    });

    console.log("Usuario registrado:", user);

    return res.status(201).json({
      message: "Usuario registrado exitosamente.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
};


// -----------------------------
// INICIO DE SESIÓN
// -----------------------------
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).send("Correo y contraseña son requeridos.");
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      return res.status(404).json({ status: 404, data: [] });
    }

    const match = await bcrypt.compare(password, usuario.password);
    if (!match) {
      return res.status(404).json({ status: 404, data: [] });
    }

    req.session.userId = usuario.id;
    req.session.userName = usuario.name;
    req.session.userEmail = usuario.email;

    return res.status(200).json({ status: 200, data: usuario });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).send("Error interno en el servidor");
  }
};

// -----------------------------
// CIERRE DE SESIÓN
// -----------------------------
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error al cerrar sesión:", err);
      return res.status(500).send("Error al cerrar sesión");
    }
    res.clearCookie("connect.sid");
    res.redirect("/login.html");
  });
};

// -----------------------------
// RECUPERAR USUARIO POR CORREO
// -----------------------------
exports.recuperarUsuario = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await prisma.usuario.findUnique({ where: { email } });

    if (!user) {
      return res
        .status(404)
        .json({ error: "No se encontró un usuario con ese correo" });
    }

    // Enviar usuario por correo (opcional)
    await enviarUsuarioPorCorreo(email, user.name);

    res.status(200).json({
      message: "Usuario encontrado",
      username: user.name || user.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al recuperar el usuario" });
  }
};

// -----------------------------
// ENVÍO DE TOKEN POR CORREO
// -----------------------------
exports.enviarTokenRecuperacion = async (req, res) => {
  const { email } = req.body;

  try {
    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      return res.status(404).json({ error: "Correo no encontrado" });
    }

    const token = crypto.randomBytes(20).toString("hex");

    await prisma.usuario.update({
      where: { email },
      data: {
        resetToken: token,
        resetTokenExpiry: new Date(Date.now() + 15 * 60 * 1000), // 15 minutos
      },
    });

    await enviarTokenPorCorreo(email, token);

    res.status(200).json({ message: "Token enviado al correo" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al generar token" });
  }
};

// -----------------------------
// CAMBIO DE CONTRASEÑA USANDO TOKEN
// -----------------------------
exports.cambiarContrasena = async (req, res) => {
  const { token, nuevaContrasena } = req.body;

  try {
    const usuario = await prisma.usuario.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gte: new Date() }, // Token no expirado
      },
    });

    if (!usuario) {
      return res.status(400).json({ error: "Token inválido o expirado" });
    }

    const hashedPassword = await bcrypt.hash(nuevaContrasena, 10);

    await prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    res.status(200).json({ message: "Contraseña cambiada con éxito" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cambiar la contraseña" });
  }
};
