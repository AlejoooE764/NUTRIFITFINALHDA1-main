const prisma = require('../utils/prisma.js');


//  TRAER TODAS EJERCICIOS DE BUSQUEDA
// Esta función obtiene todos los ejercicios de búsqueda desde la base de datos
const getAllEjerciciosBusqueda = async (req, res) => {
  try {
    const ejercicios = await prisma.Ejerciciobusqueda.findMany({
      orderBy: { id: 'asc' } // Ordenar por id de manera ascendente
    });
    res.json(ejercicios);
  } catch (error) {
    console.error("Error al obtener todos los ejercicios:", error);
    res.status(500).json({ error: "Error al obtener todos los ejercicios" });
  }
};

const getEjerciciosByCategoria = async (req, res) => {
  const { categoria } = req.params;

  try {
    let ejercicios;
    if (categoria.toUpperCase() === 'TODAS_LAS_PARTES') {
      ejercicios = await prisma.Ejerciciobusqueda.findMany({
        orderBy: { id: 'asc' }
      });
    } else {
      ejercicios = await prisma.Ejerciciobusqueda.findMany({
        where: {
          categoria: categoria.toUpperCase()
        },
        orderBy: { id: 'asc' }
      });
    }

    if (ejercicios.length === 0) {
      return res.status(404).json({ message: 'No se encontraron ejercicios para esta categoría.' });
    }

    res.json(ejercicios);
  } catch (error) {
    console.error(`Error al obtener ejercicios por categoría ${categoria}:`, error);
    // Revisar si el error es por un valor de enum inválido
    if (error.code === 'P2022' || error.message.includes('Invalid enum value')) {
        return res.status(400).json({ error: `La categoría '${categoria}' no es válida.` });
    }
    res.status(500).json({ error: 'Error al obtener los ejercicios.' });
  }
};







//..........................................................................................
// --- Routine Controllers ---

const getAllRoutines = async (req, res) => {
  try {
    const rutinas = await prisma.rutina.findMany({
      include: {
        ejercicios: true, // Include the related exercises for each routine
      },
      orderBy: {
        creadoEn: 'desc',
      }
    });
    res.json(rutinas);
  } catch (error) {
    console.error("Failed to get routines:", error);
    res.status(500).json({ error: "Failed to retrieve routines" });
  }
};

const createRoutine = async (req, res) => {
  const { nombre, descripcion, ejercicios } = req.body;

  if (!nombre) {
    return res.status(400).json({ message: 'Routine name is required' });
  }

  try {
    const newRutina = await prisma.rutina.create({
      data: {
        nombre,
        descripcion,
        ejercicios: {
          create: ejercicios.map(ex => ({
            nombre: ex.nombre,
            repeticiones: ex.repeticiones,
            instrucciones: ex.instrucciones,
          })),
        },
      },
      include: {
        ejercicios: true,
      },
    });
    res.status(201).json(newRutina);
  } catch (error) {
    console.error("Failed to create routine:", error);
    res.status(500).json({ error: "Failed to create routine" });
  }
};

const updateRoutine = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, ejercicios } = req.body;

  if (!nombre) {
    return res.status(400).json({ message: 'Routine name is required' });
  }

  try {
    // Prisma requires a transaction to update a routine and its exercises safely.
    // 1. Delete old exercises.
    // 2. Update the routine and create the new exercises.
    const updatedRutina = await prisma.$transaction(async (tx) => {
      await tx.ejercicio.deleteMany({
        where: { rutinaId: parseInt(id) },
      });

      const rutina = await tx.rutina.update({
        where: { id: parseInt(id) },
        data: {
          nombre,
          descripcion,
          ejercicios: {
            create: ejercicios.map(ex => ({
              nombre: ex.nombre,
              repeticiones: ex.repeticiones,
              instrucciones: ex.instrucciones,
            })),
          },
        },
        include: {
          ejercicios: true,
        },
      });
      return rutina;
    });

    res.json(updatedRutina);
  } catch (error) {
    console.error(`Failed to update routine ${id}:`, error);
    if (error.code === 'P2025') { // Prisma code for record not found
        return res.status(404).json({ message: 'Routine not found' });
    }
    res.status(500).json({ error: "Failed to update routine" });
  }
};

const deleteRoutine = async (req, res) => {
  const { id } = req.params;
  try {
    // Because of the foreign key relationship, we must delete the exercises first,
    // then the routine. A transaction ensures this happens atomically.
    await prisma.$transaction(async (tx) => {
      await tx.ejercicio.deleteMany({
        where: { rutinaId: parseInt(id) },
      });
      await tx.rutina.delete({
        where: { id: parseInt(id) },
      });
    });
    res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete routine ${id}:`, error);
    if (error.code === 'P2025') { // Prisma code for record not found
        return res.status(404).json({ message: 'Routine not found' });
    }
    res.status(500).json({ error: "Failed to delete routine" });
  }
};



const asignarRutina = async (req, res) => {
  const { clienteId, rutinaId } = req.body;

  // Validación: Se asegura de que ambos IDs están presentes en el cuerpo de la solicitud
  if (!clienteId || !rutinaId) {
    return res.status(400).json({ message: 'Se necesitan los campos clienteId y rutinaId' });
  }

  try {
    // Busca si ya existe una asignación para evitar duplicados
    const existingAssignment = await prisma.rutinaCliente.findUnique({
      where: {
        clienteId_rutinaId: {
          clienteId: Number(clienteId),
          rutinaId: Number(rutinaId),
        },
      },
    });

    if (existingAssignment) {
      // Usa un estado 409 (Conflict) para indicar que el recurso ya existe
      return res.status(409).json({ message: 'Esta rutina ya ha sido asignada a este cliente.' });
    }

    // Crea el nuevo registro de asignación en la base de datos
    const asignarRutinaResult = await prisma.rutinaCliente.create({
      data: {
        clienteId: Number(clienteId),
        rutinaId: Number(rutinaId),
      },
    });

    // Envía una respuesta de éxito con el nuevo registro creado
    res.status(201).json(asignarRutinaResult);
  } catch (error) {
    console.error("Error al asignar la rutina:", error);
    // Manejo de errores para un fallo en la creación
    res.status(500).json({ error: "Hubo un problema al asignar la rutina." });
  }
};



module.exports = {
  getAllRoutines,
  createRoutine,
  updateRoutine,
  deleteRoutine,
  getAllEjerciciosBusqueda,
  getEjerciciosByCategoria,
  asignarRutina,
};
