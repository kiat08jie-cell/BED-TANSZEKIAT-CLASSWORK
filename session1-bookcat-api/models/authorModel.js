const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT AuthorID, Name FROM Author");
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

async function getAuthorById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", sql.Int, id);
    const result = await request.query(
      "SELECT AuthorID, Name FROM Author WHERE AuthorID = @id",
    );
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

async function createAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", sql.Int, id);
    request.input("name", sql.VarChar(100), name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

async function updateAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", sql.Int, id);
    request.input("name", sql.VarChar(100), name);
    const result = await request.query(
      "UPDATE Author SET Name = @name WHERE AuthorID = @id",
    );
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", sql.Int, id);
    const result = await request.query(
      "DELETE FROM Author WHERE AuthorID = @id",
    );
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};
