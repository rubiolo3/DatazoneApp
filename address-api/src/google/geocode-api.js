const { Client } = require("@googlemaps/google-maps-services-js");
require("dotenv").config();

const apiKey = process.env.GOOGLE_API_KEY ?? "";

const geoCodeApi = {
	reverseGeocode: async (latlng) => {
		const args = {
			params: {
				key: apiKey,
				latlng,
			},
		};

		const client = new Client();
		return await client
			.reverseGeocode(args)
			.then((gcResponse) => {
				if (gcResponse.status !== 200) {
					throw new Error(`Response status: ${gcResponse.status}`);
				} else if (gcResponse.data.results.length === 0) {
					throw new Error(`No results where found for the location ${latlng}`);
				}
				const result = gcResponse.data.results[0];
				return { address: result.formatted_address };
			})
			.catch((err) => {
				throw new Error(
					`Error retrieving the location: ${err.response.data.error_message}`
				);
			});
	},
	getLocation: async (address) => {
		const args = {
			params: {
				key: apiKey,
				address,
			},
		};

		const client = new Client();
		return await client.geocode(args).then((gcResponse) => {
			if (gcResponse.status !== 200) {
				throw new Error(`Response status: ${response.status}`);
			} else if (gcResponse.data.results.length === 0) {
				throw new Error(`No results where found for the address ${address}`);
			}
			const result = gcResponse.data.results[0];
			console.log(`First result is: ${JSON.stringify(result)}`);
			const sublocality = result.address_components.find((component) =>
				component.types.includes("sublocality")
			);
			return {
				latitude: result.geometry.location.lat,
				longitude: result.geometry.location.lng,
				neighborhood: sublocality ? sublocality.short_name.split(",")[0] : null,
			};
		});
	},
};

module.exports = geoCodeApi;
