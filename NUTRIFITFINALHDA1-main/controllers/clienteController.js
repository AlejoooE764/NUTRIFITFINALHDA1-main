const prisma = require('../utils/prisma.js');
// Función para crear un nuevo cliente
const createCliente = async (req, res) => {
  try {
    // Extrae los datos del cuerpo de la solicitud
    const {
      usuarioId,
      fotoPerfil,
      genero,
      edad,
      telefono,
      ciudad,
      pais,
      alturaCm,
      pesoActualKg,
      pesoObjetivoKg,
      condicionesMedicas,
      alergias,
      nivelActividad,
      objetivoGeneral,
      tipoAlimentacion,
      alimentosPreferidos,
      alimentosNoPreferidos,
      restriccionesDieteticas,
      plan,
    } = req.body;

    // Validación básica: asegura que el usuarioId exista
    if (!usuarioId) {
      return res
        .status(400)
        .json({ error: "El ID de usuario es obligatorio." });
    }

    // Busca el usuario asociado
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
    });

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    // Convierte las cadenas de texto a números para los campos numéricos
    const data = {
      usuarioId: Number(usuarioId),
      fotoPerfil,
      genero,
      edad: Number(edad) || null,
      telefono,
      ciudad,
      pais,
      alturaCm: Number(alturaCm) || null,
      pesoActualKg: Number(pesoActualKg) || null,
      pesoObjetivoKg: Number(pesoObjetivoKg) || null,
      condicionesMedicas,
      alergias,
      nivelActividad,
      objetivoGeneral,
      tipoAlimentacion,
      alimentosPreferidos,
      alimentosNoPreferidos,
      restriccionesDieteticas,
      plan,
    };

    // Crea un nuevo registro de cliente en la base de datos usando Prisma
    const newCliente = await prisma.cliente.create({
      data: {
        nombreCompleto: usuario.name || "",
        correoElectronico: usuario.email,
        ...data,
      },
      include: {
        usuario: true,
      },
    });

    // Envía una respuesta de éxito con el nuevo cliente creado
    res.status(201).json({
      ...newCliente,
      nombreCompleto: newCliente.usuario.name,
      correo: newCliente.usuario.email,
    });
  } catch (error) {
    console.error("Error al crear el cliente:", error);
    // Envía una respuesta de error en caso de fallo
    res
      .status(500)
      .json({ error: "Ha ocurrido un error al crear el cliente." });
  }
};

// Función para actualizar un cliente existente
const updateCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fotoPerfil,
      genero,
      edad,
      telefono,
      ciudad,
      pais,
      alturaCm,
      pesoActualKg,
      pesoObjetivoKg,
      condicionesMedicas,
      alergias,
      nivelActividad,
      objetivoGeneral,
      tipoAlimentacion,
      alimentosPreferidos,
      alimentosNoPreferidos,
      restriccionesDieteticas,
      plan,
    } = req.body;

    const updatedCliente = await prisma.cliente.update({
      where: { id: Number(id) },
      data: {
        fotoPerfil,
        genero,
        edad: Number(edad) || null,
        telefono,
        ciudad,
        pais,
        alturaCm: Number(alturaCm) || null,
        pesoActualKg: Number(pesoActualKg) || null,
        pesoObjetivoKg: Number(pesoObjetivoKg) || null,
        condicionesMedicas,
        alergias,
        nivelActividad,
        objetivoGeneral,
        tipoAlimentacion,
        alimentosPreferidos,
        alimentosNoPreferidos,
        restriccionesDieteticas,
        plan,
      },
      include: {
        usuario: true,
      },
    });

    res.status(200).json({
      ...updatedCliente,
      nombreCompleto: updatedCliente.usuario.name,
      correo: updatedCliente.usuario.email,
    });
  } catch (error) {
    console.error("Error al actualizar el cliente:", error);
    res
      .status(500)
      .json({ error: "Ha ocurrido un error al actualizar el cliente." });
  }
};

// entrenador
// entrenador.controller.js
const createEntrenador = async (req, res) => {
  try {
    const {
      nombreCompleto,
      usuarioId,
      clienteId,
      fotoPerfil,
      edad,
      telefono,
      ciudad,
      pais,
      biografia,
      nivelAcademico,
      certificaciones,
      aniosExperiencia,
      especialidades,
      documentosAdjuntos,
    } = req.body;

    // Validación básica: asegura que los campos obligatorios existan
    if (!nombreCompleto || !usuarioId || !clienteId) {
      return res
        .status(400)
        .json({
          error:
            "El nombre completo, ID de usuario y ID de cliente son obligatorios.",
        });
    }

    const newEntrenador = await prisma.entrenador.create({
      data: {
        nombreCompleto,
        usuarioId,
        clienteId,
        fotoPerfil,
        edad: Number(edad),
        telefono,
        ciudad,
        pais,
        biografia,
        nivelAcademico,
        certificaciones,
        aniosExperiencia: Number(aniosExperiencia),
        especialidades,
        documentosAdjuntos,
      },
    });

    res.status(201).json(newEntrenador);
  } catch (error) {
    console.error("Error al crear el entrenador:", error);
    res
      .status(500)
      .json({ error: "Ha ocurrido un error al crear el entrenador." });
  }
};

// Función para obtener todos los entrenadores
const getAllEntrenadores = async (req, res) => {
  try {
    const entrenadores = await prisma.entrenador.findMany();
    res.status(200).json(entrenadores);
  } catch (error) {
    console.error("Error al obtener los entrenadores:", error);
    res
      .status(500)
      .json({ error: "Ha ocurrido un error al obtener los entrenadores." });
  }
};

const getAllClientes = async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({
      select: {
        id: true,
        nombreCompleto: true,
        correoElectronico: true,
      },
    });
    res.status(200).json(clientes);
  } catch (error) {
    console.error("Error al obtener los cliente:", error);
    res
      .status(500)
      .json({ error: "Ha ocurrido un error al obtener los cliente." });
  }
};

// Obtener datos del cliente por su usuarioId
const getClienteByUsuarioId = async (req, res) => {
  const { usuarioId } = req.params;

  try {
    const cliente = await prisma.cliente.findUnique({
      where: { usuarioId: Number(usuarioId) },
      include: { usuario: true },
    });

    if (!cliente) {
      return res
        .status(404)
        .json({ error: "Cliente no encontrado para este usuario" });
    }

    res.status(200).json({
      ...cliente,
      nombreCompleto: cliente.usuario.name,
      correo: cliente.usuario.email,
    });
  } catch (error) {
    console.error("Error al obtener cliente por usuarioId:", error);
    res.status(500).json({ error: "Error al obtener cliente" });
  }
};

module.exports = {
  createCliente,
  updateCliente,
  createEntrenador,
  getAllEntrenadores,
  getClienteByUsuarioId,
  getAllClientes,
};
