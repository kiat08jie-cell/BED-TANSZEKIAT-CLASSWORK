const express = require("express");
const app = express();
const port = 3000;

const categoryController = require("./controllers/categoryController");
const authorController = require("./controllers/authorController");
const publisherController = require("./controllers/publisherController");
const bookCopyController = require("./controllers/bookCopyController");
const bookController = require("./controllers/bookController");

app.use(express.json());

// General & Categories
app.get("/", (req, res) => {
  res.send("Hello from bookcat-api!");
});
app.get("/categories", categoryController.getAllCategories);

// Authors
app.get("/authors", authorController.getAllAuthors);
app.get("/authors/:id", authorController.getAuthorById);
app.post("/authors", authorController.createAuthor);
app.put("/authors/:id", authorController.updateAuthor);
app.delete("/authors/:id", authorController.deleteAuthor);

// Publishers
app.get("/publishers", publisherController.getAllPublishers);
app.get("/publishers/:id", publisherController.getPublisherById);
app.post("/publishers", publisherController.createPublisher);
app.put("/publishers/:id", publisherController.updatePublisher);
app.delete("/publishers/:id", publisherController.deletePublisher);

// Book Copies
app.get("/books/:isbn/copies/:copyNo", bookCopyController.getCopy);
app.put("/books/:isbn/copies/:copyNo", bookCopyController.updateRate);
app.delete("/books/:isbn/copies/:copyNo", bookCopyController.deleteCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);

// Books
app.get("/books", bookController.getAllBooks);
app.get("/books/:isbn", bookController.getBookByIsbn);
app.post("/books", bookController.createBook);
app.post("/books/:isbn/copies", bookCopyController.createCopy);

app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});
