const categories = [
  { id: 1, name: "Fiction" },
  { id: 2, name: "Science" },
  { id: 3, name: "History" },
];

function getAllCategories(req, res) {
  res.json(categories);
}

module.exports = { getAllCategories };
