const request = require("supertest");
const app = require("../server"); // ajusta según tu proyecto
const prisma = require("../utils/prisma.js");

describe("POST /api/alimentacion", () => {
  it("debería crear una alimentación con sus comidas", async () => {
    const res = await request(app)
      .post("/api/alimentacion")
      .send({
        nombre: "Plan Alimenticio Semanal",
        descripcion: "Plan de ejemplo",
        fechaInicio: "2025-08-28",
        fechaFin: "2025-09-04",
        comidas: [
          { tipo: "Desayuno", descripcion: "Avena con frutas", hora: "07:30" },
          { tipo: "Almuerzo", descripcion: "Pollo con arroz", hora: "12:30" },
        ],
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.nombre).toBe("Plan Alimenticio Semanal");
    expect(res.body.comidas.length).toBe(2);
    expect(res.body.comidas[0].tipo).toBe("Desayuno");
  });

  it("debería fallar si no tiene nombre", async () => {
    const res = await request(app)
      .post("/api/alimentacion")
      .send({
        fechaInicio: "2025-08-28",
        fechaFin: "2025-09-04",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("El nombre es obligatorio");
  });

  it("debería fallar si no tiene fechaInicio", async () => {
    const res = await request(app)
      .post("/api/alimentacion")
      .send({
        nombre: "Plan sin fecha inicio",
        fechaFin: "2025-09-04",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("La fecha de inicio es obligatoria");
  });

  it("debería fallar si no tiene fechaFin", async () => {
    const res = await request(app)
      .post("/api/alimentacion")
      .send({
        nombre: "Plan sin fecha fin",
        fechaInicio: "2025-08-28",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("La fecha de fin es obligatoria");
  });
});
