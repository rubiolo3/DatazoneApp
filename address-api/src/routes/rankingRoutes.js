const express = require("express");
const router = express.Router();

const rankingController = require("../controllers/rankingController");

// Obtener un ranking de todos los favoritos
router.get("/ranking", rankingController.getRankedFavorites);

module.exports = router;
