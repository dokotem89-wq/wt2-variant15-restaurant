const categories = ['main', 'soup', 'salad', 'drink', 'dessert'];

const menuItemSchema = {
  name: { type: 'string', required: true, min: 2, max: 100 },
  category: { type: 'enum', required: true, values: categories },
  price: { type: 'number', required: true, min: 0.01 },
  weightG: { type: 'integer', required: true, min: 1 },
  isVegetarian: { type: 'boolean' },
  available: { type: 'boolean' }
};

function validateValue(key, rawValue, rule) {
  if (rule.type === 'boolean') {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
      if (rule.required) {
        return { error: `${key} is required` };
      }
      return { value: false };
    }

    if (rawValue === true || rawValue === 'true' || rawValue === 'on' || rawValue === '1') {
      return { value: true };
    }

    if (rawValue === false || rawValue === 'false' || rawValue === '0') {
      return { value: false };
    }

    return { error: `${key} must be a boolean` };
  }

  const text = String(rawValue ?? '').trim();

  if (rule.type === 'string') {
    if (rule.required && text === '') {
      return { error: `${key} is required` };
    }

    if (text !== '' && rule.min !== undefined && text.length < rule.min) {
      return { error: `${key} must be at least ${rule.min} characters` };
    }

    if (text !== '' && rule.max !== undefined && text.length > rule.max) {
      return { error: `${key} must be at most ${rule.max} characters` };
    }

    return { value: text };
  }

  if (rule.type === 'enum') {
    if (rule.required && text === '') {
      return { error: `${key} is required` };
    }

    if (!rule.values.includes(text)) {
      return { error: `${key} must be one of: ${rule.values.join(', ')}` };
    }

    return { value: text };
  }

  if (rule.type === 'number' || rule.type === 'integer') {
    if (rule.required && text === '') {
      return { error: `${key} is required` };
    }

    if (text === '') {
      return { value: undefined };
    }

    const number = Number(text);

    if (!Number.isFinite(number)) {
      return { error: `${key} must be a number` };
    }

    if (rule.type === 'integer' && !Number.isInteger(number)) {
      return { error: `${key} must be an integer` };
    }

    if (rule.min !== undefined && number < rule.min) {
      return { error: `${key} must be greater than or equal to ${rule.min}` };
    }

    if (rule.max !== undefined && number > rule.max) {
      return { error: `${key} must be less than or equal to ${rule.max}` };
    }

    return { value: number };
  }

  return { error: `${key} has unsupported type` };
}

function validate(schema) {
  return (req, res, next) => {
    const values = {};
    const errors = {};
    const body = req.body || {};

    for (const key of Object.keys(schema)) {
      const result = validateValue(key, body[key], schema[key]);

      if (result.error) {
        errors[key] = result.error;
      } else {
        values[key] = result.value;
      }
    }

    req.validated = values;
    req.validationErrors = errors;

    next();
  };
}

module.exports = { validate, menuItemSchema, categories };