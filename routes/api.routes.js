const express = require('express');
const router = express.Router();

const menuItemsController = require('../controllers/menu-items.controller');
const calculatorController = require('../controllers/calculator.controller');
const { validate, menuItemSchema } = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');

router.get('/menu-items', menuItemsController.listApi);
router.post('/menu-items', validate(menuItemSchema), menuItemsController.createApi);
router.get('/menu-items/:id', loadItem, menuItemsController.showApi);
router.put('/menu-items/:id', loadItem, validate(menuItemSchema), menuItemsController.updateApi);
router.delete('/menu-items/:id', loadItem, menuItemsController.removeApi);

router.post('/calculate', calculatorController.apiCalculate);

module.exports = router;