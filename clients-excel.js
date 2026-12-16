const sheetName = "база клиентов";
const maxRows = 10000;
const maxFileBytes = 4 * 1024 * 1024;
let reader;

function spreadsheet() {
  reader ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/vendor/xlsx.mini.min.js";
    script.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error("excel_read"));
    script.onerror = () => reject(new Error("excel_read"));
    document.head.append(script);
  }).catch(error => {
    reader = undefined;
    throw error;
  });
  return reader;
}

export async function readClients(file) {
  if (!/\.xlsx$/i.test(file.name)) throw new Error("excel_format");
  if (file.size > maxFileBytes) throw new Error("excel_size");
  const xlsx = await spreadsheet();
  let sheet;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error();
    const book = xlsx.read(bytes, {sheets: [sheetName], sheetRows: maxRows + 2, cellHTML: false});
    sheet = book.Sheets[sheetName];
  } catch {
    throw new Error("excel_read");
  }
  if (!sheet) throw new Error("excel_sheet");
  if (!sheet["!ref"]) throw new Error("excel_empty");
  const lastRow = xlsx.utils.decode_range(sheet["!ref"]).e.r;
  if (lastRow > maxRows) throw new Error("excel_rows");
  const rows = [];
  for (let row = 1; row <= lastRow; row++) {
    const values = ["A", "B", "C"].map(column => String(sheet[column + (row + 1)]?.v ?? "").trim());
    if (!values.some(Boolean)) continue;
    const [inn, name, project] = values;
    if (!/^(?:[0-9]{9}|[0-9]{14})$/.test(inn) || !name || name.length > 500 || project.length > 500) {
      throw Object.assign(new Error("excel_row"), {row: row + 1});
    }
    rows.push({inn, name, project});
  }
  if (!rows.length) throw new Error("excel_empty");
  return rows;
}

export async function downloadClients(companies) {
  const xlsx = await spreadsheet();
  const rows = [["ИНН", "Название компании", "Название проекта"]];
  for (const {inn, name, projects} of companies) {
    for (const project of projects.length ? projects : [""]) rows.push([String(inn), name, project]);
  }
  const sheet = xlsx.utils.aoa_to_sheet(rows);
  sheet["!cols"] = [{wch: 17}, {wch: 42}, {wch: 44}];
  const book = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(book, sheet, sheetName);
  xlsx.writeFile(book, "sinoma-clients.xlsx", {compression: true});
}
