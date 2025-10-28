const express = require("express");
const bodyParser = require("body-parser");
const favoriteRoutes = require("./src/routes/favoriteRoutes");
const rankingRoutes = require("./src/routes/rankingRoutes");
const addressRoutes = require("./src/routes/addressRoutes");
const priorityRoutes = require("./src/routes/priorityRoutes");
const basicAuth = require("express-basic-auth");
const db = require("./src/config/db");
var cors = require("cors");
const app = express();
const port = 3000;

var corsOptions = {
	origin: "*",
};

app.use(bodyParser.json());

app.use(cors(corsOptions));

app.use(
	basicAuth({
		authorizer: (email, password, cb) => {
			db.query(
				"SELECT * FROM users WHERE email = ? AND password = ?",
				[email, password],
				(err, results) => {
					if (results.length === 0) {
						db.query("INSERT INTO users (email, password) VALUES (?, ?)", [
							email,
							password,
						]);
						return cb(null, true);
					}
					cb(null, true);
				}
			);
		},
		authorizeAsync: true,
		challenge: true,
		unauthorizedResponse: "Credenciales incorrectas",
	})
);

//tuve que usar este middleware pq solo con el coso de arriba me daba error de typescript(?
app.use((req, res, next) => {
	const email = req.auth.user; //Mail del usuario autenticado
	if (email) {
		db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
			if (err || results.length === 0) {
				return res.status(401).json({ error: "Usuario no encontrado" });
			}
			req.user = results[0];
			next();
		});
	} else {
		next();
	}
});

app.use(favoriteRoutes, addressRoutes, priorityRoutes, rankingRoutes);

app.listen(port, () => {
	console.log(`Example app listening on port ${port}`);
});
