const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const port = 3000;

// Middleware para JSON
app.use(express.json());

// Conexión a SQLite (se crea si no existe)
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error("Error al abrir DB:", err.message);
  } else {
    console.log("Conectado a SQLite.");
    db.run(
      `CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL
      )`
    );
  }
});

// ==========================
// RUTAS CRUD
// ==========================

// GET → obtener todos los productos
app.get("/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET → obtener producto por ID
app.get("/products/:id", (req, res) => {
  db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Producto no encontrado" });
    res.json(row);
  });
});

// POST → crear producto
app.post("/products", (req, res) => {
  const { name, price } = req.body;
  if (!name || price == null)
    return res.status(400).json({ error: "Faltan campos" });

  db.run(
    "INSERT INTO products (name, price) VALUES (?, ?)",
    [name, price],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, name, price });
    }
  );
});

// PUT → reemplazar producto (todos los campos)
app.put("/products/:id", (req, res) => {
  const { name, price } = req.body;
  if (!name || price == null)
    return res.status(400).json({ error: "Faltan campos" });

  db.run(
    "UPDATE products SET name = ?, price = ? WHERE id = ?",
    [name, price, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0)
        return res.status(404).json({ error: "Producto no encontrado" });
      res.json({ id: req.params.id, name, price });
    }
  );
});

// PATCH → actualizar parcialmente producto
app.patch("/products/:id", (req, res) => {
  const { name, price } = req.body;

  db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Producto no encontrado" });

    const updatedName = name || row.name;
    const updatedPrice = price != null ? price : row.price;

    db.run(
      "UPDATE products SET name = ?, price = ? WHERE id = ?",
      [updatedName, updatedPrice, req.params.id],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: req.params.id, name: updatedName, price: updatedPrice });
      }
    );
  });
});

// DELETE → eliminar producto
app.delete("/products/:id", (req, res) => {
  db.run("DELETE FROM products WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "Producto no encontrado" });
    res.json({ message: "Producto eliminado" });
  });
});

// ==========================
// INICIAR SERVIDOR
// ==========================
app.listen(port, () => {
  console.log(`API REST escuchando en http://localhost:${port}`);
});
