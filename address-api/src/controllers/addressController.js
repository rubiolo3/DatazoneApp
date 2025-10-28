const getAddressDetails = require("../addressDetails/addressDetails");
const { reverseGeocode } = require("../google/geocode-api");

const apiKey = process.env.GOOGLE_API_KEY;

const addressController = {
	reverseGeocode: async (req, res) => {
		const { lat, lng } = req.query;
		return await reverseGeocode({ lat, lng })
			.then((response) => {
				//Return express response
				res.status(200).json(response);
			})
			.catch((err) => {
				console.log("error retrieving data:" + JSON.stringify(err.message));
				res.status(400).json({ err: err.message });
			});
	},
	getDetails: async (req, res) => {
		const { address } = req.params;
		const userId = req.user.id;
		return await getAddressDetails(address, userId)
			.then((response) => {
				//Return express response
				res.status(200).json(response);
			})
			.catch((err) => {
				console.log("error retrieving data:" + JSON.stringify(err.message));
				res.status(400).json({ err: err.message });
			});
	},
	getAutocompleteSuggestions: async (req, res) => {
		const { address } = req.params;
		const { sessionToken } = req.query;

		// coordenadas palermo
		const defaultLocation = { lat: -34.5781, lng: -58.4266 };

		try {
			if (!address || !sessionToken) {
				throw new Error("El query string sessionToken es obligatorio");
			}

			const url = "https://places.googleapis.com/v1/places:autocomplete";

			// armado json
			const body = JSON.stringify({
				input: address,
				locationRestriction: {
					circle: {
						center: {
							latitude: defaultLocation.lat,
							longitude: defaultLocation.lng,
						},
						radius: 7500, // Radio en metros
					},
				},
				regionCode: "AR",
				sessionToken: sessionToken,
				includedPrimaryTypes: [
					"street_address",
					"route",
					"sublocality_level_1",
					"geocode",
					"sublocality",
				],
			});

			const response = await fetch(url, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Goog-Api-Key": apiKey,
				},
				body: body,
			});

			if (!response.ok) {
				throw new Error(
					`Error en la API de Google Places: ${JSON.stringify(response)}`
				);
			}

			const data = await response.json();

			if (data.suggestions) {
				const result = data.suggestions.map((prediction) => ({
					text: prediction.placePrediction.text.text,
				}));
				res.status(200).json(result);
			} else {
				res.status(200).json([]);
			}
		} catch (error) {
			console.error("Error al obtener sugerencias de autocompletar:", error);
			res.status(500).json({ err: error.message });
		}
	},
};

module.exports = addressController;
