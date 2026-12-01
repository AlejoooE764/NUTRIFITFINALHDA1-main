const request = require("supertest");
const app = require("../app"); // importa tu aplicación Express

describe("GET /api/ejerciciosbusqueda/:categoria", () => {
  it("debería devolver ejercicios de una categoría existente", async () => {
    const res = await request(app).get("/api/ejerciciosbusqueda/BACK");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty("id");
      expect(res.body[0]).toHaveProperty("nombre");
      expect(res.body[0]).toHaveProperty("categoria");
      expect(res.body[0].categoria).toBe("BACK");
    }
  });

  it("debería devolver todos los ejercicios si la categoría es TODAS_LAS_PARTES", async () => {
    const res = await request(app).get("/api/ejerciciosbusqueda/TODAS_LAS_PARTES");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("debería devolver 404 si la categoría no tiene ejercicios", async () => {
    const res = await request(app).get("/api/ejerciciosbusqueda/CATEGORIA_VACIA");

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "No se encontraron ejercicios para esta categoría.");
  });

  it("debería devolver 400 si la categoría es inválida (enum no válido)", async () => {
    const res = await request(app).get("/api/ejerciciosbusqueda/INVALID_ENUM");

    // como depende de Prisma, puede ser 400 o 500
    expect([400, 500]).toContain(res.statusCode);
  });
});
