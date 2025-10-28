const sessionToken = self.crypto.randomUUID();

const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

async function getPlaceAutocomplete(address) {
	const url = `http://localhost:3000/address/${address}/autocomplete?sessionToken=${sessionToken}`;
	try {
		const response = await fetch(url, {
			method: "GET",
			headers: {
				Authorization: getAuthHeader(),
				"Content-Type": "application/json",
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

async function reverseGeocode(lat, lng) {
	const url = `http://localhost:3000/address/reverseGeocode?lat=${lat}&lng=${lng}`;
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
		const result = await response.json();
		return result.address;
	} catch (error) {
		console.error(error.message);
	}
}

// Función para agregar una búsqueda al historial
function addSearch(address) {
	if (address !== "") {
		// Guardar en localStorage
		let searches = JSON.parse(localStorage.getItem("searches")) || [];

		//Eliminar si ya existe en el historial una dirección repetida se elimina

		searches = searches.filter((search) => search !== address);
		searches.push(address);
		if (searches.length >= 5) {
			searches.shift(); // Elimina el primer elemento
		}
		localStorage.setItem("searches", JSON.stringify(searches));
	}
}

function loadHomepageSearchHistoryItem(search) {
	const searchHistory = document.getElementById("searchHistory");
	const li = document.createElement("li");
	const a = document.createElement("a");
	a.href = `../address-result/?address=${search}`;
	a.textContent = search;
	li.appendChild(a);
	searchHistory.appendChild(li);
}

function loadSearchbarHistoryItem(search) {
	const searchResults = document.getElementById("searchResults");

	const text = document.createElement("span");
	text.textContent = search;

	const icon = document.createElement("img");
	icon.src = "../static/assets/history-icon.svg";
	icon.alt = "History icon";

	const searchItem = document.createElement("div");
	searchItem.appendChild(icon);
	searchItem.appendChild(text);

	searchItem.addEventListener(
		"click",
		() =>
			(location.href = `../address-result/?address=${searchItem.textContent}`)
	);

	searchItem.classList.add("searchItem", "searchHistoryItem");
	searchResults.appendChild(searchItem);
}

function buildSearchbarAutocompleteItem(address) {
	const text = document.createElement("span");
	text.textContent = address;

	const autocompleteItem = document.createElement("div");
	text.textContent = address;
	autocompleteItem.appendChild(text);

	autocompleteItem.addEventListener("click", () => {
		addSearch(address);
		location.href = `../address-result/?address=${autocompleteItem.textContent}`;
	});

	autocompleteItem.classList.add("searchItem", "searchAutocompleteItem");
	return autocompleteItem;
}

// Función para mostrar el historial en la página
function loadSearchHistory() {
	const searchHistory = document.getElementById("searchHistory");
	const searchResults = document.getElementById("searchResults");

	//Clear previous history if existed
	searchHistory.replaceChildren();
	searchResults.replaceChildren();

	let searches = JSON.parse(localStorage.getItem("searches")) || [];

	searches.forEach((search) => {
		//Carga el historial en la pantalla principal
		loadHomepageSearchHistoryItem(search);

		//Carga el historial de la barra de búsqueda
		loadSearchbarHistoryItem(search);
	});
}

async function initMap() {
	const { Map, InfoWindow } = await google.maps.importLibrary("maps");
	const { ColorScheme } = await google.maps.importLibrary("core");
	const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary(
		"marker"
	);

	const center = { lat: -34.5781, lng: -58.4266 };

	let map = new Map(document.getElementById("map"), {
		mapId: "DEMO_MAP_ID",
		center,
		colorScheme: ColorScheme.DARK,
		disableDefaultUI: true,
		zoom: 16,
	});

	// Create an info window to share between markers.
	const infoWindow = new InfoWindow();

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

	async function openInfoWindowOnCenterMaker(infoWindow, centerMarker) {
		// Geocode the initial position
		const address = await reverseGeocode(
			centerMarker.position.lat,
			centerMarker.position.lng
		);
		const infoWindowContent = document.createElement("div");
		infoWindowContent.textContent = address;

		infoWindowContent.addEventListener("click", () => {
			window.location.href = `../address-result/?address=${address}`;
		});
		infoWindow.setContent(infoWindowContent);
		infoWindow.open(centerMarker.map, centerMarker);
	}

	await openInfoWindowOnCenterMaker(infoWindow, centerMarker);

	google.maps.event.addListener(map, "drag", async function () {
		console.log("drag");
		infoWindow.close();
		centerMarker.position = this.center; // set marker position to map center
	});
	google.maps.event.addListener(map, "dragend", async function () {
		console.log("dragend");
		await openInfoWindowOnCenterMaker(infoWindow, centerMarker);
	});
}

async function init() {
	await initMap();
}

init();

// Seleccionar los elementos del DOM
const searchInput = document.getElementById("searchInput");
const searchBar = document.querySelector(".search-bar");

// Cargar historial de búsquedas de localStorage al cargar la página
document.addEventListener("DOMContentLoaded", loadSearchHistory);

//Logica para que la sugerencia de resultados se actualice solo cuando el usuario deja de escribir
let timer;

searchInput.addEventListener("keyup", function (e) {
	const clearSearchInput = document.querySelector(
		"#search-modal-window #clearSearchInput"
	);
	const searchIcon = document.querySelector(
		"#search-modal-window #search-button"
	);

	//Logica para mostrar la x o la lupa dependiendo de si hay letras en el input
	if (e.currentTarget.value !== "") {
		searchIcon.style.display = "none";
		clearSearchInput.style.display = "flex";
	} else {
		searchIcon.style.display = "flex";
		clearSearchInput.style.display = "none";
	}

	clearTimeout(timer);

	timer = setTimeout(async () => {
		const searchResult = document.getElementById("searchResults");
		//Limpio resultados viejos
		searchResult.replaceChildren();

		//Traigo sugerencias de la api de autocomplete
		const address = searchInput.value.trim();
		if (address !== "") {
			const suggestions = await getPlaceAutocomplete(address);

			for (let suggestion of suggestions) {
				const autocompleteItem = buildSearchbarAutocompleteItem(
					suggestion.text
				);
				searchResult.appendChild(autocompleteItem);
			}
		}
	}, 1000);
});
