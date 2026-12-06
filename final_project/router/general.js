const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({message: "Username and password are required"});
    }
  
    if (!isValid(username)) {
      return res.status(409).json({message: "User already exists!"});
    }
  
    users.push({ username, password });
    return res.status(201).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
    try {
      const bookList = await new Promise((resolve) => resolve(books));
      return res.send(JSON.stringify(bookList, null, 4));
    } catch (error) {
      return res.status(500).json({message: "Error retrieving book list"});
    }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;
    try {
      const book = await new Promise((resolve, reject) => {
        if (Object.prototype.hasOwnProperty.call(books, isbn)) {
          resolve(books[isbn]);
        } else {
          reject("Book not found");
        }
      });
      return res.send(JSON.stringify(book, null, 4));
    } catch (error) {
      return res.status(404).json({message: error});
    }
 });
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
    const author = req.params.author.toLowerCase();
    try {
      const matchingBooks = await new Promise((resolve, reject) => {
        const results = Object.keys(books)
          .filter((isbn) => books[isbn].author.toLowerCase() === author)
          .map((isbn) => ({ isbn, ...books[isbn] }));
  
        if (results.length > 0) {
          resolve(results);
        } else {
          reject("No books found for this author");
        }
      });
      return res.send(JSON.stringify(matchingBooks, null, 4));
    } catch (error) {
      return res.status(404).json({message: error});
    }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
    const title = req.params.title.toLowerCase();
    try {
      const matchingBooks = await new Promise((resolve, reject) => {
        const results = Object.keys(books)
          .filter((isbn) => books[isbn].title.toLowerCase() === title)
          .map((isbn) => ({ isbn, ...books[isbn] }));
  
        if (results.length > 0) {
          resolve(results);
        } else {
          reject("No books found with this title");
        }
      });
      return res.send(JSON.stringify(matchingBooks, null, 4));
    } catch (error) {
      return res.status(404).json({message: error});
    }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    const isbn = req.params.isbn;
    if (Object.prototype.hasOwnProperty.call(books, isbn)) {
      return res.send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({message: "Book not found"});
});

module.exports.general = public_users;
