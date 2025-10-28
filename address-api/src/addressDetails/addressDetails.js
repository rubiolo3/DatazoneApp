const db = require("../config/db");
const { getLocation } = require("../google/geocode-api");
const searchPlaces = require("../google/places-api");
const getDistance = require("../google/distance-matrix-api");

const POI_SUPERMARKET_TYPES = ["supermarket"];
const POI_TRANSPORT_TYPES = [
	"bus_stop",
	"bus_station",
	"subway_station",
	"train_station",
];
const POI_EDUCATION_TYPES = ["school"];
const POI_PARK_TYPES = ["park"];

async function queryDatabase(query, parameters) {
	return await db.promise().query(query, parameters);
}

function createSecurityIntervals(min, max) {
	const intervalCount = 5;
	const names = ["Muy Bajo", "Bajo", "Regular", "Alto", "Muy Alto"];
	const intervalSize = (max - min) / intervalCount;
	const intervals = [];

	for (let i = 0; i < intervalCount; i++) {
		const start = min + i * intervalSize;
		const end = start + intervalSize;
		intervals.push({
			name: names[intervalCount - 1 - i],
			range: [start, end],
		});
	}

	return intervals;
}

function findInterval(num, intervals) {
	for (let i = 0; i < intervals.length; i++) {
		const [start, end] = intervals[i].range;
		if (num >= start && num < end + 1) {
			return intervals[i].name;
		}
	}
	return null;
}

function mapPoisByType(result, pointsOfInterest) {
	//Split list into a matrix with the main type as key and list of pois as value
	for (let i = 0; i < pointsOfInterest.types.length; i++) {
		if (POI_SUPERMARKET_TYPES.includes(pointsOfInterest.types[i])) {
			if (!result["supermarkets"]) {
				result["supermarkets"] = [];
			}
			result["supermarkets"].push(pointsOfInterest);
		}
		if (POI_TRANSPORT_TYPES.includes(pointsOfInterest.types[i])) {
			if (!result["transportStops"]) {
				result["transportStops"] = [];
			}
			result["transportStops"].push(pointsOfInterest);
		}
		if (POI_EDUCATION_TYPES.includes(pointsOfInterest.types[i])) {
			if (!result["schools"]) {
				result["schools"] = [];
			}
			result["schools"].push(pointsOfInterest);
		}
		if (POI_PARK_TYPES.includes(pointsOfInterest.types[i])) {
			if (!result["parks"]) {
				result["parks"] = [];
			}
			result["parks"].push(pointsOfInterest);
		}
	}
	return result;
}

async function getSecurityScore(neighborhood) {
	const minScore = await queryDatabase(
		"SELECT MIN(incidents_count) as count FROM security_statistics;"
	)
		.then((result) => result[0][0].count)
		.catch((err) => {
			throw new Error(
				`Error retrieving incidents count data: ${JSON.stringify(err)}`
			);
		});

	const maxScore = await queryDatabase(
		"SELECT MAX(incidents_count) as count FROM security_statistics;"
	)
		.then((result) => result[0][0].count)
		.catch((err) => {
			throw new Error(
				`Error retrieving incidents count data: ${JSON.stringify(err)}`
			);
		});

	//Create security intervals from min and max score
	const intervals = createSecurityIntervals(minScore, maxScore);

	//Get neighborhood score from db
	const neighborhoodScore = await queryDatabase(
		"SELECT incidents_count as count FROM security_statistics WHERE neighborhood = ? ",
		[neighborhood]
	)
		.then((result) => {
			if (result[0][0].count) {
				return result[0][0].count;
			} else {
				return null;
			}
		})
		.catch((err) => {
			throw new Error(
				`Error retrieving incidents count data: ${JSON.stringify(err)}`
			);
		});

	//Find score interval for that score
	return findInterval(neighborhoodScore, intervals);
}

async function getPlacesSubtypes(userId) {
	//Get places subtypes from priorities db
	const subtypes = await queryDatabase(
		"SELECT subtype FROM priorities WHERE user_id = ? AND name IN ('Educacion', 'Transporte')",
		[userId]
	)
		.then((result) =>
			result[0].flatMap((row) => (row.subtype ? row.subtype.split(",") : []))
		)
		.catch((err) => {
			throw new Error(
				`Error retrieving incidents count data: ${JSON.stringify(err)}`
			);
		});
	return subtypes;
}

async function getAddressDetails(address, userId) {
	//Retrieve lat & long from address string
	return await getLocation(address).then(async (locationData) => {
		console.log(
			"success retrieving location data:" + JSON.stringify(locationData)
		);

		//To be used later for security statistics
		const neighborhood = locationData.neighborhood;

		return await getPlacesSubtypes(userId).then(async (subtypes) => {
			//Add places data
			return await searchPlaces(locationData, subtypes).then(async (places) => {
				console.log("places search successful: " + JSON.stringify(places));

				const destinations = places.map((place) => `place_id:${place.id}`);

				//Add distance data
				return await getDistance(address, destinations).then(
					async (distanceResult) => {
						console.log(
							"distance search successful: " + JSON.stringify(distanceResult)
						);

						const pois = places
							.map((place, i) => ({
								...place,
								...{
									//Positions in the places array correspond with the same position on the distanceResult array
									...distanceResult[i],
								},
							}))
							.reduce(mapPoisByType, {});
					const result = { pointsOfInterest: pois, location: locationData };
						//Add security data
						if (neighborhood) {
							return await getSecurityScore(neighborhood).then(
								(securityScore) => {
									return { ...result, securityScore };
								}
							);
						} else {
							return result;
						}
					}
				);
			});
		});
	});
}

module.exports = getAddressDetails;
