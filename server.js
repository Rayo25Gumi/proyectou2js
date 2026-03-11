require("dotenv").config();
const { MongoClient, ObjectId } = require("mongodb");

const express = require("express");
const fs = require("fs");

const app = express();

const client = new MongoClient(process.env.MONGO_URI);

app.use(express.json());
app.use(express.static("public"));

const DATA_FILE = "./alertes.json";

const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));

// Listar las alertas usando GET

// app.get('/api/alertes', (req, res) => {
//     res.json(readData());
// });

// app.listen(3000, () => {
//     console.log("Servidor en http://localhost:3000");
// });

// const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// // Crear alertas usando POST

// app.post('/api/alertes', (req, res) => {

//     const dades = readData();

//     const novaAlerta = {
//         id: Date.now().toString(),
//         ...req.body
//     };

//     dades.push(novaAlerta);

//     writeData(dades);

//     res.status(201).json(novaAlerta);

// });

// // Editar alertas usando PUT

// app.put('/api/alertes/:id', (req, res) => {
//     let dades = readData();
//     const index = dades.findIndex(a => a.id === req.params.id);
//     if (index !== -1) {
//         dades[index] = { ...dades[index], ...req.body };
//         writeData(dades);
//         res.json(dades[index]);
//     } else {
//         res.status(404).send("No trobat");
//     }
// });

// // Eliminar alertas usando DELETE

// app.delete('/api/alertes/:id', (req, res) => {
//     let dades = readData();
//     dades = dades.filter(a => a.id !== req.params.id);
//     writeData(dades);
//     res.json({ missatge: "Eliminat" });
// });
async function connectarDB() {
  try {
    await client.connect();
    const db = client.db("meteoDB");
    const alertesCol = db.collection("alertes");
    console.log("✅ Connectat a MongoDB Atlas");

    // Rutas
    app.get("/api/alertes", async (req, res) => {
      const resultat = await alertesCol.find().toArray();
      res.json(resultat);
    });

    app.post("/api/alertes", async (req, res) => {
      const resultat = await alertesCol.insertOne(req.body);
      res.status(201).json(resultat);
    });

    app.put("/api/alertes/:id", async (req, res) => {
      const id = req.params.id;
      await alertesCol.updateOne({ _id: new ObjectId(id) }, { $set: req.body });
      res.json({ missatge: "Actualitzat" });
    });

    app.delete("/api/alertes/:id", async (req, res) => {
      const id = req.params.id;
      await alertesCol.deleteOne({ _id: new ObjectId(id) });
      res.json({ missatge: "Eliminat" });
    });

    // **Arrancar el servidor aquí**
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`Servidor Express escuchando en http://localhost:${port}`);
    });

  } catch (err) {
    console.error("❌ Error connectant a Mongo:", err);
    process.exit(1); // Termina el proceso si no conecta
  }
}

connectarDB();
