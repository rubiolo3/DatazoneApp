//INDEX
// Carga de prioridades solo en la página "Main"

const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");
let sortable;

function getAuthHeader() {
	const clearText = `${userEmail}:${userPassword}`;
	return `Basic ${btoa(clearText)}`;
}

async function getPriorities() {
	const url = "http://localhost:3000/priorities";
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

async function deletePriority(id) {
	const url = `http://localhost:3000/priorities/${id}`;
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

async function loadPriorities() {
	const prioridades = await getPriorities();
	console.log(prioridades);

	const prioridadesContainer = document.querySelector("#prioridadesContainer");
	prioridadesContainer.innerHTML = "";

	if (prioridades.length === 0) {
		//reseteo del objeto sortable
		if (sortable) {
			sortable.destroy();
			sortable = null;
		}
		const mensajeVacio = document.createElement("p");
		mensajeVacio.classList.add("mensaje-vacio");
		mensajeVacio.textContent = "Aún no hay prioridades cargadas.";
		prioridadesContainer.appendChild(mensajeVacio);
	} else {
		prioridades.forEach((prioridad, index) => {
			const nuevaPrioridad = document.createElement("div");
			nuevaPrioridad.classList.add("prioridad-medio");
			nuevaPrioridad.setAttribute("data-index", index);

			nuevaPrioridad.innerHTML = `
                <img src="../static/assets/drag-dots.svg" class="drag-dots" alt="">
                <p class="poppins-bold">${prioridad.priority_order}</p>
                <br>
                <p class="palabra-medio">${prioridad.name}</p>
                <button class="eliminar-btn" data-id="${prioridad.id}"><img src="../static/assets/delete-btn.svg" alt="Eliminar"></button>
            `;

			prioridadesContainer.appendChild(nuevaPrioridad);

			// Evento para eliminar la prioridad
			const eliminarButton = nuevaPrioridad.querySelector(".eliminar-btn");
			eliminarButton.addEventListener("click", () => {
				const id = eliminarButton.getAttribute("data-id"); // Obtiene el ID de la prioridad
				deletePriority(id); // Llama a deletePriority con el ID
			});
		});

		// Inicializar Sortable solo si no existe
		if (!sortable) {
			sortable = new Sortable(prioridadesContainer, {
				animation: 150,
				ghostClass: "sortable-ghost",
				chosenClass: "sortable-chosen",
				onEnd: async (evt) => {
					// Obtenemos las prioridades actuales de la base de datos
					const prioridades = await getPriorities();

					// Extraemos el elemento movido
					const movedItem = prioridades.splice(evt.oldIndex, 1)[0]; // Saca el elemento arrastrado
					prioridades.splice(evt.newIndex, 0, movedItem); // Inserta el elemento en la nueva posición

					// Actualiza el orden en la base de datos
					await updatePrioritiesOrder(prioridades);

					// Recarga las prioridades para reflejar el nuevo orden
					loadPriorities();
				},
			});
		}
	}
}

async function deletePriority(id) {
	const url = `http://localhost:3000/priorities/${id}`;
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
		// Recargar prioridades después de eliminar
		loadPriorities();
	} catch (error) {
		console.error(error.message);
	}
}

async function updatePrioritiesOrder(priorities) {
	const updates = [];

	// Comparar con el orden anterior para ver qué ha cambiado
	for (let i = 0; i < priorities.length; i++) {
		const priority = priorities[i];
		if (priority.priority_order !== i + 1) {
			// Comparar con el nuevo orden
			updates.push({
				id: priority.id,
				newOrder: i + 1, // El nuevo orden (1-indexed)
			});
		}
	}

	// Si hay cambios, hacer las actualizaciones
	if (updates.length > 0) {
		try {
			for (const update of updates) {
				await fetch(`http://localhost:3000/priorities/${update.id}`, {
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						Authorization: getAuthHeader(),
					},
					body: JSON.stringify({
						newOrder: update.newOrder,
					}),
				});
			}
		} catch (error) {
			console.error(
				"Error actualizando el orden de prioridades:",
				error.message
			);
		}
	}
}

loadPriorities();
