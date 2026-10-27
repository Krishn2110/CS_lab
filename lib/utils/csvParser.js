/**
 * Utility for parsing CSV files and generating downloadable sample templates.
 */

export function parseCSVRows(text) {
  const rows = [];
  let currentRow = [];
  let currentField = '';
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function parseStudentCSV(csvText) {
  const rows = parseCSVRows(csvText);
  if (rows.length < 2) {
    return {
      success: false,
      students: [],
      errors: ['CSV file must contain at least a header row and one student data row.'],
    };
  }

  const rawHeaders = rows[0];
  const headers = rawHeaders.map((h) => h.toLowerCase().replace(/[\s_-]/g, ''));

  const nameIdx = headers.findIndex((h) => h.includes('name') || h === 'student');
  const emailIdx = headers.findIndex((h) => h.includes('email') || h.includes('mail'));
  const idIdx = headers.findIndex((h) => h.includes('id') || h.includes('roll') || h.includes('netid'));
  const deptIdx = headers.findIndex((h) => h.includes('dept') || h.includes('department') || h.includes('major'));

  const students = [];
  const errors = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length === 0 || row.every((val) => val === '')) continue;

    const name = nameIdx !== -1 ? row[nameIdx] : row[0] || '';
    const email = emailIdx !== -1 ? row[emailIdx] : row[1] || '';
    const studentId = idIdx !== -1 ? row[idIdx] : row[2] || `CS-${Math.floor(300 + i)}`;
    const department = deptIdx !== -1 ? row[deptIdx] : row[3] || 'Computer Science & Engineering';

    if (!name || !email) {
      errors.push(`Row ${i + 1}: Name and Email are required fields.`);
      continue;
    }

    students.push({
      id: `usr-csv-${Date.now().toString(36)}-${i}`,
      name: name.trim(),
      email: email.trim(),
      studentId: studentId.trim(),
      department: department.trim(),
      completedLabs: 0,
      totalLabs: 10,
      averageGrade: 0,
      status: 'ACTIVE',
      lastActive: 'Just enrolled',
      role: 'STUDENT',
    });
  }

  return {
    success: students.length > 0,
    students,
    errors,
  };
}

export function downloadStudentCSVTemplate(filename = 'students_roster_template.csv') {
  const csvContent =
    'Name,Email,StudentId,Department\n' +
    'Maya Lin,m.lin@university.edu,CS-341,Computer Science\n' +
    'Lucas Vance,l.vance@university.edu,CS-342,Electrical & Computer Eng\n' +
    'Sophia Zhang,s.zhang@university.edu,CS-343,Data Science\n' +
    'Kavita Rao,k.rao@university.edu,CS-344,Computer Science\n' +
    'Ethan Walker,e.walker@university.edu,CS-345,Software Engineering\n';

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
