// Minimal JSON-Schema validator for the registry test (avoids adding ajv as a dependency).
// Supports the subset of draft-07 used by resources/curriculum-registry.schema.json.

function resolveRef(ref, root) {
  if (!ref.startsWith('#/')) throw new Error(`unsupported $ref ${ref}`);
  let node = root;
  for (const part of ref.slice(2).split('/')) {
    node = node[part];
    if (node === undefined) throw new Error(`unresolvable $ref ${ref}`);
  }
  return node;
}

function checkType(type, data) {
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => {
    switch (t) {
      case 'string': return typeof data === 'string';
      case 'number': return typeof data === 'number';
      case 'integer': return typeof data === 'number' && Number.isInteger(data);
      case 'boolean': return typeof data === 'boolean';
      case 'array': return Array.isArray(data);
      case 'object': return typeof data === 'object' && data !== null && !Array.isArray(data);
      case 'null': return data === null;
      default: return true;
    }
  });
}

function validateNode(schema, data, root, path, errors) {
  if (schema.$ref) schema = resolveRef(schema.$ref, root);
  if (schema.enum && !schema.enum.some((e) => e === data)) {
    errors.push({ message: `must be one of ${schema.enum.join(', ')}`, path });
    return;
  }
  if (schema.const !== undefined && schema.const !== data) {
    errors.push({ message: `must equal ${schema.const}`, path });
    return;
  }
  if (schema.type !== undefined && !checkType(schema.type, data)) {
    errors.push({ message: `expected type ${schema.type}, got ${Array.isArray(data) ? 'array' : typeof data}`, path });
    return;
  }
  if (typeof data === 'string') {
    if (schema.minLength !== undefined && data.length < schema.minLength)
      errors.push({ message: `shorter than minLength ${schema.minLength}`, path });
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(data))
      errors.push({ message: `does not match pattern ${schema.pattern}`, path });
    if (schema.format === 'date' && !/^\d{4}-\d{2}-\d{2}/.test(data))
      errors.push({ message: 'not a date', path });
    if (schema.format === 'uri' && !/^https?:\/\//.test(data))
      errors.push({ message: 'not a uri', path });
  }
  if (Array.isArray(data)) {
    if (schema.minItems !== undefined && data.length < schema.minItems)
      errors.push({ message: `fewer than minItems ${schema.minItems}`, path });
    if (schema.items) data.forEach((item, i) => validateNode(schema.items, item, root, `${path}[${i}]`, errors));
  }
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    for (const req of schema.required ?? []) {
      if (!(req in data)) errors.push({ message: `missing required property "${req}"`, path });
    }
    for (const [key, sub] of Object.entries(schema.properties ?? {})) {
      if (key in data) validateNode(sub, data[key], root, `${path}.${key}`, errors);
    }
  }
}

export default class AjvLite {
  errors = null;
  constructor(opts = {}) { this.opts = opts; }
  compile(schema) {
    return (data) => {
      const errors = [];
      validateNode(schema, data, schema, '$', errors);
      this.errors = errors.length ? errors : null;
      return errors.length === 0;
    };
  }
}
