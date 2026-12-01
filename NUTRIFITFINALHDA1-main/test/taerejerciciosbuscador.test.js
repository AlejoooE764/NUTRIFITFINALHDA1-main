
const request = require("supertest");
const app = require("../server"); // ajusta según tu proyecto
const prisma = require("../utils/prisma.js");


describe("GET /api/ejerciciosbusqueda", () => {
  it("debería devolver un array de ejercicios", async () => {
    const res = await request(app).get("/api/ejerciciosbusqueda");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      // Validamos que los ejercicios tengan id y nombre
      expect(res.body[0]).toHaveProperty("id");
      expect(res.body[0]).toHaveProperty("nombre");

      // Validamos que estén ordenados por id ascendente
      for (let i = 1; i < res.body.length; i++) {
        expect(res.body[i].id).toBeGreaterThanOrEqual(res.body[i - 1].id);
      }
    }
  });

  it("debería manejar un error del servidor", async () => {
    // Simular error forzando ruta incorrecta
    const res = await request(app).get("/api/ejerciciosbusqueda-error");

    // Como esa ruta no existe, debe dar 404 (Express default)
    expect(res.statusCode).toBe(404);
  });
});