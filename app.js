const express = require("express");
const session = require("express-session");
const fs = require("fs");

const app = express();
app.use(express.json());

app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  }),
);

let students = [
  { id: 1, name: "An", email: "an@gmail.com" },
  { id: 2, name: "Binh", email: "binh@gmail.com" },
];

app.get("/students", (req, res) => {
  let { page = 1, limit = 10 } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  let start = (page - 1) * limit;
  let end = start + limit;

  res.json(students.slice(start, end));
});

app.get("/students/:id", (req, res) => {
  let id = parseInt(req.params.id);
  let student = students.find((s) => s.id === id);

  if (!student) return res.status(404).json({ message: "Not found" });

  res.json(student);
});

app.post("/students", (req, res) => {
  let { name, email } = req.body;

  if (!name || name.length < 2)
    return res.status(400).json({ message: "Name invalid" });

  let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email))
    return res.status(400).json({ message: "Email invalid" });

  let exist = students.find((s) => s.email === email);
  if (exist) return res.status(400).json({ message: "Email existed" });

  let newStudent = {
    id: students.length + 1,
    name,
    email,
  };

  students.push(newStudent);

  res.status(201).json(newStudent);
});

app.put("/students/:id", (req, res) => {
  let id = parseInt(req.params.id);
  let student = students.find((s) => s.id === id);

  if (!student) return res.status(404).json({ message: "Not found" });

  let { name, email } = req.body;

  if (name && name.length < 2)
    return res.status(400).json({ message: "Name invalid" });

  if (email) {
    let exist = students.find((s) => s.email === email && s.id !== id);
    if (exist) return res.status(400).json({ message: "Email existed" });
  }

  if (name) student.name = name;
  if (email) student.email = email;

  res.json(student);
});

app.delete("/students/:id", (req, res) => {
  let id = parseInt(req.params.id);

  let index = students.findIndex((s) => s.id === id);
  if (index === -1) return res.status(404).json({ message: "Not found" });

  students.splice(index, 1);

  res.json({ message: "Deleted" });
});

app.get("/students/search", (req, res) => {
  let { name } = req.query;

  let result = students.filter((s) =>
    s.name.toLowerCase().includes(name.toLowerCase()),
  );

  res.json(result);
});

app.get("/sync", (req, res) => {
  console.log("Start sync");

  let data = fs.readFileSync("data.txt", "utf8");

  console.log("End sync");

  res.json({ data });
});

app.get("/async", (req, res) => {
  console.log("Start async");

  fs.readFile("data.txt", "utf8", (err, data) => {
    console.log("End async");
    res.json({ data });
  });

  console.log("After readFile");
});

app.post("/login", (req, res) => {
  let { username, password } = req.body;

  if (username === "admin" && password === "123456") {
    req.session.user = username;
    return res.json({ message: "Login success" });
  }

  res.status(400).json({ message: "Login failed" });
});

app.get("/profile", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });

  res.json({ user: req.session.user });
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logged out" });
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
