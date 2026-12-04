const Joi = require("joi");
const bookCopyModel = require("../models/bookCopyModel");
const bookModel = require("../models/bookModel");

const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),
  rentalRate: Joi.number().min(2.5).required(),
});

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
});

const rateSchema = Joi.object({
  rentalRate: Joi.number().min(2.5).required(),
});

function validateParams(req) {
  return copySchema.validate({
    isbn: req.params.isbn,
    copyNo: parseInt(req.params.copyNo),
  });
}

async function getCopy(req, res) {
  const { error, value } = validateParams(req);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (!copy) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updateRate(req, res) {
  const { error: paramError, value } = validateParams(req);
  if (paramError) {
    return res.status(400).json({ error: paramError.details[0].message });
  }

  const { error: bodyError, value: bodyValue } = rateSchema.validate(
    req.body || {},
  );
  if (bodyError) {
    return res.status(400).json({ error: bodyError.details[0].message });
  }

  try {
    const updated = await bookCopyModel.updateRate(
      value.isbn,
      value.copyNo,
      bodyValue.rentalRate,
    );
    if (!updated) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({
      ISBN: value.isbn,
      CopyNo: value.copyNo,
      RentalRate: bodyValue.rentalRate,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function deleteCopy(req, res) {
  const { error, value } = validateParams(req);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const deleted = await bookCopyModel.deleteCopy(value.isbn, value.copyNo);
    if (!deleted) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function rentCopy(req, res) {
  const { error, value } = validateParams(req);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const available = await bookCopyModel.checkAvailable(
      value.isbn,
      value.copyNo,
    );
    if (available === null) {
      return res.status(404).json({ error: "Not found" });
    }
    if (available === false) {
      return res.status(409).json({ error: "Copy is already rented" });
    }

    await bookCopyModel.markRented(value.isbn, value.copyNo);
    res
      .status(200)
      .json({ ISBN: value.isbn, CopyNo: value.copyNo, Status: "Rented" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function returnCopy(req, res) {
  const { error, value } = validateParams(req);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const available = await bookCopyModel.checkAvailable(
      value.isbn,
      value.copyNo,
    );
    if (available === null) {
      return res.status(404).json({ error: "Not found" });
    }
    if (available === true) {
      return res.status(409).json({ error: "Copy is already available" });
    }

    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res
      .status(200)
      .json({ ISBN: value.isbn, CopyNo: value.copyNo, Status: "Available" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function createCopy(req, res) {
  const body = req.body || {};
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,
    copyNo: body.copyNo,
    rentalRate: body.rentalRate,
  });
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: "Not found" });

    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (existing !== null) {
      return res.status(409).json({ error: "Copy already exists" });
    }

    const newCopy = await bookCopyModel.addCopy(
      value.isbn,
      value.copyNo,
      value.rentalRate,
    );
    res.status(201).json(newCopy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

module.exports = {
  getCopy,
  updateRate,
  deleteCopy,
  rentCopy,
  returnCopy,
  createCopy,
};
