const { calculateOrder } = require('../lib/calculator');

function createError(status, message, details) {
  const error = new Error(message);
  error.status = status;

  if (details) {
    error.details = details;
  }

  return error;
}

function parseCalculatorInput(body) {
  const subtotal = Number(body.subtotal);
  const distanceKm = Number(body.distanceKm);
  const tipPercent =
    body.tipPercent === undefined || body.tipPercent === ''
      ? 0
      : Number(body.tipPercent);

  const rushHour =
    body.rushHour === true ||
    body.rushHour === 'true' ||
    body.rushHour === 'on' ||
    body.rushHour === '1';

  const promoCode = String(body.promoCode || '').trim();
  const errors = {};

  if (!Number.isFinite(subtotal) || subtotal <= 0) {
    errors.subtotal = 'Subtotal must be greater than 0';
  }

  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    errors.distanceKm = 'Distance must be 0 or more';
  }

  if (!Number.isFinite(tipPercent) || tipPercent < 0 || tipPercent > 100) {
    errors.tipPercent = 'Tip must be between 0 and 100';
  }

  return {
    input: { subtotal, distanceKm, rushHour, promoCode, tipPercent },
    errors
  };
}

function showCalculator(req, res) {
  res.render('calculator', {
    title: 'Delivery Calculator',
    result: null,
    form: {
      subtotal: '',
      distanceKm: '',
      rushHour: false,
      promoCode: '',
      tipPercent: ''
    },
    errors: {}
  });
}

function calculatePage(req, res) {
  const parsed = parseCalculatorInput(req.body);

  if (Object.keys(parsed.errors).length > 0) {
    return res.status(400).render('calculator', {
      title: 'Delivery Calculator',
      result: null,
      form: req.body,
      errors: parsed.errors
    });
  }

  const result = calculateOrder(parsed.input);

  res.render('calculator', {
    title: 'Delivery Calculator',
    result,
    form: req.body,
    errors: {}
  });
}

function apiCalculate(req, res) {
  const parsed = parseCalculatorInput(req.body);

  if (Object.keys(parsed.errors).length > 0) {
    throw createError(400, 'Validation failed', parsed.errors);
  }

  res.json(calculateOrder(parsed.input));
}

module.exports = {
  showCalculator,
  calculatePage,
  apiCalculate
};