const urlParams = new URLSearchParams(window.location.search);
const address = urlParams.get("address");

const POIS_SUPERMARKET = "supermarkets";
const POI_TRANSPORTS = "transportStops";
const POIS_EDUCATION = "schools";
const POIS_PARKS = "parks";

const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

async function getDetails(address) {
	const url = `http://localhost:3000/address/${address}/details`;
	try {
		const response = await fetch(url, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: getAuthHeader(),
			},
		});
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		return response.json();
	} catch (error) {
		console.error(error.message);
	}
}

async function addFavorite() {
	const url = "http://localhost:3000/favorites";
	fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({
			address,
		}),
	})
		.then((response) => {
			if (!response.ok) {
				throw new Error(`Response status: ${response.status}`);
			}
			return response;
		})
		.then(() => {
			console.log("Create ok. Redirecting");
			location.href = "../favorites/favorite-list";
		})
		.catch((error) => console.error(error.message));
}

function buildDetailItem(detail) {
	const detailItem = document.createElement("div");
	detailItem.classList.add("collapsible-content-item");

	//Name
	const nameDiv = document.createElement("div");
	nameDiv.classList.add("poi-name");
	nameDiv.textContent = detail.displayName.text;

	//Distance
	const distanceDiv = document.createElement("div");
	distanceDiv.textContent = detail.distance;

	//Walking time
	const timeDiv = document.createElement("div");
	timeDiv.textContent = detail.duration;

	//Gmaps link
	const locationImg = document.createElement("img");
	locationImg.src = "../static/assets/location-icon.svg";
	locationImg.alt = "Go to google maps";
	const locationLink = document.createElement("a");
	locationLink.classList.add("location-link");
	locationLink.href = detail.googleMapsUri;
	locationLink.target = "_blank";
	locationLink.href = detail.googleMapsUri;
	locationLink.target = "_blank";
	locationLink.appendChild(locationImg);

	detailItem.appendChild(nameDiv);
	detailItem.appendChild(distanceDiv);
	detailItem.appendChild(timeDiv);
	detailItem.appendChild(locationLink);

	return detailItem;
}

function buildDetailsList(details) {
	const securityDetailsContent = document.querySelector(
		"#security-details > #rating"
	);
	const supermarketContent = document.querySelector(
		"#supermarket-details .collapsible-content"
	);
	const supermarketContentCount = document.querySelector(
		"#supermarket-details .count"
	);
	const educationContent = document.querySelector(
		"#education-details .collapsible-content"
	);
	const educationContentCount = document.querySelector(
		"#education-details .count"
	);
	const publicTransportContent = document.querySelector(
		"#publicTransport-details .collapsible-content"
	);
	const publicTransportContentCount = document.querySelector(
		"#publicTransport-details .count"
	);
	const parksContent = document.querySelector(
		"#parks-details .collapsible-content"
	);
	const parksContentCount = document.querySelector("#parks-details .count");

	if (details != null) {
		//For each section build its details
		//Security
		securityDetailsContent.classList.remove("poppins-light");
		switch (details.securityScore) {
			case "Muy Bajo":
				securityDetailsContent.style.color = "#FF4C4C";
				securityDetailsContent.style.fontWeight = "bold";
				break;
			case "Bajo":
				securityDetailsContent.style.color = "#FF8C00";
				securityDetailsContent.style.fontWeight = "bold";
				break;
			case "Regular":
				securityDetailsContent.style.color = "#FFEB3B";
				securityDetailsContent.style.fontWeight = "bold";
				break;
			case "Alto":
				securityDetailsContent.style.color = "#4CAF50";
				securityDetailsContent.style.fontWeight = "bold";
				break;
			case "Muy Alto":
				securityDetailsContent.style.color = "#76FF03";
				securityDetailsContent.style.fontWeight = "bold";
				break;
			default:
			// code block
		}
		securityDetailsContent.textContent = `${
			details.securityScore ? details.securityScore : "Datos no disponibles"
		}`;

		//Supermarket
		supermarketContent.replaceChildren();
		if (details.pointsOfInterest[POIS_SUPERMARKET]) {
			const pois = details.pointsOfInterest[POIS_SUPERMARKET];
			pois.forEach((poi) => {
				const detailItem = buildDetailItem(poi);
				supermarketContent.appendChild(detailItem);
			});
			supermarketContentCount.textContent = pois.length;
		} else {
			supermarketContentCount.textContent = 0;
		}
		//Transport
		publicTransportContent.replaceChildren();
		if (details.pointsOfInterest[POI_TRANSPORTS]) {
			const pois = details.pointsOfInterest[POI_TRANSPORTS];
			pois.forEach((poi) => {
				const detailItem = buildDetailItem(poi);
				publicTransportContent.appendChild(detailItem);
			});
			publicTransportContentCount.textContent = pois.length;
		} else {
			publicTransportContentCount.textContent = 0;
		}

		//Education
		educationContent.replaceChildren();
		if (details.pointsOfInterest[POIS_EDUCATION]) {
			const pois = details.pointsOfInterest[POIS_EDUCATION];
			pois.forEach((poi) => {
				const detailItem = buildDetailItem(poi);
				educationContent.appendChild(detailItem);
			});
			educationContentCount.textContent = pois.length;
		} else {
			educationContentCount.textContent = 0;
		}

		//Parks
		parksContent.replaceChildren();
		if (details.pointsOfInterest[POIS_PARKS]) {
			const pois = details.pointsOfInterest[POIS_EDUCATION];
			pois.forEach((poi) => {
				const detailItem = buildDetailItem(poi);
				parksContent.appendChild(detailItem);
			});
			parksContentCount.textContent = pois.length;
		} else {
			parksContentCount.textContent = 0;
		}
	}
}

// Configure collapsible behavior
var collapsibles = document.getElementsByClassName("collapsible");
for (let collapsible of collapsibles) {
	collapsible.addEventListener("click", function (e) {
		var activeCollapsible = document.querySelector(".collapsible.active");

		// Disable other active collapsible
		if (activeCollapsible && activeCollapsible !== e.currentTarget) {
			activeCollapsible.classList.remove("active");
			var content = activeCollapsible.nextElementSibling;
			content.classList.remove("show"); // Oculta el contenido
		}

		// Toggle the clicked collapsible
		e.currentTarget.classList.toggle("active");
		var content = e.currentTarget.nextElementSibling;
		content.classList.toggle("show"); // Muestra o esconde el contenido
	});
}

async function initMap(location, addressDetailsResponse) {
	const { Map, InfoWindow } = await google.maps.importLibrary("maps");
	const { ColorScheme } = await google.maps.importLibrary("core");
	const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary(
		"marker"
	);

	const center = { lat: location.latitude, lng: location.longitude };

	let map = new Map(document.getElementById("map"), {
		mapId: "DEMO_MAP_ID",
		center,
		zoom: 19,
		colorScheme: ColorScheme.DARK,
		disableDefaultUI: true,
	});

	//Add center marker
	const pinBackground = new PinElement({
		background: "#1f1f1f",
		borderColor: "#fbfcfe",
		glyphColor: "#fbfcfe",
		scale: 1.5,
	});

	const centerMarker = new AdvancedMarkerElement({
		position: center,
		map,
		content: pinBackground.element,
	});

	var bounds = new google.maps.LatLngBounds();
	bounds.extend(centerMarker.position);

	// Create an info window to share between markers.
	const infoWindow = new InfoWindow();

	//Add pois markers
	let markers = [];
	Object.keys(addressDetailsResponse).forEach((category) =>
		addressDetailsResponse[category].forEach((place) => {
			let markerContent;
			//Icons for different styles of markers
			switch (category) {
				case "parks":
					const parksIconImg = document.createElement("img");
					parksIconImg.src = "../static/assets/parks-icon.svg";
					markerContent = parksIconImg;
					break;
				case "schools":
					const schoolsIconImg = document.createElement("img");
					schoolsIconImg.src = "../static/assets/schools-icon.svg";
					markerContent = schoolsIconImg;
					break;
				case "supermarkets":
					const supermarketsIconImg = document.createElement("img");
					supermarketsIconImg.src = "../static/assets/supermarkets-icon.svg";
					markerContent = supermarketsIconImg;
					break;
				case "transportStops":
					const transportStopsIconImg = document.createElement("img");
					transportStopsIconImg.src =
						"../static/assets/transport-stops-icon.svg";
					markerContent = transportStopsIconImg;
					break;
			}

			const marker = new AdvancedMarkerElement({
				position: {
					lat: place.location.latitude,
					lng: place.location.longitude,
				},
				map,
				gmpClickable: true,
				content: markerContent ? markerContent : null,
				title: place.displayName.text,
			});

			markers.push(marker);

			// Add a click listener for each marker, and set up the info window.
			marker.addListener("click", ({ domEvent }) => {
				infoWindow.close();
				infoWindow.setContent(place.displayName.text);
				infoWindow.open(marker.map, marker);
			});
			//Updates maps bounds based on the exiting markers (zoom in as much as possible without leaving markers out)
			bounds.extend(marker.position);
		})
	);

	map.fitBounds(bounds);
	const renderer = {
		render: ({ markers, _position: position }) => {
			return new google.maps.Marker({
				position,
				label: {
					text: String(markers.length),
					color: "black",
				},
				icon: {
					url: "../static/assets/m1.svg",
					scaledSize: new google.maps.Size(75, 75),
				},
			});
		},
	};

	const markerCluster = new markerClusterer.MarkerClusterer({
		map,
		markers,
		renderer,
	});

	map.addListener("idle", () => {
		// 10 seconds after the center of the map has changed, pan back to the
		// marker.
		console.log("idle received");

		var idleTimeout = window.setTimeout(() => {
			map.panTo(centerMarker.position);
			map.fitBounds(bounds);
		}, 5000);

		//This avoids the map to pan on a previous event when the map has already been moved again
		google.maps.event.addListenerOnce(map, "bounds_changed", function () {
			console.log("bounds_changed received");
			window.clearTimeout(idleTimeout);
		});
	});
	centerMarker.addListener("click", () => {
		map.fitBounds(bounds);
		map.setCenter(centerMarker.position);
	});
}

async function initDetails() {
	const details = await getDetails(address);
	buildDetailsList(details);

	await initMap(details.location, details.pointsOfInterest);
}

const header = document.querySelector("#header");
const p = document.createElement("p");
p.classList.add("poppins-semibold", "address-header");
p.textContent = address;
header.appendChild(p);

const addFavoriteButton = document.querySelector(".add-button");
addFavoriteButton.addEventListener("click", addFavorite);

initDetails();
