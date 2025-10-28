const { Client } = require("@googlemaps/google-maps-services-js");
require("dotenv").config();

const apiKey = process.env.GOOGLE_API_KEY ?? "";

async function getDistance(origin, destinations) {
	const args = {
		params: {
			key: apiKey,
			origins: [origin],
			destinations: destinations,
			mode: "walking",
			units: "metric",
		},
	};

	const client = new Client();
	return await client
		.distancematrix(args)
		.then((response) => {
			if (response.status !== 200) {
				console.log("ERROR! " + JSON.stringify(response.data));
				throw new Error(`Response status: ${response.status}`);
			}

			//For now we don't need multiple origins, we assume a single one
			return response.data.destination_addresses.map((destination, i) => {
				const element = response.data.rows[0].elements[i];
				return {
					distance: `${element.distance.value} mts`,
					duration: element.duration.text,
				};
			});
		})
		.catch((err) => {
			throw new Error(`Error retrieving distance data: ${JSON.stringify(err)}`);
		});
}

module.exports = getDistance;
