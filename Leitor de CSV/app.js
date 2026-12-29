'use strict';

const state = {
  headers: [],
  rows: [],
  types: [],
  delimiter: ',',
  filters: [],
  query: '',
  sortIndex: -1,
  sortDirection: 1,
  page: 1,
  pageSize: 25,
  productIndex: -1,
  productFilter: '*',
  quantityIndex: -1,
  profitIndex: -1,
  revenueIndex: -1,
  titleIndex: -1,
  fileName: '',
  stagedProducts: [],
  products: []
};

const ui = {
  chooseFile: document.querySelector('#choose-file'),
  chooseFileLabel: document.querySelector('#choose-file-label'),
  dropChooseFile: document.querySelector('#drop-choose-file'),
  fileInput: document.querySelector('#file-input'),
  uploadCard: document.querySelector('#upload-card'),
  emptyNote: document.querySelector('#empty-note'),
  dashboard: document.querySelector('#dashboard'),
  fileName: document.querySelector('#file-name'),
  datasetDetail: document.querySelector('#dataset-detail'),
  metricsGrid: document.querySelector('#metrics-grid'),
  productSelect: document.querySelector('#product-select'),
  productSearch: document.querySelector('#product-search'),
  productResults: document.querySelector('#product-results'),
  productFocusStatus: document.querySelector('#product-focus-status'),
  storeProduct: document.querySelector('#store-product'),
  savedCount: document.querySelector('#saved-count'),
  savedEmpty: document.querySelector('#saved-empty'),
  savedTableWrap: document.querySelector('#saved-table-wrap'),
  savedTableBody: document.querySelector('#saved-table-body'),
  clearSaved: document.querySelector('#clear-saved'),
  exportSaved: document.querySelector('#export-saved'),
  savedExportMenu: document.querySelector('#saved-export-menu'),
  savedExportOptions: document.querySelector('#saved-export-options'),
  exportSavedCsv: document.querySelector('#export-saved-csv'),
  exportSavedXlsx: document.querySelector('#export-saved-xlsx'),
  globalSearch: document.querySelector('#global-search'),
  filterForm: document.querySelector('#filter-form'),
  filterColumn: document.querySelector('#filter-column'),
  filterOperator: document.querySelector('#filter-operator'),
  filterValue: document.querySelector('#filter-value'),
  activeFilters: document.querySelector('#active-filters'),
  clearFilters: document.querySelector('#clear-filters'),
  tableHead: document.querySelector('#table-head'),
  tableBody: document.querySelector('#table-body'),
  table: document.querySelector('#data-table'),
  tableScroll: document.querySelector('#table-scroll'),
  tableSubtitle: document.querySelector('#table-subtitle'),
  noResults: document.querySelector('#no-results'),
  exportCsv: document.querySelector('#export-csv'),
  pageSize: document.querySelector('#page-size'),
  pageSummary: document.querySelector('#page-summary'),
  pageNumber: document.querySelector('#page-number'),
  previousPage: document.querySelector('#previous-page'),
  nextPage: document.querySelector('#next-page'),
  replaceFile: document.querySelector('#replace-file'),
  notice: document.querySelector('#notice'),
  themeToggle: document.querySelector('#theme-toggle'),
  themeMenuButton: document.querySelector('#theme-menu-button'),
  themePalette: document.querySelector('#theme-palette'),
  themeOptions: document.querySelector('#theme-options')
};

let noticeTimer;
let searchTimer;

const accentThemes = [
  { id: 'blue', name: 'Azul', base: '#4b65d5', dark: '#364fbd', soft: '#eef1ff', darkSoft: '#29365d' },
  { id: 'indigo', name: 'Índigo', base: '#4f46e5', dark: '#3730a3', soft: '#eef2ff', darkSoft: '#312e67' },
  { id: 'violet', name: 'Violeta', base: '#7c3aed', dark: '#5b21b6', soft: '#f3e8ff', darkSoft: '#44246b' },
  { id: 'purple', name: 'Roxo', base: '#9333ea', dark: '#6b21a8', soft: '#f5e8ff', darkSoft: '#512268' },
  { id: 'magenta', name: 'Magenta', base: '#c026d3', dark: '#86198f', soft: '#fae8ff', darkSoft: '#61206b' },
  { id: 'pink', name: 'Rosa', base: '#db2777', dark: '#9d174d', soft: '#fce7f3', darkSoft: '#672342' },
  { id: 'red', name: 'Vermelho', base: '#dc2626', dark: '#991b1b', soft: '#fee2e2', darkSoft: '#602828' },
  { id: 'coral', name: 'Coral', base: '#ea580c', dark: '#9a3412', soft: '#ffedd5', darkSoft: '#623822' },
  { id: 'orange', name: 'Laranja', base: '#f97316', dark: '#c2410c', soft: '#ffedd5', darkSoft: '#683821' },
  { id: 'amber', name: 'Âmbar', base: '#d97706', dark: '#92400e', soft: '#fef3c7', darkSoft: '#674721' },
  { id: 'yellow', name: 'Amarelo', base: '#ca8a04', dark: '#854d0e', soft: '#fef9c3', darkSoft: '#64491f' },
  { id: 'lime', name: 'Lima', base: '#65a30d', dark: '#3f6212', soft: '#ecfccb', darkSoft: '#3d5428' },
  { id: 'green', name: 'Verde', base: '#16a34a', dark: '#166534', soft: '#dcfce7', darkSoft: '#28543a' },
  { id: 'emerald', name: 'Esmeralda', base: '#059669', dark: '#047857', soft: '#d1fae5', darkSoft: '#235847' },
  { id: 'teal', name: 'Turquesa', base: '#0d9488', dark: '#115e59', soft: '#ccfbf1', darkSoft: '#24534f' },
  { id: 'cyan', name: 'Ciano', base: '#0891b2', dark: '#155e75', soft: '#cffafe', darkSoft: '#285262' }
];

function showNotice(message, isError = false) {
  window.clearTimeout(noticeTimer);
  ui.notice.textContent = message;
  ui.notice.classList.toggle('error', isError);
  ui.notice.classList.remove('hidden');
  noticeTimer = window.setTimeout(() => ui.notice.classList.add('hidden'), 4300);
}

function openFilePicker() {
  ui.fileInput.click();
}

function detectDelimiter(text) {
  const candidates = [',', ';', '\t', '|'];
  const counts = new Map(candidates.map((delimiter) => [delimiter, 0]));
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') i += 1;
      else inQuotes = !inQuotes;
    } else if (!inQuotes && (char === '\n' || char === '\r')) {
      break;
    } else if (!inQuotes && counts.has(char)) {
      counts.set(char, counts.get(char) + 1);
    }
  }
  return candidates.reduce((best, candidate) => counts.get(candidate) > counts.get(best) ? candidate : best, ',');
}

function parseCsv(text, delimiter) {
  const records = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      records.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    records.push(row);
  }
  return records.filter((record) => record.some((value) => String(value).trim() !== ''));
}

function uniqueHeaders(rawHeaders) {
  const seen = new Map();
  return rawHeaders.map((rawHeader, index) => {
    const base = String(rawHeader ?? '').trim() || `Coluna ${index + 1}`;
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base} (${count})`;
  });
}

function parseNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  let text = String(value ?? '').trim();
  if (!text) return null;
  let negative = false;
  if (/^\(.*\)$/.test(text)) {
    negative = true;
    text = text.slice(1, -1);
  }
  text = text.replace(/[\s\u00a0]/g, '').replace(/[^0-9,\.\-+]/g, '');
  if (!text || !/[0-9]/.test(text)) return null;
  const commaIndex = text.lastIndexOf(',');
  const dotIndex = text.lastIndexOf('.');
  if (commaIndex >= 0 && dotIndex >= 0) {
    if (commaIndex > dotIndex) text = text.replace(/\./g, '').replace(',', '.');
    else text = text.replace(/,/g, '');
  } else if (commaIndex >= 0) {
    const commaCount = (text.match(/,/g) || []).length;
    const decimals = text.length - commaIndex - 1;
    if (commaCount === 1 && decimals > 0 && decimals <= 2) text = text.replace(',', '.');
    else text = text.replace(/,/g, '');
  } else if ((text.match(/\./g) || []).length > 1 && /^[-+]?\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, '');
  } else if (/^[-+]?\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, '');
  }
  const number = Number(text);
  if (!Number.isFinite(number)) return null;
  return negative ? -Math.abs(number) : number;
}

function parseDate(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  if (/^\d+$/.test(text)) return null;
  let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/);
  if (match) {
    const [, yearText, monthText, dayText] = match;
    return checkedDate(Number(yearText), Number(monthText), Number(dayText));
  }
  match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[T\s].*)?$/);
  if (match) {
    const [, dayText, monthText, yearRaw] = match;
    let year = Number(yearRaw);
    if (yearRaw.length === 2) year += year >= 70 ? 1900 : 2000;
    return checkedDate(year, Number(monthText), Number(dayText));
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function checkedDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.getTime();
}

function inferColumnType(index, rows) {
  const values = rows.map((row) => row[index]).filter((value) => String(value ?? '').trim() !== '');
  if (!values.length) return 'text';
  const dates = values.filter((value) => parseDate(value) !== null).length;
  if (dates / values.length >= 0.82) return 'date';
  const numbers = values.filter((value) => parseNumber(value) !== null).length;
  return numbers / values.length >= 0.88 ? 'number' : 'text';
}

function normalizedHeader(header) {
  return String(header).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function findProductColumn(headers) {
  const normalized = headers.map(normalizedHeader);
  const exactSku = normalized.findIndex((header) => /(^| )(sku|codigo sku)( |$)/.test(header));
  if (exactSku >= 0) return exactSku;
  const skuPart = normalized.findIndex((header) => header.includes('sku'));
  if (skuPart >= 0) return skuPart;
  const productId = normalized.findIndex((header) => /(id|codigo|code).*(produto|product|item)|(produto|product|item).*(id|codigo|code)/.test(header));
  if (productId >= 0) return productId;
  return normalized.findIndex((header) => /(^| )(produto|product|item|anuncio|listing)( |$)/.test(header));
}

function findHeaderIndex(headers, patterns) {
  const normalized = headers.map(normalizedHeader);
  for (const pattern of patterns) {
    const index = normalized.findIndex((header) => pattern.test(header));
    if (index >= 0) return index;
  }
  return -1;
}

async function importFile(file) {
  if (!file) return;
  if (!/\.csv$/i.test(file.name) && file.type && !/csv|text\/plain/i.test(file.type)) {
    showNotice('Escolha um arquivo CSV para importar.', true);
    return;
  }
  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const hasUtf16LeBom = bytes[0] === 0xff && bytes[1] === 0xfe;
    const hasUtf16BeBom = bytes[0] === 0xfe && bytes[1] === 0xff;
    let text;
    if (hasUtf16LeBom) text = new TextDecoder('utf-16le').decode(buffer);
    else if (hasUtf16BeBom) text = new TextDecoder('utf-16be').decode(buffer);
    else {
      text = new TextDecoder('utf-8').decode(buffer);
      if (text.includes('\ufffd')) text = new TextDecoder('windows-1252').decode(buffer);
    }
    text = text.replace(/^\ufeff/, '');
    const delimiter = detectDelimiter(text);
    const records = parseCsv(text, delimiter);
    if (records.length < 2) {
      showNotice('O arquivo precisa ter uma linha de cabeçalho e pelo menos uma linha de dados.', true);
      return;
    }

    const headers = uniqueHeaders(records[0]);
    const rows = records.slice(1).map((record) => headers.map((_, index) => record[index] ?? ''));
    if (!rows.length) {
      showNotice('Não encontrei linhas de dados nesse arquivo.', true);
      return;
    }

    state.headers = headers;
    state.rows = rows;
    state.types = headers.map((_, index) => inferColumnType(index, rows));
    state.delimiter = delimiter;
    state.filters = [];
    state.query = '';
    state.sortIndex = -1;
    state.sortDirection = 1;
    state.page = 1;
    state.pageSize = 25;
    state.fileName = file.name;
    state.productIndex = findProductColumn(headers);
    state.productFilter = '*';
    state.quantityIndex = findHeaderIndex(headers, [/^(qtd|quantidade|unidades?)( |$)/]);
    state.profitIndex = findHeaderIndex(headers, [/lucro/]);
    state.revenueIndex = findHeaderIndex(headers, [/^(vr|valor) venda$/, /venda bruta/, /faturamento/, /receita/]);
    state.titleIndex = findHeaderIndex(headers, [/^(titulo|title)$/, /nome.*produto/, /^produto$/]);

    ui.fileName.textContent = file.name;
    ui.datasetDetail.textContent = `${formatCount(rows.length)} registros · ${headers.length} colunas`;
    ui.globalSearch.value = '';
    ui.pageSize.value = '25';
    ui.chooseFileLabel.textContent = 'Importar outro CSV';
    ui.uploadCard.classList.add('hidden');
    ui.emptyNote.classList.add('hidden');
    ui.dashboard.classList.remove('hidden');
    populateColumnControls();
    populateProductOptions();
    renderActiveFilters();
    renderResults();
    ui.dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    showNotice(`Não foi possível abrir esse arquivo. ${error.message || 'Confira se ele está salvo como CSV.'}`, true);
  } finally {
    ui.fileInput.value = '';
  }
}

function populateColumnControls() {
  ui.filterColumn.replaceChildren();
  state.headers.forEach((header, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = header;
    ui.filterColumn.append(option);
  });
  updateOperatorOptions();
}

function populateProductOptions() {
  ui.productSelect.replaceChildren();
  ui.productSearch.value = '';
  const allOption = document.createElement('option');
  allOption.value = '*';
  allOption.textContent = state.productIndex >= 0 ? 'Todos os SKUs' : 'Todos os registros';
  ui.productSelect.append(allOption);

  if (state.productIndex < 0) {
    ui.productSelect.disabled = true;
    ui.productSearch.disabled = true;
    ui.storeProduct.disabled = true;
    ui.productSearch.placeholder = 'Coluna de produto não identificada';
    return;
  }

  const products = new Map();
  state.rows.forEach((row) => {
    const sku = String(row[state.productIndex] ?? '').trim();
    if (!sku || products.has(sku)) return;
    const title = state.titleIndex >= 0 ? String(row[state.titleIndex] ?? '').trim() : '';
    products.set(sku, title);
  });
  state.products = [...products.entries()]
    .sort(([left], [right]) => left.localeCompare(right, 'pt-BR', { numeric: true, sensitivity: 'base' }));
  state.products.forEach(([sku, title]) => {
    const option = document.createElement('option');
    option.value = sku;
    option.textContent = title ? `${sku} · ${title}` : sku;
    ui.productSelect.append(option);
  });
  ui.productSelect.disabled = false;
  ui.productSearch.disabled = false;
  ui.productSelect.value = state.productFilter;
  if (state.productFilter === '*') ui.productSearch.value = '';
  else {
    const selected = state.products.find(([sku]) => sku === state.productFilter);
    ui.productSearch.value = selected ? (selected[1] ? `${selected[0]} · ${selected[1]}` : selected[0]) : state.productFilter;
  }
}

function renderProductResults(query = '') {
  if (state.productIndex < 0) return;
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
  const matches = state.products.filter(([sku, title]) =>
    !normalizedQuery || `${sku} ${title}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
  ).slice(0, 8);
  ui.productResults.replaceChildren();

  if (!normalizedQuery) {
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'product-result';
    all.textContent = 'Todos os SKUs';
    all.addEventListener('click', () => selectProduct('*', ''));
    ui.productResults.append(all);
  }

  matches.forEach(([sku, title]) => {
    const result = document.createElement('button');
    result.type = 'button';
    result.className = 'product-result';
    result.innerHTML = `<strong>${escapeHtml(sku)}</strong>${title ? `<span>${escapeHtml(title)}</span>` : ''}`;
    result.addEventListener('click', () => selectProduct(sku, title ? `${sku} · ${title}` : sku));
    ui.productResults.append(result);
  });
  if (normalizedQuery && !matches.length) {
    const empty = document.createElement('div');
    empty.className = 'product-results-empty';
    empty.textContent = 'Nenhum produto próximo encontrado.';
    ui.productResults.append(empty);
  }
  ui.productResults.classList.remove('hidden');
  ui.productSearch.setAttribute('aria-expanded', 'true');
}

function selectProduct(sku, label) {
  state.productFilter = sku;
  ui.productSelect.value = sku;
  ui.productSearch.value = label;
  ui.productResults.classList.add('hidden');
  ui.productSearch.setAttribute('aria-expanded', 'false');
  state.page = 1;
  renderResults();
}

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value;
  return element.innerHTML;
}

function updateOperatorOptions() {
  const index = Number(ui.filterColumn.value || 0);
  const type = state.types[index] || 'text';
  const options = type === 'number'
    ? [['eq', 'é igual a'], ['gt', 'é maior que'], ['lt', 'é menor que'], ['between', 'está entre'], ['empty', 'está vazio'], ['notEmpty', 'não está vazio']]
    : type === 'date'
      ? [['eq', 'é nesta data'], ['before', 'é antes de'], ['after', 'é depois de'], ['between', 'está entre'], ['empty', 'está vazio'], ['notEmpty', 'não está vazio']]
      : [['contains', 'contém'], ['eq', 'é igual a'], ['starts', 'começa com'], ['ends', 'termina com'], ['empty', 'está vazio'], ['notEmpty', 'não está vazio']];
  ui.filterOperator.replaceChildren();
  options.forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    ui.filterOperator.append(option);
  });
  renderValueEditor();
}

function renderValueEditor() {
  const type = state.types[Number(ui.filterColumn.value || 0)] || 'text';
  const operator = ui.filterOperator.value;
  ui.filterValue.replaceChildren();
  if (operator === 'empty' || operator === 'notEmpty') return;
  const inputType = type === 'date' ? 'date' : type === 'number' ? 'number' : 'text';
  const first = createValueInput(inputType, 'Valor');
  ui.filterValue.append(first);
  if (operator === 'between') {
    first.setAttribute('aria-label', 'Valor inicial');
    first.placeholder = 'De';
    const second = createValueInput(inputType, 'Até');
    second.setAttribute('aria-label', 'Valor final');
    ui.filterValue.append(second);
  }
}

function createValueInput(type, placeholder) {
  const input = document.createElement('input');
  input.className = 'filter-input';
  input.type = type === 'number' ? 'text' : type;
  input.placeholder = type === 'number' ? 'Ex.: 125,50' : placeholder;
  input.autocomplete = 'off';
  if (type === 'number') input.inputMode = 'decimal';
  return input;
}

function matchesFilter(row, filter) {
  const raw = row[filter.index] ?? '';
  const value = String(raw).trim();
  if (filter.operator === 'empty') return value === '';
  if (filter.operator === 'notEmpty') return value !== '';
  if (!value) return false;

  if (filter.type === 'number') {
    const actual = parseNumber(value);
    const target = parseNumber(filter.value);
    if (actual === null || target === null) return false;
    if (filter.operator === 'eq') return actual === target;
    if (filter.operator === 'gt') return actual > target;
    if (filter.operator === 'lt') return actual < target;
    if (filter.operator === 'between') {
      const second = parseNumber(filter.value2);
      return second !== null && actual >= Math.min(target, second) && actual <= Math.max(target, second);
    }
    return true;
  }
  if (filter.type === 'date') {
    const actual = parseDate(value);
    const target = parseDate(filter.value);
    if (actual === null || target === null) return false;
    if (filter.operator === 'eq') return actual === target;
    if (filter.operator === 'before') return actual < target;
    if (filter.operator === 'after') return actual > target;
    if (filter.operator === 'between') {
      const second = parseDate(filter.value2);
      return second !== null && actual >= Math.min(target, second) && actual <= Math.max(target, second);
    }
    return true;
  }

  const actual = value.toLocaleLowerCase('pt-BR');
  const target = String(filter.value).trim().toLocaleLowerCase('pt-BR');
  if (filter.operator === 'contains') return actual.includes(target);
  if (filter.operator === 'eq') return actual === target;
  if (filter.operator === 'starts') return actual.startsWith(target);
  if (filter.operator === 'ends') return actual.endsWith(target);
  return true;
}

function getFilteredRows() {
  const query = state.query.trim().toLocaleLowerCase('pt-BR');
  const matching = [];
  state.rows.forEach((row, index) => {
    if (state.productIndex >= 0 && state.productFilter !== '*' && String(row[state.productIndex] ?? '').trim() !== state.productFilter) return;
    if (query && !row.some((value) => String(value).toLocaleLowerCase('pt-BR').includes(query))) return;
    if (!state.filters.every((filter) => matchesFilter(row, filter))) return;
    matching.push({ row, index });
  });
  if (state.sortIndex >= 0) {
    const sortIndex = state.sortIndex;
    const type = state.types[sortIndex];
    matching.sort((a, b) => {
      const leftText = String(a.row[sortIndex] ?? '').trim();
      const rightText = String(b.row[sortIndex] ?? '').trim();
      let compare = 0;
      if (type === 'number') compare = (parseNumber(leftText) ?? Number.NEGATIVE_INFINITY) - (parseNumber(rightText) ?? Number.NEGATIVE_INFINITY);
      else if (type === 'date') compare = (parseDate(leftText) ?? Number.NEGATIVE_INFINITY) - (parseDate(rightText) ?? Number.NEGATIVE_INFINITY);
      else compare = leftText.localeCompare(rightText, 'pt-BR', { numeric: true, sensitivity: 'base' });
      return compare ? compare * state.sortDirection : a.index - b.index;
    });
  }
  return matching;
}

function renderResults() {
  const matching = getFilteredRows();
  renderMetrics(matching);
  renderTable(matching);
  renderProductStatus(matching);
  renderSavedProducts();
}

function renderMetrics(matching) {
  ui.metricsGrid.replaceChildren();
  const quantity = sumColumn(matching, state.quantityIndex);
  const revenue = sumColumn(matching, state.revenueIndex);
  const profit = sumColumn(matching, state.profitIndex);
  const margin = revenue !== null && profit !== null && revenue !== 0 ? (profit / revenue) * 100 : null;
  const productLabel = state.productFilter === '*'
    ? `${formatCount(matching.length)} registros considerados`
    : `SKU ${state.productFilter}`;

  ui.metricsGrid.append(createMetricCard(
    'Unidades vendidas',
    quantity === null ? '—' : formatNumber(quantity),
    state.quantityIndex >= 0 ? productLabel : 'coluna de quantidade não identificada',
    '↗', '#eff1ff', '#536bd2'
  ));
  ui.metricsGrid.append(createMetricCard(
    'Lucro total',
    profit === null ? '—' : formatCurrency(profit),
    state.profitIndex >= 0 ? 'soma do lucro dos registros' : 'coluna de lucro não identificada',
    'R$', '#eaf7f2', '#2d8b68'
  ));
  ui.metricsGrid.append(createMetricCard(
    'Venda bruta',
    revenue === null ? '—' : formatCurrency(revenue),
    state.revenueIndex >= 0 ? 'soma do valor de venda' : 'coluna de venda não identificada',
    '∑', '#fff5e7', '#ba8440'
  ));
  ui.metricsGrid.append(createMetricCard(
    'Margem ponderada',
    margin === null ? '—' : `${formatNumber(margin)}%`,
    'lucro total ÷ venda bruta',
    '%', '#f2edff', '#7960bd'
  ));
}

function sumColumn(matching, index) {
  if (index < 0) return null;
  return matching.reduce((total, { row }) => total + (parseNumber(row[index]) ?? 0), 0);
}

function createMetricCard(label, value, subtitle, symbol, wash, color) {
  const card = document.createElement('article');
  card.className = 'metric-card';
  card.style.setProperty('--metric-wash', wash);
  card.style.setProperty('--metric-color', color);
  const top = document.createElement('div');
  top.className = 'metric-top';
  const icon = document.createElement('span');
  icon.className = 'metric-symbol';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = symbol;
  top.append(icon, document.createTextNode(label));
  const metricValue = document.createElement('div');
  metricValue.className = 'metric-value';
  metricValue.textContent = value;
  const metricSubtitle = document.createElement('div');
  metricSubtitle.className = 'metric-subtitle';
  metricSubtitle.textContent = subtitle;
  card.append(top, metricValue, metricSubtitle);
  return card;
}

function renderProductStatus(matching) {
  const canStore = state.productIndex >= 0 && state.productFilter !== '*' && matching.length > 0;
  ui.storeProduct.disabled = !canStore;
  if (state.productIndex < 0) {
    ui.productFocusStatus.textContent = 'Este arquivo não tem uma coluna de SKU ou produto identificável.';
  } else if (state.productFilter === '*') {
    ui.productFocusStatus.textContent = 'Escolha um SKU para guardar o resumo individual. Os filtros e a busca também refinam os números exibidos.';
  } else if (!matching.length) {
    ui.productFocusStatus.textContent = `Nenhum registro do SKU ${state.productFilter} corresponde aos filtros atuais.`;
  } else {
    ui.productFocusStatus.textContent = `Resumo de ${formatCount(matching.length)} registros para SKU ${state.productFilter}. Os filtros e a busca atuais são considerados.`;
  }
}

function captureSelectedProduct() {
  const matching = getFilteredRows();
  if (state.productIndex < 0 || state.productFilter === '*' || !matching.length) {
    showNotice('Escolha um SKU com registros para guardar o resumo.', true);
    return;
  }

  const revenue = sumColumn(matching, state.revenueIndex);
  const profit = sumColumn(matching, state.profitIndex);
  const firstRow = matching[0].row;
  const title = state.titleIndex >= 0 ? String(firstRow[state.titleIndex] ?? '').trim() : '';
  state.stagedProducts.push({
    capturedAt: new Date().toLocaleString('pt-BR'),
    fileName: state.fileName,
    sku: state.productFilter,
    product: title || state.productFilter,
    quantity: sumColumn(matching, state.quantityIndex),
    records: matching.length,
    revenue,
    profit,
    margin: revenue !== null && profit !== null && revenue !== 0 ? (profit / revenue) * 100 : null
  });
  renderSavedProducts();
  showNotice(`Resumo do SKU ${state.productFilter} guardado. Você pode guardar outra captura desse SKU.`);
}

function renderSavedProducts() {
  const captures = state.stagedProducts;
  ui.savedCount.textContent = formatCount(captures.length);
  ui.savedEmpty.classList.toggle('hidden', captures.length > 0);
  ui.savedTableWrap.classList.toggle('hidden', captures.length === 0);
  ui.exportSaved.disabled = captures.length === 0;
  ui.exportSavedCsv.disabled = captures.length === 0;
  ui.exportSavedXlsx.disabled = captures.length === 0;
  if (!captures.length) closeSavedExportMenu();
  ui.clearSaved.disabled = captures.length === 0;
  ui.savedTableBody.replaceChildren();

  captures.forEach((capture, index) => {
    const row = document.createElement('tr');
    const values = [
      index + 1,
      capture.capturedAt,
      capture.sku,
      capture.product,
      capture.quantity === null ? '—' : formatNumber(capture.quantity),
      capture.revenue === null ? '—' : formatCurrency(capture.revenue),
      capture.profit === null ? '—' : formatCurrency(capture.profit),
      capture.margin === null ? '—' : `${formatNumber(capture.margin)}%`
    ];
    values.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });
    const actionCell = document.createElement('td');
    const remove = document.createElement('button');
    remove.className = 'remove-capture';
    remove.type = 'button';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover captura ${index + 1} do SKU ${capture.sku}`);
    remove.addEventListener('click', () => {
      state.stagedProducts.splice(index, 1);
      renderSavedProducts();
    });
    actionCell.append(remove);
    row.append(actionCell);
    ui.savedTableBody.append(row);
  });
}

function renderTable(matching) {
  const totalPages = Math.max(1, Math.ceil(matching.length / state.pageSize));
  state.page = Math.min(Math.max(1, state.page), totalPages);
  const start = (state.page - 1) * state.pageSize;
  const pageRows = matching.slice(start, start + state.pageSize);

  ui.tableHead.replaceChildren();
  const headerRow = document.createElement('tr');
  state.headers.forEach((header, index) => {
    const cell = document.createElement('th');
    cell.scope = 'col';
    const button = document.createElement('button');
    button.className = 'sort-button';
    button.type = 'button';
    button.title = `Ordenar por ${header}`;
    button.append(document.createTextNode(header));
    const indicator = document.createElement('span');
    indicator.className = 'sort-indicator';
    indicator.textContent = state.sortIndex === index ? (state.sortDirection === 1 ? '↑' : '↓') : '↕';
    button.append(indicator);
    button.addEventListener('click', () => {
      if (state.sortIndex === index) state.sortDirection *= -1;
      else {
        state.sortIndex = index;
        state.sortDirection = 1;
      }
      state.page = 1;
      renderResults();
    });
    cell.append(button);
    headerRow.append(cell);
  });
  ui.tableHead.append(headerRow);

  ui.tableBody.replaceChildren();
  pageRows.forEach(({ row }) => {
    const tableRow = document.createElement('tr');
    state.headers.forEach((_, index) => {
      const cell = document.createElement('td');
      const value = String(row[index] ?? '');
      cell.textContent = value;
      if (value) cell.title = value;
      tableRow.append(cell);
    });
    ui.tableBody.append(tableRow);
  });

  const hasResults = matching.length > 0;
  ui.table.classList.toggle('hidden', !hasResults);
  ui.noResults.classList.toggle('hidden', hasResults);
  ui.tableSubtitle.textContent = hasResults
    ? `${formatCount(matching.length)} ${matching.length === 1 ? 'registro encontrado' : 'registros encontrados'}`
    : 'Ajuste os filtros para ver os dados.';
  ui.pageSummary.textContent = hasResults ? `Mostrando ${formatCount(start + 1)}–${formatCount(Math.min(start + pageRows.length, matching.length))} de ${formatCount(matching.length)}` : 'Nenhum registro para mostrar';
  ui.pageNumber.textContent = `${state.page} / ${totalPages}`;
  ui.previousPage.disabled = state.page <= 1 || !hasResults;
  ui.nextPage.disabled = state.page >= totalPages || !hasResults;
}

function renderActiveFilters() {
  ui.activeFilters.replaceChildren();
  state.filters.forEach((filter) => {
    const chip = document.createElement('span');
    chip.className = 'filter-chip';
    const description = document.createElement('span');
    const opLabel = {
      contains: 'contém', eq: 'é', starts: 'começa com', ends: 'termina com',
      gt: '>', lt: '<', between: 'entre', before: 'antes de', after: 'depois de', empty: 'está vazio', notEmpty: 'não está vazio'
    }[filter.operator];
    const values = filter.operator === 'between' ? `${filter.value} e ${filter.value2}` : filter.value;
    description.textContent = `${state.headers[filter.index]} ${opLabel}${values ? ` ${values}` : ''}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remover filtro ${description.textContent}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      state.filters = state.filters.filter((item) => item.id !== filter.id);
      state.page = 1;
      renderActiveFilters();
      renderResults();
    });
    chip.append(description, remove);
    ui.activeFilters.append(chip);
  });
}

function addFilter(event) {
  event.preventDefault();
  if (!state.headers.length) return;
  const index = Number(ui.filterColumn.value);
  const operator = ui.filterOperator.value;
  const type = state.types[index];
  const inputs = [...ui.filterValue.querySelectorAll('input')];
  const value = inputs[0]?.value ?? '';
  const value2 = inputs[1]?.value ?? '';
  if (operator !== 'empty' && operator !== 'notEmpty' && !value) {
    showNotice('Preencha o valor do filtro para continuar.', true);
    inputs[0]?.focus();
    return;
  }
  if (type === 'number' && operator !== 'empty' && operator !== 'notEmpty' && parseNumber(value) === null) {
    showNotice('Digite um número válido, como 125,50.', true);
    inputs[0]?.focus();
    return;
  }
  if (operator === 'between' && !value2) {
    showNotice('Preencha os dois valores para usar o intervalo.', true);
    inputs[1]?.focus();
    return;
  }
  if (type === 'number' && operator === 'between' && parseNumber(value2) === null) {
    showNotice('Digite um segundo número válido para o intervalo.', true);
    inputs[1]?.focus();
    return;
  }
  state.filters.push({ id: Date.now() + Math.random(), index, operator, type, value, value2 });
  state.page = 1;
  renderActiveFilters();
  renderResults();
  if (inputs.length) inputs.forEach((input) => { input.value = ''; });
}

function exportFilteredCsv() {
  const matching = getFilteredRows();
  if (!matching.length) {
    showNotice('Não há linhas para exportar com os filtros atuais.', true);
    return;
  }
  const records = [state.headers, ...matching.map(({ row }) => row)];
  const delimiter = state.delimiter;
  downloadCsv(records, `${state.fileName.replace(/\.csv$/i, '') || 'dados'}_filtrado.csv`, delimiter);
  showNotice(`${formatCount(matching.length)} linhas exportadas para CSV.`);
}

function exportSavedProducts() {
  if (!state.stagedProducts.length) {
    showNotice('Guarde ao menos um SKU antes de finalizar a planilha.', true);
    return;
  }
  const { headers, rows } = getSavedProductExportData();
  downloadCsv([headers, ...rows.map((row) => row.map(csvNumberForSavedExport))], 'skus_guardados.csv', ';');
  closeSavedExportMenu();
  ui.exportSaved.focus();
  showNotice(`Planilha CSV criada com ${formatCount(state.stagedProducts.length)} capturas.`);
}

function getSavedProductExportData() {
  const headers = [
    'Captura', 'Data e hora', 'Arquivo de origem', 'SKU', 'Produto', 'Unidades vendidas',
    'Registros de venda', 'Venda bruta (R$)', 'Lucro total (R$)', 'Margem ponderada (%)'
  ];
  const rows = state.stagedProducts.map((capture, index) => [
    index + 1,
    capture.capturedAt,
    capture.fileName,
    capture.sku,
    capture.product,
    capture.quantity,
    capture.records,
    capture.revenue,
    capture.profit,
    capture.margin
  ]);
  return { headers, rows };
}

function csvNumberForSavedExport(value) {
  return typeof value === 'number' ? csvNumber(value) : value;
}

function exportSavedProductsXlsx() {
  if (!state.stagedProducts.length) {
    showNotice('Guarde ao menos um SKU antes de finalizar a planilha.', true);
    return;
  }
  const { headers, rows } = getSavedProductExportData();
  const worksheetRows = [headers, ...rows];
  const worksheetXml = createWorksheetXml(worksheetRows);
  const blob = createXlsxBlob(worksheetXml);
  downloadBlob(blob, 'skus_guardados.xlsx');
  closeSavedExportMenu();
  ui.exportSaved.focus();
  showNotice(`Planilha Excel criada com ${formatCount(state.stagedProducts.length)} capturas.`);
}

function createWorksheetXml(rows) {
  const worksheetRows = rows.map((values, rowIndex) => {
    const rowNumber = rowIndex + 1;
    const cells = values.map((value, columnIndex) => {
      const reference = `${columnName(columnIndex + 1)}${rowNumber}`;
      if (value === null || value === undefined || value === '') return `<c r="${reference}"/>`;
      if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${reference}"><v>${value}</v></c>`;
      const text = escapeXmlText(value);
      return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
    }).join('');
    return `<row r="${rowNumber}">${cells}</row>`;
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<sheetData>${worksheetRows}</sheetData></worksheet>`;
}

function columnName(columnNumber) {
  let name = '';
  let current = columnNumber;
  while (current > 0) {
    const remainder = (current - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    current = Math.floor((current - 1) / 26);
  }
  return name;
}

function escapeXmlText(value) {
  const validText = Array.from(String(value), (character) => {
    const codePoint = character.codePointAt(0);
    const isValid = codePoint === 0x9 || codePoint === 0xa || codePoint === 0xd ||
      (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
      (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
      (codePoint >= 0x10000 && codePoint <= 0x10ffff);
    return isValid ? character : '';
  }).join('');
  return validText.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[character]);
}

function createXlsxBlob(worksheetXml) {
  const files = [
    {
      name: '[Content_Types].xml',
      content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '</Types>'
    },
    {
      name: '_rels/.rels',
      content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>'
    },
    {
      name: 'xl/workbook.xml',
      content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets><sheet name="SKUs guardados" sheetId="1" r:id="rId1"/></sheets></workbook>'
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
        '</Relationships>'
    },
    { name: 'xl/worksheets/sheet1.xml', content: worksheetXml }
  ];
  return createStoredZipBlob(files);
}

function createStoredZipBlob(files) {
  const encoder = new TextEncoder();
  const entries = files.map((file) => {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    return { name, data, crc: calculateCrc32(data) };
  });
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;
  const now = new Date();
  const zipTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const zipDate = ((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

  entries.forEach((entry) => {
    const localHeader = new Uint8Array(30 + entry.name.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, zipTime, true);
    localView.setUint16(12, zipDate, true);
    localView.setUint32(14, entry.crc, true);
    localView.setUint32(18, entry.data.length, true);
    localView.setUint32(22, entry.data.length, true);
    localView.setUint16(26, entry.name.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(entry.name, 30);
    localParts.push(localHeader, entry.data);

    const centralHeader = new Uint8Array(46 + entry.name.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, zipTime, true);
    centralView.setUint16(14, zipDate, true);
    centralView.setUint32(16, entry.crc, true);
    centralView.setUint32(20, entry.data.length, true);
    centralView.setUint32(24, entry.data.length, true);
    centralView.setUint16(28, entry.name.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, localOffset, true);
    centralHeader.set(entry.name, 46);
    centralParts.push(centralHeader);
    localOffset += localHeader.length + entry.data.length;
  });

  const centralSize = centralParts.reduce((size, part) => size + part.length, 0);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);
  return new Blob([...localParts, ...centralParts, endRecord], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

function calculateCrc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function csvNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '';
  return new Intl.NumberFormat('pt-BR', { useGrouping: false, maximumFractionDigits: 2 }).format(Number(value));
}

function downloadCsv(records, fileName, delimiter) {
  const content = records.map((row) => row.map((value) => {
    const text = String(value ?? '');
    return /["\r\n]/.test(text) || text.includes(delimiter) ? `"${text.replace(/"/g, '""')}"` : text;
  }).join(delimiter)).join('\r\n');
  const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, fileName);
}

function downloadBlob(blob, fileName) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function toggleSavedExportMenu() {
  const isExpanded = ui.exportSaved.getAttribute('aria-expanded') === 'true';
  ui.exportSaved.setAttribute('aria-expanded', String(!isExpanded));
  ui.savedExportOptions.classList.toggle('hidden', isExpanded);
}

function closeSavedExportMenu() {
  ui.exportSaved.setAttribute('aria-expanded', 'false');
  ui.savedExportOptions.classList.add('hidden');
}

function formatCount(value) {
  return new Intl.NumberFormat('pt-BR').format(value);
}

function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

ui.chooseFile.addEventListener('click', openFilePicker);
ui.dropChooseFile.addEventListener('click', openFilePicker);
ui.replaceFile.addEventListener('click', openFilePicker);
ui.fileInput.addEventListener('change', (event) => importFile(event.target.files?.[0]));
ui.filterColumn.addEventListener('change', updateOperatorOptions);
ui.filterOperator.addEventListener('change', renderValueEditor);
ui.filterForm.addEventListener('submit', addFilter);
ui.productSearch.addEventListener('input', () => {
  state.productFilter = '*';
  ui.productSelect.value = '*';
  renderProductResults(ui.productSearch.value);
  state.page = 1;
  renderResults();
});
ui.productSearch.addEventListener('focus', () => renderProductResults(ui.productSearch.value));
ui.productSearch.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    ui.productResults.classList.add('hidden');
    ui.productSearch.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.product-search-wrap')) {
    ui.productResults.classList.add('hidden');
    ui.productSearch.setAttribute('aria-expanded', 'false');
  }
});
ui.storeProduct.addEventListener('click', captureSelectedProduct);
ui.clearSaved.addEventListener('click', () => {
  state.stagedProducts = [];
  renderSavedProducts();
});
ui.exportSaved.addEventListener('click', toggleSavedExportMenu);
ui.exportSavedCsv.addEventListener('click', exportSavedProducts);
ui.exportSavedXlsx.addEventListener('click', exportSavedProductsXlsx);
ui.savedExportMenu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSavedExportMenu();
    ui.exportSaved.focus();
    return;
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (ui.exportSaved.getAttribute('aria-expanded') !== 'true') {
      ui.exportSaved.setAttribute('aria-expanded', 'true');
      ui.savedExportOptions.classList.remove('hidden');
      ui.savedExportOptions.querySelector(event.key === 'ArrowDown' ? '[role="menuitem"]:first-child' : '[role="menuitem"]:last-child').focus();
      return;
    }
    const items = [...ui.savedExportOptions.querySelectorAll('[role="menuitem"]')];
    const currentIndex = items.indexOf(document.activeElement);
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = currentIndex < 0 ? (direction > 0 ? 0 : items.length - 1) : (currentIndex + direction + items.length) % items.length;
    items[nextIndex]?.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!ui.savedExportMenu.contains(event.target)) closeSavedExportMenu();
});
ui.clearFilters.addEventListener('click', () => {
  state.filters = [];
  state.query = '';
  state.page = 1;
  state.productFilter = '*';
  ui.productSelect.value = '*';
  ui.productSearch.value = '';
  ui.globalSearch.value = '';
  renderActiveFilters();
  renderResults();
});
ui.globalSearch.addEventListener('input', () => {
  state.query = ui.globalSearch.value;
  state.page = 1;
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(renderResults, 100);
});
ui.exportCsv.addEventListener('click', exportFilteredCsv);
ui.pageSize.addEventListener('change', () => {
  state.pageSize = Number(ui.pageSize.value);
  state.page = 1;
  renderResults();
});
ui.previousPage.addEventListener('click', () => {
  if (state.page > 1) {
    state.page -= 1;
    renderResults();
  }
});
ui.nextPage.addEventListener('click', () => {
  const totalPages = Math.max(1, Math.ceil(getFilteredRows().length / state.pageSize));
  if (state.page < totalPages) {
    state.page += 1;
    renderResults();
  }
});

ui.uploadCard.addEventListener('dragover', (event) => {
  event.preventDefault();
  ui.uploadCard.classList.add('dragging');
});
ui.uploadCard.addEventListener('dragleave', (event) => {
  if (!ui.uploadCard.contains(event.relatedTarget)) ui.uploadCard.classList.remove('dragging');
});
ui.uploadCard.addEventListener('drop', (event) => {
  event.preventDefault();
  ui.uploadCard.classList.remove('dragging');
  importFile(event.dataTransfer?.files?.[0]);
});

document.addEventListener('keydown', (event) => {
  const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
  if (isShortcut && !ui.dashboard.classList.contains('hidden')) {
    event.preventDefault();
    ui.globalSearch.focus();
  }
});

function applyMode(mode) {
  document.documentElement.dataset.theme = mode;
  ui.themeToggle.setAttribute('aria-label', mode === 'dark' ? 'Usar tema claro' : 'Usar tema escuro');
  ui.themeToggle.setAttribute('title', mode === 'dark' ? 'Usar tema claro' : 'Usar tema escuro');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#111827' : '#f5f7fb');
  applyAccent(document.documentElement.dataset.accent || 'blue');
}

function applyAccent(accentId) {
  const accent = accentThemes.find((theme) => theme.id === accentId) || accentThemes[0];
  document.documentElement.dataset.accent = accent.id;
  document.documentElement.style.setProperty('--blue', accent.base);
  document.documentElement.style.setProperty('--blue-dark', accent.dark);
  document.documentElement.style.setProperty('--blue-soft', document.documentElement.dataset.theme === 'dark' ? accent.darkSoft : accent.soft);
  [...ui.themeOptions.querySelectorAll('[data-accent]')].forEach((button) => {
    const selected = button.dataset.accent === accent.id;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function renderThemeOptions() {
  ui.themeOptions.replaceChildren();
  accentThemes.forEach((accent) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-option';
    button.dataset.accent = accent.id;
    button.setAttribute('aria-label', `Usar tema ${accent.name}`);
    button.title = accent.name;
    button.innerHTML = `<span class="theme-swatch" style="background:${accent.base}" aria-hidden="true"></span><span>${accent.name}</span>`;
    button.addEventListener('click', () => {
      applyAccent(accent.id);
      try { localStorage.setItem('lume-accent', accent.id); } catch (_) {}
    });
    ui.themeOptions.append(button);
  });
}

ui.themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyMode(nextTheme);
  try { localStorage.setItem('lume-theme', nextTheme); } catch (_) {}
});

ui.themeMenuButton.addEventListener('click', (event) => {
  event.stopPropagation();
  const opening = ui.themePalette.classList.contains('hidden');
  ui.themePalette.classList.toggle('hidden', !opening);
  ui.themeMenuButton.setAttribute('aria-expanded', String(opening));
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.theme-menu')) {
    ui.themePalette.classList.add('hidden');
    ui.themeMenuButton.setAttribute('aria-expanded', 'false');
  }
});

renderThemeOptions();
let savedTheme = 'light';
try { savedTheme = localStorage.getItem('lume-theme') || 'light'; } catch (_) {}
if (!['light', 'dark'].includes(savedTheme)) savedTheme = 'light';
let savedAccent = 'blue';
try { savedAccent = localStorage.getItem('lume-accent') || 'blue'; } catch (_) {}
if (!accentThemes.some((theme) => theme.id === savedAccent)) savedAccent = 'blue';
applyMode(savedTheme);
applyAccent(savedAccent);
