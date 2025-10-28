const form = document.getElementById("form");
const email_input = document.getElementById("input-email");
const password_input = document.getElementById("input-password");
const error_message = document.getElementById("error-mensaje");

form.addEventListener("submit", (e) => {
	e.preventDefault();

	let errors = [];

	errors = getLoginFormErrors(email_input.value, password_input.value);

	if (errors.length > 0) {
		error_message.innerText = errors.join(". ");
	} else {
		// Si no hay errores, guarda el correo en localStorage
		const email = email_input.value;
		const password = password_input.value;

		// Guardar el correo en localStorage
		localStorage.setItem("userEmail", email);
		localStorage.setItem("userPassword", password);

		// Muestra un mensaje o redirige si es necesario
		alert("Inicio de sesión exitoso.");
		window.location.href = "../homepage";
	}
});

function getLoginFormErrors(email, password) {
	let errors = [];

	if (email === "" || email == null) {
		errors.push("Es necesario un correo");
		email_input.parentElement.classList.add("incorrect");
	}
	if (password === "" || password == null) {
		errors.push("Es necesaria una contraseña");
		password_input.parentElement.classList.add("incorrect");
	}

	return errors;
}

const allInputs = [email_input, password_input];

allInputs.forEach((input) => {
	input.addEventListener("input", () => {
		if (input.parentElement.classList.contains("incorrect")) {
			input.parentElement.classList.remove("incorrect");
			error_message.innerText = "";
		}
	});
});
