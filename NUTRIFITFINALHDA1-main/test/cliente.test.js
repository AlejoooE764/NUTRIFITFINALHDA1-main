// tests/cliente.test.js
const request = require("supertest");
const app = require("../server"); // ajusta según tu proyecto
const prisma = require("../utils/prisma.js");

describe("POST /api/clientes", () => {
  // Suponiendo que no quieres limpiar la BD

  it("debería crear un nuevo cliente correctamente", async () => {
    // Primero crea un usuario de prueba para relacionarlo
    const usuario = await prisma.usuario.create({
      data: {
        name: "Hector Osorio",
        email: "hector@test.com",
        password: "123456", // solo para prueba
      },
    });

    const newCliente = {
      usuarioId: usuario.id,
      fotoPerfil: "http://foto.com/perfil.jpg",
      genero: "Masculino",
      edad: 30,
      telefono: "3001234567",
      ciudad: "Medellín",
      pais: "Colombia",
      alturaCm: 175,
      pesoActualKg: 70,
      pesoObjetivoKg: 65,
      condicionesMedicas: "Ninguna",
      alergias: "Ninguna",
      nivelActividad: "Moderado",
      objetivoGeneral: "Bajar peso",
      tipoAlimentacion: "Keto",
      alimentosPreferidos: "Pollo, huevos",
      alimentosNoPreferidos: "Pescado",
      restriccionesDieteticas: "Sin gluten",
      plan: "Plan A",
    };

    const res = await request(app)
      .post("/api/clientes")
      .send(newCliente)
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.nombreCompleto).toBe(usuario.name);
    expect(res.body.correo).toBe(usuario.email);
    expect(res.body.genero).toBe(newCliente.genero);
  });

  it("debería devolver 400 si no se envía usuarioId", async () => {
    const res = await request(app)
      .post("/api/clientes")
      .send({}) // nada
      .expect(400);

    expect(res.body).toHaveProperty("error", "El ID de usuario es obligatorio.");
  });

  it("debería devolver 404 si el usuario no existe", async () => {
    const res = await request(app)
      .post("/api/clientes")
      .send({ usuarioId: 999999 }) // ID que no existe
      .expect(404);

    expect(res.body).toHaveProperty("error", "Usuario no encontrado.");
  });

  it("debería manejar errores del servidor", async () => {
    jest.spyOn(prisma.cliente, "create").mockImplementation(() => {
      throw new Error("DB failure");
    });

    const data = {
      usuarioId: 1, // asume que existe, no importa para este test
    };

    const res = await request(app)
      .post("/api/clientes")
      .send(data)
      .expect(500);

    expect(res.body).toHaveProperty(
      "error",
      "Ha ocurrido un error al crear el cliente."
    );

    prisma.cliente.create.mockRestore();
  });
});
