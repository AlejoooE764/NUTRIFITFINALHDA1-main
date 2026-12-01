// tests/cliente.test.js
const request = require("supertest");
const app = require("../server"); // ajusta según tu proyecto
const prisma = require("../utils/prisma.js");

describe("GET /api/rutinas", () => {
  it("debería devolver un array de rutinas con sus ejercicios", async () => {
    const res = await request(app).get("/api/rutinas");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty("id");
      expect(res.body[0]).toHaveProperty("nombre");
      expect(res.body[0]).toHaveProperty("ejercicios");
      expect(Array.isArray(res.body[0].ejercicios)).toBe(true);
    }
  });

  it("debería devolver rutinas ordenadas por creadoEn descendente", async () => {
    const res = await request(app).get("/api/rutinas");

    expect(res.statusCode).toBe(200);

    const rutinas = res.body;
    if (rutinas.length > 1) {
      for (let i = 1; i < rutinas.length; i++) {
        const fechaAnterior = new Date(rutinas[i - 1].creadoEn);
        const fechaActual = new Date(rutinas[i].creadoEn);
        expect(fechaAnterior >= fechaActual).toBe(true);
      }
    }
  });

  it("debería manejar un error del servidor", async () => {
    // Simulamos error consultando a una ruta que no existe
    const res = await request(app).get("/api/rutinas-error");
    expect(res.statusCode).toBe(404); // Express devuelve 404 si la ruta no existe
  });
});
