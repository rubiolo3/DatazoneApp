const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

var form = document.querySelector("form");
form.onsubmit = function (event) {
	event.preventDefault();
	const url = "http://localhost:3000/favorites";
	fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({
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
			console.log("Create ok. Redirecting");
			location.href = "../favorite-list";
		})
		.catch((error) => console.error(error.message));
};
