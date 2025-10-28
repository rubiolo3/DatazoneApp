const axios = require("axios");
require("dotenv").config();

const apiKey = process.env.GOOGLE_API_KEY ?? "";
const endpoint = `https://places.googleapis.com/v1/places:searchNearby?key=${apiKey}`;

const DEFAULT_PLACE_TYPES = ["supermarket", "grocery_store", "park"];

async function searchPlaces(locationData, subTypes) {
	const includedTypes = [...DEFAULT_PLACE_TYPES, ...subTypes];
	console.log("Types to search: ", includedTypes);

	const payload = {
		includedTypes: includedTypes,
		rankPreference: "DISTANCE",
		locationRestriction: {
			circle: {
				center: {
					latitude: locationData.latitude,
					longitude: locationData.longitude,
				},
				radius: 1000.0,
			},
		},
	};

	console.log(JSON.stringify(payload));

	return await axios
		.post(endpoint, payload, {
			headers: {
				"Content-Type": "application/json",
				"X-Goog-Api-Key": apiKey,
				"X-Goog-FieldMask":
					"places.displayName,places.id,places.types,places.googleMapsUri,places.location",
			},
		})
		.then((response) => {
			if (response.status !== 200) {
				console.log("ERROR! " + JSON.stringify(response.data));
				throw new Error(`Response status: ${response.status}`);
			}

			return response.data.places;
		})
		.catch((err) => {
			throw new Error(`Error retrieving places data: ${JSON.stringify(err)}`);
		});
}

module.exports = searchPlaces;
