const express = require("express");
const app = express();
const sql = require("mssql");
require("dotenv").config();

const Joi = require("joi");

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
});

app.use(express.json());

const bookCopyController = require("./controllers/bookCopyController");
app.get("/bookcopies/:isbn/:copyNo", bookCopyController.getCopy);
app.put("/books/:isbn/copies/:copyNo", bookCopyController.updateRate);
app.delete("/books/:isbn/copies/:copyNo", bookCopyController.deleteCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);

const port = 3000;

// Lets routes read JSON sent in the request body as req.body.
// This line must come before the routes.
app.use(express.json());
const dbConfig = {
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    trustServerCertificate: true, // local development
  },
};

// Session 1 OAL: the first two routes.
app.get("/", (req, res) => {
  res.send("Hello from bookcat-api!");
});

const categories = [
  { id: 1, name: "Fiction" },
  { id: 2, name: "Science" },
  { id: 3, name: "History" },
];

app.get("/categories", (req, res) => {
  res.json(categories);
});

// ---------------------------------------------------------------------
// Session 2
// ---------------------------------------------------------------------

// GET /authors: all authors.
app.get("/authors", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT AuthorID, Name FROM Author");
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// GET /authors/:id: one author.
app.get("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    const result = await request.query(
      "SELECT AuthorID, Name FROM Author WHERE AuthorID = @id",
    );
    if (!result.recordset[0]) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// POST /authors: add an author.
app.post("/authors", async (req, res) => {
  const { id, name } = req.body || {};

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// PUT /authors/:id: change an author's name.
app.put("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body || {};

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Author SET Name = @name WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ AuthorID: authorId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// DELETE /authors/:id: remove an author.
app.delete("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    const result = await request.query(
      "DELETE FROM Author WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// GET /publishers: all publishers.
app.get("/publishers", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT PublisherID, Name FROM Publisher");
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// GET /publishers/:id: one publisher.
app.get("/publishers/:id", async (req, res) => {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", publisherId);
    const result = await request.query(
      "SELECT PublisherID, Name FROM Publisher WHERE PublisherID = @id",
    );
    if (!result.recordset[0]) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// POST /publishers: add a publisher.
app.post("/publishers", async (req, res) => {
  const { id, name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Publisher (PublisherID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// PUT /publishers/:id: change a publisher's name.
app.put("/publishers/:id", async (req, res) => {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", publisherId);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Publisher SET Name = @name WHERE PublisherID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ PublisherID: publisherId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

// DELETE /publishers/:id: remove a publisher.
app.delete("/publishers/:id", async (req, res) => {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", publisherId);
    const result = await request.query(
      "DELETE FROM Publisher WHERE PublisherID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

app.get("/books", async (req, res) => {
  const { title } = req.query;
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    let query =
      "SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book";
    if (title) {
      query += " WHERE Title LIKE '%' + @title + '%'";
      request.input("title", sql.VarChar(200), title);
    }
    const result = await request.query(query);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  } finally {
    if (connection) await connection.close();
  }
});

// GET one book by ISBN
app.get("/books/:isbn", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    const result = await request.query(
      "SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn",
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// POST a new book and its author, in one transaction
app.post("/books", async (req, res) => {
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } =
    req.body || {};
  let connection;
  let transaction;
  try {
    connection = await sql.connect(dbConfig);
    transaction = new sql.Transaction(connection);
    await transaction.begin();

    const bookRequest = transaction.request();
    bookRequest.input("isbn", sql.Char(10), isbn);
    bookRequest.input("title", sql.VarChar(200), title);
    bookRequest.input("yearPublish", sql.Char(4), yearPublish);
    bookRequest.input("publisherId", sql.SmallInt, publisherId);
    bookRequest.input("bookCat", sql.Char(2), bookCat);
    const bookResult = await bookRequest.query(
      "INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) " +
        "OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)",
    );

    const authorRequest = transaction.request();
    authorRequest.input("isbn", sql.Char(10), isbn);
    authorRequest.input("authorId", sql.SmallInt, authorId);
    await authorRequest.query(
      "INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)",
    );

    await transaction.commit();
    res.status(201).json(bookResult.recordset[0]);
  } catch (err) {
    console.error(err);
    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error(rollbackErr);
      }
    }
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// GET one copy of a book
app.get("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.TinyInt, req.params.copyNo);
    const result = await request.query(
      "SELECT ISBN, CopyNo, RentalRate, Status FROM BookCopy " +
        "WHERE ISBN = @isbn AND CopyNo = @copyNo",
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// PUT: change one copy's rental rate
app.put("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.TinyInt, req.params.copyNo);
    request.input("rentalRate", sql.SmallMoney, req.body.rentalRate);
    const result = await request.query(
      "UPDATE BookCopy SET RentalRate = @rentalRate OUTPUT INSERTED.* " +
        "WHERE ISBN = @isbn AND CopyNo = @copyNo",
    );
    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// DELETE one copy of a book
app.delete("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.TinyInt, req.params.copyNo);
    const result = await request.query(
      "DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

async function checkAvailable(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "SELECT Status FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
    if (result.recordset.length === 0) return null;
    return result.recordset[0].Status === "D";
  } finally {
    if (connection) await connection.close();
  }
}

async function markRented(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "UPDATE BookCopy SET Status = 'M' WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
  } finally {
    if (connection) await connection.close();
  }
}

async function markReturned(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "UPDATE BookCopy SET Status = 'D' WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
  } finally {
    if (connection) await connection.close();
  }
}

app.put("/books/:isbn/copies/:copyNo/rent", async (req, res) => {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const isbn = value.isbn;
  const copyNo = value.copyNo;
  try {
    const available = await checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === false)
      return res.status(409).json({ error: "Copy is already rented" });
    await markRented(isbn, copyNo);
    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: "M" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.put("/books/:isbn/copies/:copyNo/return", async (req, res) => {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === true)
      return res.status(409).json({ error: "Copy is not rented" });
    await markReturned(value.isbn, value.copyNo);
    res
      .status(200)
      .json({ ISBN: value.isbn, copyNo: value.copyNo, Status: "D" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});
