const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

async function getFavorites() {
	const url = "http://localhost:3000/favorites";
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

async function editFavorite(favorite) {
	const url = "http://localhost:3000/favorites";
	try {
		const response = await fetch(url, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
				Authorization: getAuthHeader(),
			},
			body: JSON.stringify(favorite),
		});
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		return response.json();
	} catch (error) {
		console.error(error.message);
	}
}

async function deleteFavorite(id) {
	const url = `http://localhost:3000/favorites/${id}`;
	console.log(url);
	try {
		const response = await fetch(url, {
			method: "DELETE",
			headers: {
				"Content-Type": "application/json",
				Authorization: getAuthHeader(),
			},
		});
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		return response;
	} catch (error) {
		console.error(error.message);
	}
}

function buildFavoriteItem(favorite) {
	const favoriteItem = document.createElement("div");
	favoriteItem.classList.add("favorite-item");

	const direccion = favorite.address.split(",")[0];
	const barrio = favorite.address.split(",")[1];

	const addressButton = document.createElement("button");
	addressButton.classList.add("addressButton");
	addressButton.innerHTML = `<b>${direccion}</b><br>${barrio}</br>`;

	addressButton.addEventListener(
		"click",
		() => (location.href = `../../address-result/?address=${favorite.address}`)
	);

	const editImg = document.createElement("img");
	editImg.src = "../../static/assets/edit-btn.svg";
	editImg.alt = "Edit favorite button";
	const editButton = document.createElement("button");
	editButton.classList.add("edit-btn");
	editButton.addEventListener(
		"click",
		() =>
			(location.href = `../favorite-edit/?id=${favorite.id}&address=${favorite.address}`)
	);

	editButton.appendChild(editImg);

	const deleteImg = document.createElement("img");
	deleteImg.src = "../../static/assets/delete-btn.svg";
	deleteImg.alt = "Delete favorite button";
	const deleteButton = document.createElement("button");
	deleteButton.classList.add("delete-btn");
	deleteButton.dataset.id = favorite.id;
	deleteButton.addEventListener("click", (e) => {
		const deleteModal = document.getElementById("deleteModal");
		deleteModal.style.display = "flex";
		const modalConfirmBtn = document.querySelector(".confirmationBtn");
		const id = e.currentTarget.dataset.id;
		modalConfirmBtn.addEventListener("click", () =>
			deleteFavorite(id).then(() => location.reload())
		);
	});

	deleteButton.appendChild(deleteImg);

	const favoriteActions = document.createElement("div");
	favoriteActions.classList.add("favorite-actions");
	favoriteActions.appendChild(editButton);
	favoriteActions.appendChild(deleteButton);

	favoriteItem.appendChild(addressButton);
	favoriteItem.appendChild(favoriteActions);

	return favoriteItem;
}

async function buildFavoriteList() {
	const favorites = await getFavorites();
	if (favorites != null && favorites.length !== 0) {
		const favoriteList = document.querySelector(".favorite-list");
		favoriteList.replaceChildren();
		favorites.forEach((favorite) => {
			const favoriteItem = buildFavoriteItem(favorite);
			favoriteList.appendChild(favoriteItem);
		});
	}
}

buildFavoriteList();
const addFavoriteButton = document.querySelector(".add-button");
addFavoriteButton.addEventListener(
	"click",
	() => (location.href = "../favorite-add")
);
