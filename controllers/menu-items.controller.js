const service = require('../services/menu-items.service');

function createValidationError(errors) {
  const error = new Error('Validation failed');
  error.status = 400;
  error.details = errors;
  return error;
}

function getListFilters(req) {
  const rawSort = req.query.sort;
  const rawOrder = req.query.order;

  const sort = rawSort === undefined ? 'name' : rawSort;
  const order = rawOrder === undefined ? 'asc' : rawOrder;

  const allowedSort = ['price', 'name', 'weightG'];
  const allowedOrder = ['asc', 'desc'];

  if (!allowedSort.includes(sort)) {
    const error = new Error('Invalid sort value');
    error.status = 400;
    throw error;
  }

  if (!allowedOrder.includes(order)) {
    const error = new Error('Invalid order value');
    error.status = 400;
    throw error;
  }

  return {
    q: typeof req.query.q === 'string' ? req.query.q : '',
    category: typeof req.query.category === 'string' ? req.query.category : '',
    sort,
    order
  };
}

async function list(req, res) {
  const filters = getListFilters(req);
  const items = await service.list(filters);

  res.render('menu-items/list', {
    title: 'Menu Items',
    items,
    filters,
    categories: service.categories,
    msg: req.query.msg || ''
  });
}

function newForm(req, res) {
  res.render('menu-items/form', {
    title: 'New Menu Item',
    item: {},
    errors: {},
    isEdit: false,
    action: '/menu-items',
    categories: service.categories
  });
}

async function create(req, res) {
  if (Object.keys(req.validationErrors).length > 0) {
    return res.status(400).render('menu-items/form', {
      title: 'New Menu Item',
      item: req.body,
      errors: req.validationErrors,
      isEdit: false,
      action: '/menu-items',
      categories: service.categories
    });
  }

  const item = await service.create(req.validated);
  res.redirect(303, `/menu-items/${item.id}?msg=created`);
}

function show(req, res) {
  res.render('menu-items/show', {
    title: req.item.name,
    item: req.item,
    msg: req.query.msg || ''
  });
}

function editForm(req, res) {
  res.render('menu-items/form', {
    title: 'Edit Menu Item',
    item: req.item,
    errors: {},
    isEdit: true,
    action: `/menu-items/${req.item.id}`,
    categories: service.categories
  });
}

async function update(req, res) {
  if (Object.keys(req.validationErrors).length > 0) {
    return res.status(400).render('menu-items/form', {
      title: 'Edit Menu Item',
      item: req.body,
      errors: req.validationErrors,
      isEdit: true,
      action: `/menu-items/${req.item.id}`,
      categories: service.categories
    });
  }

  const item = await service.update(req.item.id, req.validated);
  res.redirect(303, `/menu-items/${item.id}?msg=updated`);
}

async function remove(req, res) {
  await service.remove(req.item.id);
  res.redirect(303, '/menu-items?msg=deleted');
}

async function listApi(req, res) {
  const filters = getListFilters(req);
  const items = await service.list(filters);
  res.json(items);
}

async function createApi(req, res) {
  if (Object.keys(req.validationErrors).length > 0) {
    throw createValidationError(req.validationErrors);
  }

  const item = await service.create(req.validated);
  res.status(201).json(item);
}

function showApi(req, res) {
  res.json(req.item);
}

async function updateApi(req, res) {
  if (Object.keys(req.validationErrors).length > 0) {
    throw createValidationError(req.validationErrors);
  }

  const item = await service.update(req.item.id, req.validated);
  res.json(item);
}

async function removeApi(req, res) {
  await service.remove(req.item.id);
  res.status(204).end();
}

module.exports = {
  list,
  newForm,
  create,
  show,
  editForm,
  update,
  remove,
  listApi,
  createApi,
  showApi,
  updateApi,
  removeApi
};