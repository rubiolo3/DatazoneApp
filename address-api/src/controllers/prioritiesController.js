const db = require("../config/db");

const defaultPriorities = [
	"Seguridad",
	"Supermercados",
	"Transporte",
	"Educacion",
	"Espacios Verdes",
];
const subtypes = {
	Educacion: ["preschool", "primary_school", "secondary_school", "university"],
	Transporte: ["bus_stop", "subway_station", "train_station", "airport"],
};

const prioritiesController = {
	getAllPriorities: (req, res) => {
		const userId = req.user.id;
		console.log(userId);
		db.query(
			"SELECT * FROM priorities WHERE user_id = ? ORDER BY priority_order",
			[userId],
			(err, results) => {
				if (err)
					return res
						.status(500)
						.json({ error: "Error al obtener prioridades" });

				const formattedResults = results.map((priority) => {
					if (priority.subtype) {
						priority.subtype = priority.subtype.split(",");
					}
					return priority;
				});
				res.json(formattedResults);
			}
		);
	},

	addPriority: (req, res) => {
		const { name, address, subtype } = req.body;
		const userId = req.user.id;

		if (!address && !defaultPriorities.includes(name)) {
			return res
				.status(400)
				.json({ error: "El nombre de la prioridad es inválido" });
		}

		//para validar los subtipos si la prioridad es "educacion" o "transporte"
		if (
			(subtype && !subtypes[name]) ||
			(subtypes[name] && !subtype.every((st) => subtypes[name].includes(st)))
		) {
			return res
				.status(400)
				.json({ error: `subtipos no validos para la prioridad ${name}` });
		}

		// verifica si existe en la lista
		db.query(
			"SELECT * FROM priorities WHERE user_id = ? AND name = ?",
			[userId, name],
			(err, results) => {
				if (err)
					return res.status(500).json({
						error: "Error al verificar prioridad",
						details: err.message,
					});
				if (results.length > 0) {
					return res.status(400).json({ error: "La prioridad ya existe" });
				}

				// obtiene el próximo orden de prioridad. COALESCE evita sumar null reemplazando por 0
				db.query(
					"SELECT COALESCE(MAX(priority_order), 0) + 1 AS nextOrder FROM priorities WHERE user_id = ?",
					[userId],
					(err, orderResults) => {
						if (err) return res.status(500).json({ error: "Error" });

						const priorityOrder = orderResults[0].nextOrder;
						//Add school as default since many of other types are not marked by google
						if (name === "Educacion") {
							subtype.push("school");
						}
						const subtypeString = subtype ? subtype.join(",") : null;

						// inserta la nueva prioridad
						db.query(
							"INSERT INTO priorities (user_id, name, address, priority_order, subtype) VALUES (?, ?, ?, ?, ?)",
							[
								userId,
								name,
								address || null,
								priorityOrder,
								subtypeString || null,
							],
							(err, insertResults) => {
								if (err)
									return res
										.status(500)
										.json({ error: "Error al agregar prioridad" });
								res.status(201).json({
									id: insertResults.insertId,
									name,
									address: address || null,
									priority_order: priorityOrder,
									subtype: subtypeString || null,
								});
							}
						);
					}
				);
			}
		);
	},

	updatePriority: (req, res) => {
		const { id } = req.params;
		const { newOrder } = req.body;
		const userId = req.user.id;

		// obtiene la prioridad actual
		db.query(
			"SELECT priority_order FROM priorities WHERE id = ? AND user_id = ?",
			[id, userId],
			(err, results) => {
				if (err)
					return res.status(500).json({ error: "Error al obtener prioridad" });
				if (results.length === 0)
					return res.status(404).json({ error: "Prioridad no encontrada" });

				const currentOrder = results[0].priority_order;

				// si la prioridad actual y nueva son diferentes actualizamos el resto
				if (currentOrder !== newOrder) {
					//  ajusta el resto en base a la nueva posicion
					const query =
						currentOrder < newOrder
							? "UPDATE priorities SET priority_order = priority_order - 1 WHERE user_id = ? AND priority_order > ? AND priority_order <= ?"
							: "UPDATE priorities SET priority_order = priority_order + 1 WHERE user_id = ? AND priority_order >= ? AND priority_order < ?";

					db.query(
						query,
						[
							userId,
							Math.min(currentOrder, newOrder),
							Math.max(currentOrder, newOrder),
						],
						(err) => {
							if (err)
								return res
									.status(500)
									.json({ error: "Error al acomodar prioridades" });

							// actualiza el orden de la prioridad
							db.query(
								"UPDATE priorities SET priority_order = ? WHERE id = ?",
								[newOrder, id],
								(err) => {
									if (err)
										return res
											.status(500)
											.json({ error: "Error al actualizar prioridad" });
									res.status(200).json({ message: "Prioridad actualizada" });
								}
							);
						}
					);
				} else {
					res
						.status(200)
						.json({ message: "La prioridad ya está en ese orden" });
				}
			}
		);
	},

	deletePriority: (req, res) => {
		const { id } = req.params;
		const userId = req.user.id;

		// obtiene el orden de la prioridad
		db.query(
			"SELECT priority_order FROM priorities WHERE id = ? AND user_id = ?",
			[id, userId],
			(err, results) => {
				if (err)
					return res.status(500).json({ error: "Error al obtener prioridad" });
				if (results.length === 0)
					return res.status(404).json({ error: "Prioridad no encontrada" });

				const deleteOrder = results[0].priority_order;

				// elimina la prioridad
				db.query("DELETE FROM priorities WHERE id = ?", [id], (err) => {
					if (err)
						return res
							.status(500)
							.json({ error: "Error al eliminar prioridad" });

					// reorganiza las prioridades
					db.query(
						"UPDATE priorities SET priority_order = priority_order - 1 WHERE user_id = ? AND priority_order > ?",
						[userId, deleteOrder],
						(err) => {
							if (err)
								return res
									.status(500)
									.json({ error: "Error al reorganizar prioridades" });
							res
								.status(200)
								.json({ message: "Prioridad eliminada y reorganizada" });
						}
					);
				});
			}
		);
	},
};

module.exports = prioritiesController;
