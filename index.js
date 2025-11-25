const express = require("express");
require("dotenv").config();
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = process.env.MONGO_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    if (!client.topology || !client.topology.isConnected()) {
      await client.connect();
    }
    return client.db("book-hub");
  } catch (error) {
    console.log(error);
  }
}

app.get("/", async (req, res) => {
  res.send("BookHub Server is Running on Vercel!");
});

app.get("/books", async (req, res) => {
  try {
    const db = await run();
    const booksCollection = db.collection("books");

    const email = req.query.email;
    let query = {};
    if (email) {
      query = { authorEmail: email };
    }

    const result = await booksCollection.find(query).sort({ createdAt: -1 }).toArray();
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

app.get("/books/:id", async (req, res) => {
  try {
    const db = await run();
    const booksCollection = db.collection("books");
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    const result = await booksCollection.findOne(query);
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

app.post("/books", async (req, res) => {
  try {
    const db = await run();
    const booksCollection = db.collection("books");
    const data = req.body;
    data.createdAt = new Date();
    const result = await booksCollection.insertOne(data);
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

app.delete("/books/:id", async (req, res) => {
  try {
    const db = await run();
    const booksCollection = db.collection("books");
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    const result = await booksCollection.deleteOne(query);
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

app.patch("/books/:id", async (req, res) => {
  try {
    const db = await run();
    const booksCollection = db.collection("books");
    const id = req.params.id;
    const updatedData = req.body;
    const filter = { _id: new ObjectId(id) };
    const updateDoc = { $set: updatedData };
    const result = await booksCollection.updateOne(filter, updateDoc);
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

module.exports = app;
