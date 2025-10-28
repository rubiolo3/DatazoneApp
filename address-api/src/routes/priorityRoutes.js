const express = require('express');
const router = express.Router();
const prioritiesController = require('../controllers/prioritiesController');

// obtiene todas las prioridades del usuario
router.get('/priorities', prioritiesController.getAllPriorities);

// agrega una prioridad
router.post('/priorities', prioritiesController.addPriority);

//actualiza una prioridad
router.put('/priorities/:id', prioritiesController.updatePriority);

// elimina una prioridad
router.delete('/priorities/:id', prioritiesController.deletePriority);

module.exports = router;