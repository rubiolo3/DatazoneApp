const urlParams = new URLSearchParams(window.location.search);
const id = urlParams.get("id");
const direccion = urlParams.get("address");
const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

if (direccion !== null) {
	const favoriteInput = document.querySelector("input");
	favoriteInput.defaultValue = direccion;
}

var form = document.querySelector("form");
form.onsubmit = function (event) {
	event.preventDefault();
	const url = `http://localhost:3000/favorites/${id}`;
	fetch(url, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({
			id,
			address: form.direccion.value,
		}),
	})
		.then((response) => {
			if (!response.ok) {
				throw new Error(`Response status: ${response.status}`);
			}
			return response;
		})
		.then(() => {
			console.log("Update ok. Redirecting");
			location.href = "../favorite-list/index.html";
		})
		.catch((error) => console.error(error.message));
};
