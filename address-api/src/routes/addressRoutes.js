const express = require("express");
const router = express.Router();
const addressController = require("../controllers/addressController");

// Obtener detalles de una direccion (puntos cercanos y estadisticas seguridad)
router.get("/address/:address/details", addressController.getDetails);

// Obtener detalles de una direccion (puntos cercanos y estadisticas seguridad)
router.get(
	"/address/:address/autocomplete",
	addressController.getAutocompleteSuggestions
);

// Obtener dirección a partir de una latitud y longitud usando geocode
router.get("/address/reverseGeocode", addressController.reverseGeocode);

module.exports = router;
