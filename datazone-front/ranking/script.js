const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}
/*Llamado a la API y se trae una lista de esos favoritos pero ordenados por prioridad.
Ejemplo:
[
    {
        "rank": 1,
        { "address": "Av. Cordoba 5433, Palermo, Buenos Aires"
    },
    {
        "rank": 2,
        "address": "Av. Santa Fe 2479, Recoleta, Buenos Aires"
    },
    {
        "rank": 3,
         address": "Av. Costanera 1221, Palermo, Buenos Aires"
    }
]
*/

function displayFavorites(favorites) {
	const list = document.getElementById("favoritesList");
	list.innerHTML = ""; // Limpiar la lista antes de agregar elementos

	if (favorites && favorites.length > 0) {
		favorites.forEach((item) => {
			const listItem = document.createElement("li");

			const itemIndex = document.createElement("p");
			itemIndex.classList.add("poppins-bold");
			itemIndex.textContent = item.rank;
			const itemAddress = document.createElement("p");
			itemAddress.classList.add("item-address");
			itemAddress.textContent = item.address;

			const itemContent = document.createElement("div");
			itemContent.appendChild(itemIndex);
			itemContent.appendChild(itemAddress);

			listItem.appendChild(itemContent);
			list.appendChild(listItem);
		});
	} else {
		const listItem = document.createElement("li");
		listItem.textContent = "No hay direcciones agregadas a favoritos";
		listItem.classList.add("no-favorites");
		list.appendChild(listItem);
	}
}

/*5-11*/
async function fetchFavorites() {
	try {
		const url = "http://localhost:3000/ranking";
		const response = await fetch(url, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: getAuthHeader(),
			},
		});
		if (!response.ok) {
			throw new Error(`Error en la respuesta de la API: ${response.status}`);
		}
		const favorites = await response.json();

		// Llamar a la función para mostrar los favoritos en la página
		displayFavorites(favorites);
	} catch (error) {
		console.error("Error al obtener los favoritos:", error);
	}
}

// Llama a fetchFavorites automáticamente cuando el script se carga
fetchFavorites();
