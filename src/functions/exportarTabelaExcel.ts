import ExcelJS from 'exceljs';

type ExcelCellValue = string | number | null | undefined;

export async function exportarTabelaExcel(
  headers: string[],
  rows: ExcelCellValue[][],
  filename: string,
  rightAlignCols: number[] = []
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet 1');

  headers.forEach((header, index) => {
    const cell = worksheet.getCell(1, index + 1);
    cell.value = header;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFCCCCCC' },
    };
  });

  rows.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      worksheet.getCell(rowIndex + 2, colIndex + 1).value = value ?? '';
    });
  });

  worksheet.columns.forEach((column, columnIndex) => {
    if (rightAlignCols.includes(columnIndex)) {
      column.alignment = { horizontal: 'right' };
    }
    if (columnIndex === 1) {
      column.width = 50;
    } else {
      column.width = Math.max(column.width || 0, 20);
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const data = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = window.URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}
