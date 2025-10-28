const db = require("../config/db");

const FavoriteController = {
	getAllFavorites: (req, res) => {
		const userId = req.user.id;
		db.query(
			"SELECT * FROM favorites WHERE user_id = ?",
			[userId],
			(err, results) => {
				if (err)
					return res.status(500).json({ error: "Error al obtener favoritos" });
				res.json(results);
			}
		);
	},

	getFavoriteById: (req, res) => {
		const { id } = req.params;
		const userId = req.user.id;
		db.query(
			"SELECT * FROM favorites WHERE id = ? AND user_id = ?",
			[id, userId],
			(err, results) => {
				if (err)
					return res.status(500).json({ error: "Error al obtener favorito" });
				res.json(results[0]);
			}
		);
	},

	addFavorite: (req, res) => {
		const newFavorite = req.body;
		const userId = req.user.id;

		db.query(
			"INSERT INTO favorites (address, user_id) VALUES (?, ?)",
			[newFavorite.address, userId],
			(err, results) => {
				if (err)
					return res.status(500).json({ error: "Error al crear favorito" });
				res.status(201).json({ id: results.insertId, ...newFavorite });
			}
		);
	},

	updateFavorite: (req, res) => {
		const { id } = req.params;
		const updatedFavorite = req.body;
		const userId = req.user.id;

		db.query(
			"UPDATE favorites SET address = ? WHERE id = ? AND user_id = ?",
			[updatedFavorite.address, id, userId],
			(err) => {
				if (err)
					return res
						.status(500)
						.json({ error: "Error al actualizar favorito" });
				res.json({ message: "Favorito actualizado" });
			}
		);
	},

	deleteFavorite: (req, res) => {
		const { id } = req.params;
		const userId = req.user.id;
		db.query(
			"DELETE FROM favorites WHERE id = ? AND user_id = ?",
			[id, userId],
			(err) => {
				if (err)
					return res.status(500).json({ error: "Error al eliminar favorito" });
				res.json({ message: "Favorito eliminado" });
			}
		);
	},
};

module.exports = FavoriteController;
