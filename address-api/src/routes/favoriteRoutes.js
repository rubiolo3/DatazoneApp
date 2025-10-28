const express = require("express");
const router = express.Router();
const favoriteController = require("../controllers/favoriteController");

// Obtener todos los favoritos de un usuario
router.get("/favorites", favoriteController.getAllFavorites);

// Obtener un favorito específico por ID
router.get("/favorites/:id", favoriteController.getFavoriteById);

// Agregar un favorito
router.post("/favorites", favoriteController.addFavorite);

// Actualizar un favorito por ID
router.put("/favorites/:id", favoriteController.updateFavorite);

// Eliminar un favorito por ID
router.delete("/favorites/:id", favoriteController.deleteFavorite);


module.exports = router;
