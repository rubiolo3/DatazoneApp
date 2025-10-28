const db = require("../config/db");
const getAddressDetails = require("../addressDetails/addressDetails");

async function queryDatabase(query, parameters) {
	return await db.promise().query(query, parameters);
}

function rankFavorites(favoritesWithDetails, priorities) {
	const maxWeight = priorities.length + 1;

	//Initialize priorities map
	const prioritiesWeightMap = new Map([
		["Espacios Verdes", 0],
		["Educación", 0],
		["Supermercados", 0],
		["Transporte", 0],
		["Seguridad", 0],
	]);

	priorities.forEach((priority) => {
		prioritiesWeightMap.set(priority.name, maxWeight - priority.priority_order);
	});

	const favoritesWithScore = favoritesWithDetails
		.map((favorite) => {
			const parksCount = favorite.details.pointsOfInterest.parks
				? favorite.details.pointsOfInterest.parks.length
				: 0;
			const schoolsCount = favorite.details.pointsOfInterest.schools
				? favorite.details.pointsOfInterest.schools.length
				: 0;
			const supermarketsCount = favorite.details.pointsOfInterest.supermarkets
				? favorite.details.pointsOfInterest.supermarkets.length
				: 0;
			const transportStopsCount = favorite.details.pointsOfInterest
				.transportStops
				? favorite.details.pointsOfInterest.transportStops.length
				: 0;

			//Set security score
			const securityCount =
				["Muy Bajo", "Bajo", "Regular", "Alto", "Muy Alto"].findIndex(
					(item) => item === favorite.details.securityScore
				) + 1;

			const score =
				parksCount * prioritiesWeightMap.get("Espacios Verdes") +
				schoolsCount * prioritiesWeightMap.get("Educación") +
				supermarketsCount * prioritiesWeightMap.get("Supermercados") +
				transportStopsCount * prioritiesWeightMap.get("Transporte") +
				securityCount * prioritiesWeightMap.get("Seguridad");

			return {
				address: favorite.address,
				score,
			};
		})
		.sort((a, b) => {
			if (a.score > b.score) {
				return -1;
			} else if (a.score < b.score) {
				return 1;
			}
			//Son iguales
			return 0;
		});

	//Map to rank
	return favoritesWithScore.map((favorite, i) => ({
		address: favorite.address,
		rank: i + 1,
	}));
}

const rankingController = {
	getRankedFavorites: async (req, res) => {
		const userId = req.user.id;
		//Obtengo los favoritos
		return await queryDatabase("SELECT * FROM favorites WHERE user_id = ?", [
			userId,
		])
			.catch((err) => {
				throw new Error(
					`Error al obtener los favoritos: ${JSON.stringify(err)}`
				);
			})
			//Obtengo las prioridades
			.then(async ([favorites]) => {
				const [priorities] = await queryDatabase(
					"SELECT * FROM priorities WHERE user_id = ? ORDER BY priority_order",
					[userId]
				);
				return { favorites, priorities };
			})
			.catch((err) => {
				throw new Error(
					`Error al obtener las prioridades: ${JSON.stringify(err)}`
				);
			})
			.then(async (result) => {
				const favoritesDetails = await Promise.all(
					result.favorites.map(async (favorite) => {
						const address = favorite.address;
						const details = await getAddressDetails(address);
						return { address, details };
					})
				);
				
				res
					.status(200)
					.json(rankFavorites(favoritesDetails, result.priorities));
			})
			.catch((err) => {
				console.log("error retrieving data:" + JSON.stringify(err.message));
				res.status(400).json({ err: err.message });
			});
	},
};

module.exports = rankingController;
