// ==================== ДАНІ ТА ЗБЕРЕЖЕННЯ ====================
const STORAGE_KEY = 'teacher_journal_data_v12';
const HW_STORAGE_KEY = 'teacher_homework_data_v1';
const TEST_STUDENT_ID = 91;

let students_data = {};
let gradeColumns = {};
let currentClass = '9';
let currentSubject = 'Інформатика';
let selectedMonth = '';
let currentStudent = null;
let studentCurrentSubject = 'Інформатика';
let selectedHWClass = '9';

// ==================== ДОПОМІЖНІ ФУНКЦІЇ ====================
function getSurname(fullName) {
    return fullName.split(' ')[0];
}

function sortStudents(students) {
    return students.sort((a, b) => {
        const surnameA = getSurname(a.name);
        const surnameB = getSurname(b.name);
        return surnameA.localeCompare(surnameB, 'uk', { sensitivity: 'base' });
    });
}

function filterColumnsByMonth(columns, monthStr) {
    if (!monthStr) return columns;
    const [month, year] = monthStr.split('-');
    const shortYear = year.slice(-2);
    const pattern = `${month}.${shortYear}`;
    return columns.filter(date => date.startsWith(pattern));
}

window.calculateAvg = function(student) {
    const validGrades = student.grades.filter(g => g >= 1 && g <= 12);
    if (validGrades.length === 0) return 'Н/Д';
    const sum = validGrades.reduce((a, b) => a + b, 0);
    return (sum / validGrades.length).toFixed(1);
};

// ==================== ПОЧАТКОВІ ДАНІ ====================
function createInitialData() {
    const data = {};
    const classes = ['9', '10', '11'];
    const subjects = ['Інформатика', 'Математика', 'Фізика', 'Українська мова', 'Англійська мова', 'Історія', 'Біологія'];
    
    const initialStudents = {
        '9': [
            { name: "Панасюк Анна", id: 91 }, { name: "Бруцька Ольга", id: 92 },
            { name: "Тимощук Ірина", id: 93 }, { name: "Федоренко Олег", id: 94 },
            { name: "Тимошенко Лев", id: 95 }, { name: "Сидоренко Штефан", id: 96 },
            { name: "Сергієнко Остап", id: 97 }, { name: "Удовенко Наталя", id: 98 },
            { name: "Остапенко Василина", id: 99 }, { name: "Пилипенко Костянтин", id: 100 },
            { name: "Шаповал Назар", id: 101 }, { name: "Бабенко Гнат", id: 102 },
            { name: "Білик Степан", id: 103 }, { name: "Павленко Тамара", id: 104 },
            { name: "Довженко Тетяна", id: 105 }
        ],
        '10': [
            { name: "Бегаль Олександр", id: 101 }, { name: "Шкіль Владислав", id: 102 },
            { name: "Данилюк Олександр", id: 103 }, { name: "Савченко Дарія", id: 104 },
            { name: "Ященко Дмитро", id: 105 }, { name: "Марченко Ольга", id: 106 },
            { name: "Жук Петро", id: 107 }, { name: "Тарасенко Уляна", id: 108 },
            { name: "Гаврилюк Богдан", id: 109 }, { name: "Яковенко Поліна", id: 110 },
            { name: "Козлов Василь", id: 111 }, { name: "Вовк Чеслава", id: 112 },
            { name: "Кравченко Ганна", id: 113 }, { name: "Василенко Іван", id: 114 },
            { name: "Мороз Марина", id: 115 }
        ],
        '11': [
            { name: "Мартинюк Михайло", id: 111 }, { name: "Крисак Назарій", id: 112 },
            { name: "Кожан Михайло", id: 113 }, { name: "Радченко Христина", id: 114 },
            { name: "Юрченко Злата", id: 115 }, { name: "Шевченко Юрій", id: 116 },
            { name: "Ткаченко Марія", id: 117 }, { name: "Гончаренко Устим", id: 118 },
            { name: "Лазаренко Федора", id: 119 }, { name: "Соколов Сидір", id: 120 },
            { name: "Карась Захар", id: 121 }, { name: "Кузьменко Кузьміна", id: 122 },
            { name: "Бондаренко Яна", id: 123 }, { name: "Захарченко Роман", id: 124 },
            { name: "Федорчук Роксолана", id: 125 }
        ]
    };

    const generateGrades = (count) => Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 7);
    const generateAttendance = () => (Math.random() < 0.9 ? 'P' : 'A');

    classes.forEach(cls => {
        data[cls] = {};
        gradeColumns[cls] = {};
        subjects.forEach(subj => {
            const studentsList = initialStudents[cls].map(s => ({
                id: s.id, name: s.name,
                grades: generateGrades(6),
                attendance: generateAttendance(),
            }));
            data[cls][subj] = sortStudents(studentsList);
            gradeColumns[cls][subj] = ['05.05', '07.05', '12.05', '19.05', '21.05', '26.05'];
        });
    });
    return data;
}

function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        const parsedData = JSON.parse(savedData);
        students_data = parsedData.students_data || {};
        gradeColumns = parsedData.gradeColumns || {};
    } else {
        students_data = createInitialData();
        saveData();
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ students_data, gradeColumns }));
}

// ==================== ЖУРНАЛ ДЛЯ ВЧИТЕЛЯ ====================
function renderJournalTable() {
    const tableHead = document.querySelector('.journal-table thead tr');
    const tableBody = document.querySelector('.journal-table tbody');
    const classTitle = document.getElementById('class-title');
    if (!tableHead || !tableBody || !classTitle) return;

    const currentStudents = students_data[currentClass]?.[currentSubject] || [];
    let currentColumns = gradeColumns[currentClass]?.[currentSubject] || [];
    currentColumns = filterColumnsByMonth(currentColumns, selectedMonth);

    classTitle.textContent = `Керування Класом (${currentClass}-й клас) - ${currentSubject}`;

    let headerHtml = `<th>№</th><th class="name-col">Прізвище, Ім'я</th><th class="attendance-col">Відв.</th>`;
    currentColumns.forEach(title => { headerHtml += `<th>${title}</th>`; });
    headerHtml += `<th class="avg-col">Ср. бал</th>`;
    tableHead.innerHTML = headerHtml;

    tableBody.innerHTML = '';
    currentStudents.forEach((student, index) => {
        const row = document.createElement('tr');
        row.setAttribute('data-student-id', student.id);
        
        const attendanceClass = student.attendance === 'P' ? 'present' : 'absent';
        const attendanceText = student.attendance === 'P' ? 'П' : 'В';

        let gradesHtml = '';
        currentColumns.forEach(date => {
            const colIndex = gradeColumns[currentClass][currentSubject].indexOf(date);
            const gradeValue = student.grades[colIndex] > 0 ? student.grades[colIndex] : '';
            const actualGrade = student.grades[colIndex];
            let gradeColorClass = '';
            if (actualGrade > 0) {
                if (actualGrade <= 6) gradeColorClass = 'low-grade';
                else if (actualGrade <= 9) gradeColorClass = 'medium-grade';
                else gradeColorClass = 'high-grade';
            }
            gradesHtml += `<td class="grade-cell"><input type="number" min="1" max="12" value="${gradeValue}" data-student-id="${student.id}" data-col-index="${colIndex}" class="${gradeColorClass}" oninput="updateGradeInModel(${student.id}, ${colIndex}, this.value)"></td>`;
        });

        row.innerHTML = `
            <td>${index + 1}</td>
            <td class="name-col">${student.name}</td>
            <td class="attendance-status ${attendanceClass}" onclick="toggleAttendance(this, ${student.id})">${attendanceText}</td>
            ${gradesHtml}
            <td class="avg-col" data-student-id="${student.id}">${calculateAvg(student)}</td>
        `;
        tableBody.appendChild(row);
    });
}

window.updateGradeInModel = function(studentId, columnIndex, newValue) {
    const students = students_data[currentClass][currentSubject];
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const grade = parseInt(newValue);
    let actualGrade = 0;
    if (!isNaN(grade) && grade >= 1 && grade <= 12) {
        actualGrade = grade;
        student.grades[columnIndex] = grade;
    } else {
        student.grades[columnIndex] = 0;
    }

    let gradeColorClass = '';
    if (actualGrade > 0) {
        if (actualGrade <= 6) gradeColorClass = 'low-grade';
        else if (actualGrade <= 9) gradeColorClass = 'medium-grade';
        else gradeColorClass = 'high-grade';
    }

    const inputEl = document.querySelector(`input[data-student-id="${studentId}"][data-col-index="${columnIndex}"]`);
    if (inputEl) {
        inputEl.classList.remove('low-grade', 'medium-grade', 'high-grade');
        if (gradeColorClass) inputEl.classList.add(gradeColorClass);
        inputEl.value = actualGrade > 0 ? actualGrade : '';
    }

    const avgCell = document.querySelector(`.avg-col[data-student-id="${studentId}"]`);
    if (avgCell) avgCell.textContent = calculateAvg(student);
    saveData();
    renderJournalTable();
};

window.toggleAttendance = function(element, studentId) {
    const students = students_data[currentClass][currentSubject];
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    if (student.attendance === 'P') {
        student.attendance = 'A';
        element.classList.remove('present');
        element.classList.add('absent');
        element.textContent = 'В';
    } else {
        student.attendance = 'P';
        element.classList.remove('absent');
        element.classList.add('present');
        element.textContent = 'П';
    }
    saveData();
};

function addColumn() {
    const dateInput = document.getElementById('lesson-date');
    if (!dateInput || !dateInput.value) {
        alert('Введіть дату уроку!');
        return;
    }
    const dateParts = dateInput.value.split('-');
    const date = `${dateParts[2]}.${dateParts[1]}`;
    const columns = gradeColumns[currentClass][currentSubject];
    if (columns.includes(date)) {
        alert('Така дата вже є!');
        return;
    }
    columns.push(date);
    students_data[currentClass][currentSubject].forEach(s => s.grades.push(0));
    saveData();
    renderJournalTable();
}

function removeColumn() {
    const columns = gradeColumns[currentClass][currentSubject];
    if (columns.length === 0) return;
    columns.pop();
    students_data[currentClass][currentSubject].forEach(s => s.grades.pop());
    saveData();
    renderJournalTable();
}

function setupClassAndSubjectSelectors() {
    const classSelect = document.getElementById('class-select');
    const subjectSelect = document.getElementById('subject-select');
    const monthSelect = document.getElementById('month-select');
    const addBtn = document.getElementById('add-column-btn');
    const removeBtn = document.getElementById('remove-column-btn');
    const saveBtn = document.getElementById('save-grades-btn');

    if (classSelect) {
        classSelect.value = currentClass;
        classSelect.addEventListener('change', () => {
            currentClass = classSelect.value;
            renderJournalTable();
        });
    }
    if (subjectSelect) {
        subjectSelect.value = currentSubject;
        subjectSelect.addEventListener('change', () => {
            currentSubject = subjectSelect.value;
            renderJournalTable();
        });
    }
    if (monthSelect) {
        monthSelect.value = selectedMonth;
        monthSelect.addEventListener('change', () => {
            selectedMonth = monthSelect.value;
            renderJournalTable();
        });
    }
    if (addBtn) addBtn.addEventListener('click', addColumn);
    if (removeBtn) removeBtn.addEventListener('click', removeColumn);
    if (saveBtn) saveBtn.addEventListener('click', saveData);
    renderJournalTable();
}

// ==================== КАБІНЕТ УЧНЯ ====================
function getStudentData(studentId) {
    for (const classKey in students_data) {
        for (const subjectKey in students_data[classKey]) {
            const student = students_data[classKey][subjectKey].find(s => s.id === studentId);
            if (student) {
                currentStudent = student;
                const infoText = document.querySelector('#student-info .info-text');
                if (infoText) infoText.textContent = `${student.name} (Учень)`;
                const classTitle = document.getElementById('student-class-title');
                if (classTitle) classTitle.textContent = `${classKey}-й Клас`;
                currentClass = classKey;
                return;
            }
        }
    }
}

function renderStudentJournalTable() {
    if (!currentStudent) return;
    const headerRow = document.getElementById('grades-header-row');
    const bodyRow = document.getElementById('grades-body-row');
    const avgGradeEl = document.getElementById('student-avg-grade');
    if (!headerRow || !bodyRow || !avgGradeEl) return;

    const subject = studentCurrentSubject;
    const studentList = students_data[currentClass]?.[subject];
    if (!studentList) return;

    const student = studentList.find(s => s.id === currentStudent.id);
    const columns = gradeColumns[currentClass]?.[subject] || [];

    if (!student || !columns.length) {
        headerRow.innerHTML = '<th>Дата</th>';
        bodyRow.innerHTML = '<td colspan="10" style="padding:40px; color:#888; text-align:center;">Оцінок за цим предметом поки немає</td>';
        avgGradeEl.textContent = 'Н/Д';
        return;
    }

    let headerHTML = '<th style="width:120px;">Дата</th>';
    columns.forEach(date => { headerHTML += `<th>${date}</th>`; });
    headerRow.innerHTML = headerHTML;

    let bodyHTML = '<td class="subject-label">Оцінка</td>';
    let totalValid = 0, sum = 0;

    columns.forEach((date, index) => {
        const grade = student.grades[index] || 0;
        if (grade >= 1 && grade <= 12) {
            let gradeClass = '';
            if (grade <= 6) gradeClass = 'low-grade';
            else if (grade <= 9) gradeClass = 'medium-grade';
            else gradeClass = 'high-grade';
            bodyHTML += `<td class="grade-cell"><span class="student-grade-display ${gradeClass}">${grade}</span></td>`;
            totalValid++; sum += grade;
        } else {
            bodyHTML += `<td class="grade-cell"><span class="no-grade">—</span></td>`;
        }
    });
    bodyRow.innerHTML = bodyHTML;
    avgGradeEl.textContent = totalValid > 0 ? (sum / totalValid).toFixed(1) : 'Н/Д';
}

// ==================== ДОМАШНІ ЗАВДАННЯ УЧНЯ ====================
let studentHomeworks = [
    { id: 1, subject: "Інформатика", title: "Створити програму для розрахунку площі фігур", text: "Написати функції для розрахунку площі кола, прямокутника та трикутника. Використовувати Python.", date: "2026-04-15", priority: "high" },
    { id: 2, subject: "Математика", title: "Розв’язати квадратні рівняння", text: "Вправа 245 (а–г), 247 (б, д), 250 (а, в). Підготувати доведення теореми Вієта.", date: "2026-04-16", priority: "high" },
    { id: 3, subject: "Українська мова", title: "Складні речення", text: "Вправа 381 (стор. 175). Скласти 5 власних прикладів складних речень з різними видами зв’язку.", date: "2026-04-17", priority: "medium" },
    { id: 4, subject: "Фізика", title: "Закон збереження енергії", text: "Прочитати § 28–29. Розв’язати задачі 4, 6, 8 на стор. 112. Підготувати доповідь про перетворення енергії.", date: "2026-04-18", priority: "medium" },
    { id: 5, subject: "Англійська мова", title: "Future Perfect Continuous", text: "Workbook p. 67 ex. 3, 4, 5. Написати 8 речень про те, що ти будеш робити до певного моменту в майбутньому.", date: "2026-04-20", priority: "low" },
    { id: 6, subject: "Біологія", title: "Травна система людини", text: "Підготувати повідомлення «Здорове харчування та його вплив на організм» (10–12 речень). Намалювати схему травної системи.", date: "2026-04-22", priority: "medium" }
];

function renderStudentHomeworks(filter = 'all') {
    const container = document.getElementById('homework-list');
    if (!container) return;
    let filteredHW = filter === 'all' ? studentHomeworks : studentHomeworks.filter(hw => hw.subject === filter);
    if (filteredHW.length === 0) {
        container.innerHTML = `<p style="color: var(--secondary-text-color); text-align: center; padding: 40px;">Домашніх завдань за цим фільтром немає.</p>`;
        return;
    }
    container.innerHTML = filteredHW.map(hw => {
        const isDone = localStorage.getItem(`hw_done_${hw.id}`) === 'true';
        const priorityClass = `priority-${hw.priority}`;
        return `
            <div class="hw-item-student ${isDone ? 'done' : ''}" data-id="${hw.id}">
                <div class="hw-header-student">
                    <div>
                        <span class="hw-subject">${hw.subject}</span>
                        <span class="hw-priority ${priorityClass}">${hw.priority === 'high' ? '🔴 Важливе' : hw.priority === 'medium' ? '🟠 Середнє' : '🟢 Низьке'}</span>
                    </div>
                    <span class="hw-date">До: ${hw.date.split('-').reverse().join('.')}</span>
                </div>
                <h4>${hw.title}</h4>
                <p class="hw-text">${hw.text}</p>
                <button onclick="toggleHomeworkDone(${hw.id})" class="hw-status-btn ${isDone ? 'done' : 'not-done'}">${isDone ? '✅ Виконано' : '⬜ Виконати'}</button>
            </div>
        `;
    }).join('');
}

window.toggleHomeworkDone = function(id) {
    const current = localStorage.getItem(`hw_done_${id}`) === 'true';
    localStorage.setItem(`hw_done_${id}`, !current);
    const filterSelect = document.getElementById('hw-subject-filter');
    renderStudentHomeworks(filterSelect ? filterSelect.value : 'all');
};

function setupStudentHomeworkTab() {
    const filterSelect = document.getElementById('hw-subject-filter');
    const markAllBtn = document.getElementById('mark-all-done');
    if (!filterSelect) return;
    filterSelect.addEventListener('change', (e) => renderStudentHomeworks(e.target.value));
    if (markAllBtn) {
        markAllBtn.addEventListener('click', () => {
            studentHomeworks.forEach(hw => localStorage.setItem(`hw_done_${hw.id}`, 'true'));
            renderStudentHomeworks(filterSelect.value);
        });
    }
    renderStudentHomeworks('all');
}

// ==================== ДОМАШНІ ЗАВДАННЯ ВЧИТЕЛЯ ====================
function switchHWClass(className, btn) {
    selectedHWClass = className;
    document.querySelectorAll('.hw-class-btns .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('target-class-display').textContent = className;
    document.getElementById('list-class-display').textContent = className;
    renderHomeworks();
}

function addRealHomework() {
    const dateInput = document.getElementById('hw-date');
    const textInput = document.getElementById('hw-text');
    if (!dateInput.value || !textInput.value.trim()) {
        alert("Будь ласка, заповніть дату та текст завдання!");
        return;
    }
    const newHW = { id: Date.now(), class: selectedHWClass, date: dateInput.value, text: textInput.value.trim() };
    let allHW = JSON.parse(localStorage.getItem(HW_STORAGE_KEY)) || [];
    allHW.push(newHW);
    localStorage.setItem(HW_STORAGE_KEY, JSON.stringify(allHW));
    textInput.value = '';
    renderHomeworks();
}

function renderHomeworks() {
    const container = document.getElementById('hw-container');
    if (!container) return;
    const allHW = JSON.parse(localStorage.getItem(HW_STORAGE_KEY)) || [];
    const filteredHW = allHW.filter(h => h.class === selectedHWClass);
    if (filteredHW.length === 0) {
        container.innerHTML = '<p style="color: var(--secondary-text-color);">Для цього класу завдань ще немає.</p>';
        return;
    }
    filteredHW.sort((a, b) => new Date(b.date) - new Date(a.date));
    container.innerHTML = filteredHW.map(h => `
        <div class="hw-item">
            <div class="hw-item-header"><span class="badge">${h.class}-й клас</span><span class="date">До: ${h.date.split('-').reverse().join('.')}</span></div>
            <p>${h.text}</p>
            <button onclick="deleteHW(${h.id})" style="background:none; border:none; color:var(--danger-color); cursor:pointer;">Видалити</button>
        </div>
    `).join('');
}

function deleteHW(id) {
    let allHW = JSON.parse(localStorage.getItem(HW_STORAGE_KEY)) || [];
    allHW = allHW.filter(h => h.id !== id);
    localStorage.setItem(HW_STORAGE_KEY, JSON.stringify(allHW));
    renderHomeworks();
}

function initSchedule() {
    const today = new Date().getDay();
    if (today >= 1 && today <= 5) {
        const currentDayCol = document.querySelector(`.day-column[data-day="${today}"]`);
        if (currentDayCol) {
            currentDayCol.classList.add('today');
            currentDayCol.querySelector('.day-name').innerHTML += ' (Сьогодні)';
        }
    }
}

// ==================== СТАТИСТИКА УЧНЯ ====================
function calculateStudentStats() {
    if (!currentStudent) return;
    const allGrades = currentStudent.grades.filter(g => g >= 1 && g <= 12);
    if (allGrades.length === 0) return;
    document.getElementById('overall-avg').textContent = (allGrades.reduce((a, b) => a + b, 0) / allGrades.length).toFixed(1);
    document.getElementById('attendance-rate').textContent = '96%';
    document.getElementById('total-grades').textContent = allGrades.length;
    const high = allGrades.filter(g => g >= 10).length;
    const medium = allGrades.filter(g => g >= 7 && g <= 9).length;
    const low = allGrades.filter(g => g <= 6).length;
    renderPieChart(high, medium, low);
    renderSubjectStats();
}

function renderPieChart(high, medium, low) {
    const canvas = document.getElementById('gradePieChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const total = high + medium + low;
    if (total === 0) return;
    let startAngle = 0;
    const colors = ['#28a745', '#ffc107', '#dc3545'];
    [high, medium, low].forEach((value, i) => {
        const sliceAngle = (value / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(140, 140);
        ctx.arc(140, 140, 120, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i];
        ctx.fill();
        startAngle += sliceAngle;
    });
}

function renderSubjectStats() {
    const container = document.getElementById('subject-stats-list');
    if (!container) return;
    const subjectsData = [
        { name: "Інформатика", avg: 10.8 }, { name: "Математика", avg: 9.2 },
        { name: "Українська мова", avg: 8.7 }, { name: "Фізика", avg: 9.5 },
        { name: "Англійська мова", avg: 10.1 }, { name: "Біологія", avg: 8.3 }
    ];
    container.innerHTML = subjectsData.map(sub => `<div class="subject-item"><span class="subject-name">${sub.name}</span><span class="subject-avg">${sub.avg}</span></div>`).join('');
}

function setupStudentAnalytics() {
    setTimeout(() => calculateStudentStats(), 300);
}

// ==================== ЗАГАЛЬНІ ФУНКЦІЇ ====================
function setupTabs(containerId) {
    const navItems = document.querySelectorAll(`#${containerId} .nav-item`);
    navItems.forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            navItems.forEach(i => i.classList.remove('active'));
            document.querySelectorAll(`#${containerId} .tab-content`).forEach(c => c.classList.remove('active'));
            item.classList.add('active');
            const tab = document.getElementById(item.dataset.tab);
            if (tab) tab.classList.add('active');
        });
    });
}

function setupThemeToggle(toggleId) {
    const toggleBtn = document.getElementById(toggleId);
    if (!toggleBtn) return;
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    toggleBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    toggleBtn.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        document.querySelectorAll('.theme-toggle-btn').forEach(btn => btn.textContent = newTheme === 'dark' ? '☀️' : '🌙');
    });
}

window.goToLogin = function() { window.location.href = 'index.html'; };

function setupStudentDashboard() {
    loadData();
    getStudentData(TEST_STUDENT_ID);
    const subjectSelect = document.getElementById('student-subject-select');
    if (subjectSelect) {
        subjectSelect.value = studentCurrentSubject;
        subjectSelect.addEventListener('change', () => {
            studentCurrentSubject = subjectSelect.value;
            renderStudentJournalTable();
        });
    }
    setupTabs('student-dashboard');
    renderStudentJournalTable();
    setTimeout(() => setupStudentHomeworkTab(), 150);
    setTimeout(() => setupStudentAnalytics(), 300);
}

// ==================== ГОЛОВНА ІНІЦІАЛІЗАЦІЯ ====================
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupThemeToggle('theme-toggle-side');
    setupThemeToggle('theme-toggle-navbar');

    if (document.getElementById('teacher-dashboard')) {
        setupTabs('teacher-dashboard');
        setupClassAndSubjectSelectors();
    }
    if (document.getElementById('student-dashboard')) {
        setupStudentDashboard();
    }

    if (document.getElementById('login-form')) {
        const loginForm = document.getElementById('login-form');
        const roleSelectorBtns = document.querySelectorAll('.role-btn');
        roleSelectorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                roleSelectorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                let roleText = 'Вчитель';
                if (btn.dataset.role === 'student') roleText = 'Учень';
                document.getElementById('current-role-hint').textContent = `Ви входите як ${roleText}.`;
            });
        });
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const activeRoleButton = document.querySelector('.role-btn.active');
            const activeRole = activeRoleButton ? activeRoleButton.dataset.role : 'teacher';
            if (activeRole === 'teacher') {
                window.location.href = 'teacher.html';
            } else if (activeRole === 'student') {
                window.location.href = 'student.html';
            }
        });
    }
    initSchedule();
});