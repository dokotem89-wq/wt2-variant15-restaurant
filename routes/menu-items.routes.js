const express = require('express');
const router = express.Router();

const controller = require('../controllers/menu-items.controller');
const { validate, menuItemSchema } = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');

router.get('/', controller.list);
router.get('/new', controller.newForm);
router.post('/', validate(menuItemSchema), controller.create);

router.get('/:id/edit', loadItem, controller.editForm);
router.post('/:id/delete', loadItem, controller.remove);
router.get('/:id', loadItem, controller.show);
router.post('/:id', loadItem, validate(menuItemSchema), controller.update);

module.exports = router;