const publisherModel = require("../models/publisherModel");

async function getAllPublishers(req, res) {
  try {
    const publishers = await publisherModel.getAllPublishers();
    res.status(200).json(publishers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function getPublisherById(req, res) {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const publisher = await publisherModel.getPublisherById(publisherId);
    if (!publisher) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(publisher);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function createPublisher(req, res) {
  const { id, name } = req.body || {};
  if (id === undefined || !name) {
    return res.status(400).json({ error: "ID and name are required" });
  }

  try {
    const newPublisher = await publisherModel.createPublisher(id, name);
    res.status(201).json(newPublisher);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updatePublisher(req, res) {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body || {};
  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const updated = await publisherModel.updatePublisher(publisherId, name);
    if (!updated) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ PublisherID: publisherId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function deletePublisher(req, res) {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const deleted = await publisherModel.deletePublisher(publisherId);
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
  getAllPublishers,
  getPublisherById,
  createPublisher,
  updatePublisher,
  deletePublisher,
};
