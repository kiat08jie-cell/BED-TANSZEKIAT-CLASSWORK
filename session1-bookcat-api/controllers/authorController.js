const authorModel = require("../models/authorModel");

async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function getAuthorById(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const author = await authorModel.getAuthorById(authorId);
    if (!author) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(author);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function createAuthor(req, res) {
  const { id, name } = req.body || {};
  if (id === undefined || !name) {
    return res.status(400).json({ error: "ID and name are required" });
  }

  try {
    const newAuthor = await authorModel.createAuthor(id, name);
    res.status(201).json(newAuthor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updateAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body || {};
  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const updated = await authorModel.updateAuthor(authorId, name);
    if (!updated) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ AuthorID: authorId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function deleteAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const deleted = await authorModel.deleteAuthor(authorId);
    if (!deleted) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};
