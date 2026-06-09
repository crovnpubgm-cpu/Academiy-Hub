// --------------------------- MA'LUMOTLAR -----------------------------
let courses = [
  {
    id: "c1",
    name: "Frontend Dasturlash",
    duration: 4,
    price: 1800000,
    teacherId: "t1",
  },
  {
    id: "c2",
    name: "Backend Dasturlash",
    duration: 5,
    price: 2200000,
    teacherId: "t2",
  },
];

let teachers = [
  {
    id: "t1",
    name: "Jasurbek Alimov",
    login: "jasurbek",
    password: "teacher123",
    courseId: "c1",
  },
  {
    id: "t2",
    name: "Dildora Ahmedova",
    login: "dildora",
    password: "teacher123",
    courseId: "c2",
  },
];

let students = [
  {
    id: "s1",
    name: "Ali Valiyev",
    login: "alivaliyev",
    password: "123",
    courseId: "c1",
    paid: 0,
  },
  {
    id: "s2",
    name: "Zarina Karimova",
    login: "zarina",
    password: "123",
    courseId: "c2",
    paid: 500000,
  },
];

let attendance = {};
let examScores = {};
let payments = [];

let currentUser = null;

// --------------------------- YORDAMCHI FUNKSIYALAR -----------------------------
function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getCourseById(id) {
  return courses.find((c) => c.id === id);
}

function getTeacherById(id) {
  return teachers.find((t) => t.id === id);
}

function getTeacherByCourseId(courseId) {
  return teachers.find((t) => t.courseId === courseId);
}

function getStudentsByTeacherId(teacherId) {
  let teacher = getTeacherById(teacherId);
  if (!teacher) return [];
  return students.filter((s) => s.courseId === teacher.courseId);
}

function getStudentMonthly(student) {
  let course = getCourseById(student.courseId);
  if (!course) return 0;
  return Math.round(course.price / course.duration);
}

function getStudentDebt(student) {
  return getStudentMonthly(student) - (student.paid || 0);
}

function saveToLocal() {
  localStorage.setItem("academy_courses", JSON.stringify(courses));
  localStorage.setItem("academy_teachers", JSON.stringify(teachers));
  localStorage.setItem("academy_students", JSON.stringify(students));
  localStorage.setItem("academy_attendance", JSON.stringify(attendance));
  localStorage.setItem("academy_exams", JSON.stringify(examScores));
  localStorage.setItem("academy_payments", JSON.stringify(payments));
}

function loadFromLocal() {
  let c = localStorage.getItem("academy_courses");
  let t = localStorage.getItem("academy_teachers");
  let s = localStorage.getItem("academy_students");
  let a = localStorage.getItem("academy_attendance");
  let e = localStorage.getItem("academy_exams");
  let p = localStorage.getItem("academy_payments");

  if (c) courses = JSON.parse(c);
  if (t) teachers = JSON.parse(t);
  if (s) students = JSON.parse(s);
  if (a) attendance = JSON.parse(a);
  if (e) examScores = JSON.parse(e);
  if (p) payments = JSON.parse(p);
}

// --------------------------- KIRISH (LOGIN) -----------------------------
function login(username, password) {
  // Admin
  if (username === "Admin" && password === "admin1177") {
    currentUser = { role: "admin", name: "Admin" };
    return true;
  }

  // Teacher
  let teacher = teachers.find(
    (t) => t.login === username && t.password === password,
  );
  if (teacher) {
    currentUser = { role: "teacher", ...teacher };
    return true;
  }

  // Student
  let student = students.find(
    (s) => s.login === username && s.password === password,
  );
  if (student) {
    currentUser = { role: "student", ...student };
    return true;
  }

  return false;
}

// ==================== ADMIN FUNKSIYALARI ====================
function renderAdminDashboard() {
  document.getElementById("totalStudents").innerText = students.length;
  document.getElementById("totalTeachers").innerText = teachers.length;
  document.getElementById("totalCourses").innerText = courses.length;

  let revenue = 0;
  students.forEach((s) => {
    revenue += getStudentMonthly(s);
  });
  document.getElementById("totalRevenue").innerText =
    Math.round(revenue).toLocaleString() + " UZS";

  let today = getToday();
  let present = students.filter((s) => attendance[s.id]?.[today]).length;
  let percent = students.length
    ? Math.round((present / students.length) * 100)
    : 0;
  document.getElementById("todayAttendance").innerText = percent + "%";
}

function updateCourseTeacherSelect() {
  let select = document.getElementById("courseTeacher");
  if (!select) return;
  select.innerHTML = '<option value="">-- O\'qituvchi tanlang --</option>';
  teachers.forEach((t) => {
    select.innerHTML += `<option value="${t.id}">${t.name}</option>`;
  });
}

function updateStudentCourseSelect() {
  let select = document.getElementById("studentCourseSelect");
  if (!select) return;
  select.innerHTML = '<option value="">-- Kurs tanlang --</option>';
  courses.forEach((c) => {
    let teacher = getTeacherById(c.teacherId);
    select.innerHTML += `<option value="${c.id}">${c.name} (${teacher ? teacher.name : "O'qituvchi yo'q"})</option>`;
  });
}

function updateTeacherCourseSelect() {
  let select = document.getElementById("teacherCourseSelect");
  if (!select) return;
  select.innerHTML = '<option value="">-- Kurs tanlang --</option>';
  courses.forEach((c) => {
    select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
  });
}

function renderCoursesList() {
  let tbody = document.getElementById("coursesList");
  tbody.innerHTML = "";
  courses.forEach((c) => {
    let teacher = getTeacherById(c.teacherId);
    tbody.innerHTML += `
            <tr>
                <td>${c.name}</td>
                <td>${c.duration} oy</td>
                <td>${c.price.toLocaleString()} UZS</td>
                <td>${teacher ? teacher.name : "-"}</td>
                <td><button class="delete-btn" data-id="${c.id}">🗑 O'chirish</button></td>
            </tr>
        `;
  });

  document.querySelectorAll("#coursesList .delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      let id = btn.getAttribute("data-id");
      courses = courses.filter((c) => c.id !== id);
      saveToLocal();
      renderCoursesList();
      renderAdminDashboard();
      updateStudentCourseSelect();
      updateTeacherCourseSelect();
      renderStudentsList();
    });
  });
}

function renderStudentsList() {
  let tbody = document.getElementById("studentsList");
  tbody.innerHTML = "";
  students.forEach((s) => {
    let course = getCourseById(s.courseId);
    let teacher = course ? getTeacherById(course.teacherId) : null;
    let debt = getStudentDebt(s);
    tbody.innerHTML += `
            <tr>
                <td>${s.id.slice(0, 4)}</td>
                <td>${s.name}</td>
                <td>${s.login}</td>
                <td>${course ? course.name : "-"}</td>
                <td>${teacher ? teacher.name : "-"}</td>
                <td><input type="number" class="payment-input" data-id="${s.id}" value="${s.paid || 0}" step="50000" style="width:100px;"> UZS</td>
                <td style="color:${debt > 0 ? "#f87171" : "#4ade80"}">${debt > 0 ? debt.toLocaleString() : 0} UZS</td>
                <td>
                    <button class="edit-student" data-id="${s.id}">✏️</button>
                    <button class="delete-student" data-id="${s.id}">🗑</button>
                </td>
            </tr>
        `;
  });

  document.querySelectorAll(".payment-input").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      let id = inp.getAttribute("data-id");
      let student = students.find((s) => s.id === id);
      if (student) {
        let old = student.paid || 0;
        let newVal = parseInt(inp.value) || 0;
        student.paid = newVal;
        if (newVal > old) {
          let course = getCourseById(student.courseId);
          payments.push({
            id: Date.now(),
            studentName: student.name,
            courseName: course ? course.name : "-",
            amount: newVal - old,
            date: getToday(),
          });
        }
        saveToLocal();
        renderStudentsList();
        renderAdminDashboard();
        renderPaymentsList();
      }
    });
  });

  document.querySelectorAll(".edit-student").forEach((btn) => {
    btn.addEventListener("click", () => {
      let id = btn.getAttribute("data-id");
      let student = students.find((s) => s.id === id);
      if (student) {
        let newName = prompt("Yangi ism:", student.name);
        let newLogin = prompt("Yangi login:", student.login);
        if (newName) student.name = newName;
        if (newLogin) student.login = newLogin;
        saveToLocal();
        renderStudentsList();
      }
    });
  });

  document.querySelectorAll(".delete-student").forEach((btn) => {
    btn.addEventListener("click", () => {
      let id = btn.getAttribute("data-id");
      if (confirm("O'chirilsinmi?")) {
        students = students.filter((s) => s.id !== id);
        delete attendance[id];
        delete examScores[id];
        saveToLocal();
        renderStudentsList();
        renderAdminDashboard();
        renderAttendanceList();
        renderExamScoresList();
      }
    });
  });
}

function renderTeachersList() {
  let tbody = document.getElementById("teachersList");
  tbody.innerHTML = "";
  teachers.forEach((t) => {
    let course = getCourseById(t.courseId);
    tbody.innerHTML += `
            <tr>
                <td>${t.id.slice(0, 4)}</td>
                <td>${t.name}</td>
                <td>${t.login}</td>
                <td>${course ? course.name : "-"}</td>
                <td>
                    <button class="edit-teacher" data-id="${t.id}">✏️</button>
                    <button class="delete-teacher" data-id="${t.id}">🗑</button>
                </td>
            </tr>
        `;
  });

  document.querySelectorAll(".edit-teacher").forEach((btn) => {
    btn.addEventListener("click", () => {
      let id = btn.getAttribute("data-id");
      let teacher = teachers.find((t) => t.id === id);
      if (teacher) {
        let newName = prompt("Yangi ism:", teacher.name);
        let newLogin = prompt("Yangi login:", teacher.login);
        if (newName) teacher.name = newName;
        if (newLogin) teacher.login = newLogin;
        saveToLocal();
        renderTeachersList();
        updateCourseTeacherSelect();
      }
    });
  });

  document.querySelectorAll(".delete-teacher").forEach((btn) => {
    btn.addEventListener("click", () => {
      let id = btn.getAttribute("data-id");
      if (confirm("O'qituvchini o'chirilsinmi?")) {
        teachers = teachers.filter((t) => t.id !== id);
        saveToLocal();
        renderTeachersList();
        renderAdminDashboard();
        updateCourseTeacherSelect();
        renderCoursesList();
      }
    });
  });
}

function renderAttendanceList() {
  let tbody = document.getElementById("attendanceList");
  if (!tbody) return;
  tbody.innerHTML = "";
  let today = getToday();
  students.forEach((s) => {
    let course = getCourseById(s.courseId);
    let teacher = course ? getTeacherById(course.teacherId) : null;
    let isPresent = attendance[s.id]?.[today] || false;
    tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${course ? course.name : "-"}</td>
                <td>${teacher ? teacher.name : "-"}</td>
                <td>
                    <label style="margin-right:15px;"><input type="radio" name="att_${s.id}" value="present" ${isPresent ? "checked" : ""}> ✅ Keldi</label>
                    <label><input type="radio" name="att_${s.id}" value="absent" ${!isPresent ? "checked" : ""}> ❌ Kelmadi</label>
                </td>
            </tr>
        `;
  });

  students.forEach((s) => {
    let radios = document.querySelectorAll(`input[name="att_${s.id}"]`);
    radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!attendance[s.id]) attendance[s.id] = {};
        attendance[s.id][today] = radio.value === "present";
        saveToLocal();
        renderAdminDashboard();
      });
    });
  });
}

function renderExamScoresList() {
  let tbody = document.getElementById("examScoresList");
  if (!tbody) return;
  tbody.innerHTML = "";
  students.forEach((s) => {
    let course = getCourseById(s.courseId);
    let teacher = course ? getTeacherById(course.teacherId) : null;
    let score = examScores[s.id] !== undefined ? examScores[s.id] : "";
    tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${course ? course.name : "-"}</td>
                <td>${teacher ? teacher.name : "-"}</td>
                <td><input type="number" class="score-input" data-id="${s.id}" value="${score}" min="0" max="100" style="width:80px;"></td>
            </tr>
        `;
  });

  document.querySelectorAll(".score-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      let id = inp.getAttribute("data-id");
      let val = parseInt(inp.value) || 0;
      val = Math.min(100, Math.max(0, val));
      examScores[id] = val;
      saveToLocal();
    });
  });
}

function renderPaymentsList() {
  let tbody = document.getElementById("paymentsList");
  if (!tbody) return;
  tbody.innerHTML = "";
  [...payments].reverse().forEach((p) => {
    tbody.innerHTML += `
            <tr>
                <td>${p.studentName}</td>
                <td>${p.courseName}</td>
                <td>${p.amount.toLocaleString()} UZS}</td>
                <td>${p.date}</td>
            </tr>
        `;
  });
}

// ==================== TEACHER FUNKSIYALARI ====================
function renderTeacherDashboard() {
  let myStudents = getStudentsByTeacherId(currentUser.id);
  document.getElementById("myStudentsCount").innerText = myStudents.length;

  let today = getToday();
  let present = myStudents.filter((s) => attendance[s.id]?.[today]).length;
  let percent = myStudents.length
    ? Math.round((present / myStudents.length) * 100)
    : 0;
  document.getElementById("myAttendance").innerText = percent + "%";

  let totalScore = 0;
  let count = 0;
  myStudents.forEach((s) => {
    if (examScores[s.id] !== undefined) {
      totalScore += examScores[s.id];
      count++;
    }
  });
  let avg = count ? Math.round(totalScore / count) : 0;
  document.getElementById("myAvgScore").innerText = avg;
}

function renderTeacherAttendance() {
  let tbody = document.getElementById("teacherAttendanceList");
  if (!tbody) return;
  tbody.innerHTML = "";
  let today = getToday();
  let myStudents = getStudentsByTeacherId(currentUser.id);

  myStudents.forEach((s) => {
    let course = getCourseById(s.courseId);
    let isPresent = attendance[s.id]?.[today] || false;
    tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${course ? course.name : "-"}</td>
                <td>
                    <label style="margin-right:15px;"><input type="radio" name="t_att_${s.id}" value="present" ${isPresent ? "checked" : ""}> ✅ Keldi</label>
                    <label><input type="radio" name="t_att_${s.id}" value="absent" ${!isPresent ? "checked" : ""}> ❌ Kelmadi</label>
                </td>
            </tr>
        `;
  });

  myStudents.forEach((s) => {
    let radios = document.querySelectorAll(`input[name="t_att_${s.id}"]`);
    radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!attendance[s.id]) attendance[s.id] = {};
        attendance[s.id][today] = radio.value === "present";
        saveToLocal();
        renderTeacherDashboard();
      });
    });
  });
}

function renderTeacherScores() {
  let tbody = document.getElementById("teacherScoresList");
  if (!tbody) return;
  tbody.innerHTML = "";
  let myStudents = getStudentsByTeacherId(currentUser.id);

  myStudents.forEach((s) => {
    let course = getCourseById(s.courseId);
    let score = examScores[s.id] !== undefined ? examScores[s.id] : "";
    tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${course ? course.name : "-"}</td>
                <td><input type="number" class="t-score-input" data-id="${s.id}" value="${score}" min="0" max="100" style="width:80px;"></td>
            </tr>
        `;
  });

  document.querySelectorAll(".t-score-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      let id = inp.getAttribute("data-id");
      let val = parseInt(inp.value) || 0;
      val = Math.min(100, Math.max(0, val));
      examScores[id] = val;
      saveToLocal();
      renderTeacherDashboard();
    });
  });
}

function renderTeacherStudents() {
  let tbody = document.getElementById("teacherStudentsList");
  if (!tbody) return;
  tbody.innerHTML = "";
  let myStudents = getStudentsByTeacherId(currentUser.id);

  myStudents.forEach((s) => {
    let debt = getStudentDebt(s);
    tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${s.login}</td>
                <td>${(s.paid || 0).toLocaleString()} UZS}</td>
                <td style="color:${debt > 0 ? "#f87171" : "#4ade80"}">${debt > 0 ? debt.toLocaleString() : 0} UZS</td>
            </tr>
        `;
  });
}

// ==================== STUDENT FUNKSIYALARI ====================
function renderStudentPanel() {
  let student = students.find((s) => s.id === currentUser.id);
  if (!student) return;

  let course = getCourseById(student.courseId);
  let teacher = course ? getTeacherById(course.teacherId) : null;
  let monthly = getStudentMonthly(student);
  let debt = getStudentDebt(student);
  let today = getToday();
  let isPresent = attendance[student.id]?.[today] ? "✅ Keldi" : "❌ Kelmadi";
  let score =
    examScores[student.id] !== undefined
      ? examScores[student.id]
      : "qo'yilmagan";

  document.getElementById("studentName").innerHTML =
    `<i class="fas fa-user"></i> ${student.name}`;
  document.getElementById("stuName").innerHTML = student.name;
  document.getElementById("stuCourseName").innerHTML = course
    ? course.name
    : "-";
  document.getElementById("stuTeacherName").innerHTML = teacher
    ? teacher.name
    : "-";
  document.getElementById("stuMonthly").innerHTML = monthly.toLocaleString();
  document.getElementById("stuPaid").innerHTML = (
    student.paid || 0
  ).toLocaleString();
  document.getElementById("stuDebt").innerHTML =
    debt > 0
      ? `<span style="color:#f87171">${debt.toLocaleString()}</span>`
      : "0";
  document.getElementById("stuAttendanceStatus").innerHTML = isPresent;
  document.getElementById("stuScore").innerHTML = score;
}

// ==================== UI VA TABLAR ====================
function initAdminTabs() {
  let btns = document.querySelectorAll(".tab-btn");
  let contents = document.querySelectorAll(".tab-content");

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      let tab = btn.getAttribute("data-tab");
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      contents.forEach((c) => c.classList.remove("active"));
      document
        .getElementById(`admin${tab.charAt(0).toUpperCase() + tab.slice(1)}`)
        .classList.add("active");
    });
  });
}

function initTeacherTabs() {
  let btns = document.querySelectorAll(".teacher-tab");
  let contents = document.querySelectorAll(".teacher-content");

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      let tab = btn.getAttribute("data-tab");
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      contents.forEach((c) => c.classList.remove("active"));
      document.getElementById(tab).classList.add("active");
    });
  });
}

function showAdminPanel() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("adminPanel").style.display = "block";
  document.getElementById("teacherPanel").style.display = "none";
  document.getElementById("studentPanel").style.display = "none";

  renderAdminDashboard();
  renderCoursesList();
  renderStudentsList();
  renderTeachersList();
  renderAttendanceList();
  renderExamScoresList();
  renderPaymentsList();
  updateCourseTeacherSelect();
  updateStudentCourseSelect();
  updateTeacherCourseSelect();
  initAdminTabs();
}

function showTeacherPanel() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("adminPanel").style.display = "none";
  document.getElementById("teacherPanel").style.display = "block";
  document.getElementById("studentPanel").style.display = "none";

  document.getElementById("teacherName").innerHTML =
    `<i class="fas fa-chalkboard-user"></i> ${currentUser.name}`;

  renderTeacherDashboard();
  renderTeacherAttendance();
  renderTeacherScores();
  renderTeacherStudents();
  initTeacherTabs();
}

function showStudentPanel() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("adminPanel").style.display = "none";
  document.getElementById("teacherPanel").style.display = "none";
  document.getElementById("studentPanel").style.display = "block";

  renderStudentPanel();
}

function logout() {
  currentUser = null;
  document.getElementById("loginPage").style.display = "flex";
  document.getElementById("adminPanel").style.display = "none";
  document.getElementById("teacherPanel").style.display = "none";
  document.getElementById("studentPanel").style.display = "none";
  document.getElementById("loginUsername").value = "";
  document.getElementById("loginPassword").value = "";
  document.getElementById("loginError").innerHTML = "";
}

// ==================== EVENT LISTENERLAR ====================
document.getElementById("loginBtn")?.addEventListener("click", () => {
  let username = document.getElementById("loginUsername").value.trim();
  let password = document.getElementById("loginPassword").value;

  if (login(username, password)) {
    if (currentUser.role === "admin") {
      showAdminPanel();
    } else if (currentUser.role === "teacher") {
      showTeacherPanel();
    } else {
      showStudentPanel();
    }
  } else {
    document.getElementById("loginError").innerHTML =
      "❌ Login yoki parol noto'g'ri!";
  }
});

document.getElementById("adminLogoutBtn")?.addEventListener("click", logout);
document.getElementById("teacherLogoutBtn")?.addEventListener("click", logout);
document.getElementById("studentLogoutBtn")?.addEventListener("click", logout);

document.getElementById("addCourseBtn")?.addEventListener("click", () => {
  let name = document.getElementById("courseName").value.trim();
  let duration = parseInt(document.getElementById("courseDuration").value);
  let price = parseInt(document.getElementById("coursePrice").value);
  let teacherId = document.getElementById("courseTeacher").value;

  if (!name || isNaN(duration) || isNaN(price) || duration <= 0 || price <= 0) {
    alert("To'g'ri ma'lumot kiriting!");
    return;
  }

  courses.push({ id: "c" + Date.now(), name, duration, price, teacherId });
  saveToLocal();
  renderCoursesList();
  renderAdminDashboard();
  updateStudentCourseSelect();
  updateTeacherCourseSelect();

  document.getElementById("courseName").value = "";
  document.getElementById("courseDuration").value = "";
  document.getElementById("coursePrice").value = "";
});

document.getElementById("addStudentBtn")?.addEventListener("click", () => {
  let name = document.getElementById("studentName").value.trim();
  let login = document.getElementById("studentLogin").value.trim();
  let password = document.getElementById("studentPassword").value.trim();
  let courseId = document.getElementById("studentCourseSelect").value;

  if (!name || !login || !password || !courseId) {
    alert("Barcha maydonlarni to'ldiring!");
    return;
  }

  if (students.some((s) => s.login === login)) {
    alert("Bu login mavjud!");
    return;
  }

  students.push({
    id: "s" + Date.now(),
    name,
    login,
    password,
    courseId,
    paid: 0,
  });
  saveToLocal();
  renderStudentsList();
  renderAdminDashboard();
  renderAttendanceList();
  renderExamScoresList();

  document.getElementById("studentName").value = "";
  document.getElementById("studentLogin").value = "";
  document.getElementById("studentPassword").value = "";
});

document.getElementById("addTeacherBtn")?.addEventListener("click", () => {
  let name = document.getElementById("teacherName").value.trim();
  let login = document.getElementById("teacherLogin").value.trim();
  let password = document.getElementById("teacherPassword").value.trim();
  let courseId = document.getElementById("teacherCourseSelect").value;

  if (!name || !login || !password || !courseId) {
    alert("Barcha maydonlarni to'ldiring!");
    return;
  }

  if (teachers.some((t) => t.login === login)) {
    alert("Bu login mavjud!");
    return;
  }

  teachers.push({ id: "t" + Date.now(), name, login, password, courseId });
  saveToLocal();
  renderTeachersList();
  renderAdminDashboard();
  updateCourseTeacherSelect();

  document.getElementById("teacherName").value = "";
  document.getElementById("teacherLogin").value = "";
  document.getElementById("teacherPassword").value = "";
});

// Enter bilan kirish
document.getElementById("loginPassword")?.addEventListener("keypress", (e) => {
  if (e.key === "Enter") document.getElementById("loginBtn").click();
});

document.getElementById("loginUsername")?.addEventListener("keypress", (e) => {
  if (e.key === "Enter") document.getElementById("loginBtn").click();
});

// ==================== BOSHLASH ====================
loadFromLocal();
updateCourseTeacherSelect();
updateStudentCourseSelect();
updateTeacherCourseSelect();
document.getElementById("loginPage").style.display = "flex";
