import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "permalist",
  password: "",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let items = [];

app.get("/", async (req, res) => {
  try {
    const results = await db.query("SELECT * FROM items");
    res.render("index.ejs", {
      listTitle: "Today",
      listItems: results.rows
    })
  
  } catch (error) {
    console.log(error);
  }
});

app.post("/add", async (req, res) => {
  console.log(req.body);
  await db.query("INSERT INTO items(title) VALUES ($1)",[req.body.newItem]);
  res.redirect("/");
});

app.post("/edit", async (req, res) => {
  console.log(req.body.updatedItemTitle);
  const result = await db.query("UPDATE items SET title = $1 WHERE id = $2 RETURNING *", 
    [req.body.updatedItemTitle, req.body.updatedItemId]);
  console.log(result);
  res.redirect("/");
});

app.post("/delete", async (req, res) => {
  await db.query("DELETE FROM items WHERE id = $1", [req.body.deleteItemId]);
  res.redirect("/")
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
