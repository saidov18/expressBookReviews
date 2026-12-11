const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user (Task 6)
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Get the book list available in the shop (Task 1)
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN (Task 2)
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  return res.status(200).send(books[isbn]);
});

// Get book details based on author (Task 3)
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  let booksbyauthor = [];
  let isbns = Object.keys(books);
  isbns.forEach((isbn) => {
    if (books[isbn]["author"] === author) {
      booksbyauthor.push({
        "isbn": isbn,
        "title": books[isbn]["title"],
        "reviews": books[isbn]["reviews"]
      });
    }
  });
  return res.status(200).send(JSON.stringify({ booksbyauthor }, null, 4));
});

// Get all books based on title (Task 4)
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  let booksbytitle = [];
  let isbns = Object.keys(books);
  isbns.forEach((isbn) => {
    if (books[isbn]["title"] === title) {
      booksbytitle.push({
        "isbn": isbn,
        "author": books[isbn]["author"],
        "reviews": books[isbn]["reviews"]
      });
    }
  });
  return res.status(200).send(JSON.stringify({ booksbytitle }, null, 4));
});

// Get book review (Task 5)
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  return res.status(200).send(books[isbn]["reviews"]);
});

// =========================================================================
// Tasks 10 - 13: Async/Await & Promise callbacks using Axios
// =========================================================================

// Task 10: Get all books using async/await with Axios
public_users.get('/async-books', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/');
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books", error: error.message });
  }
});

// Task 11: Get book details based on ISBN using Promises with Axios
public_users.get('/async-isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get(`http://localhost:5000/isbn/${isbn}`)
    .then((response) => {
      return res.status(200).json(response.data);
    })
    .catch((error) => {
      return res.status(404).json({ message: "Book not found", error: error.message });
    });
});

// Task 12: Get book details based on Author using async/await with Axios
public_users.get('/async-author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const response = await axios.get(`http://localhost:5000/author/${encodeURIComponent(author)}`);
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(404).json({ message: "Author not found", error: error.message });
  }
});

// Task 13: Get book details based on Title using Promises with Axios
public_users.get('/async-title/:title', function (req, res) {
  const title = req.params.title;
  axios.get(`http://localhost:5000/title/${encodeURIComponent(title)}`)
    .then((response) => {
      return res.status(200).json(response.data);
    })
    .catch((error) => {
      return res.status(404).json({ message: "Title not found", error: error.message });
    });
});

module.exports.general = public_users;
