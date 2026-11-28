// ===== الخطوة 2: Class + Encapsulation + Private Fields + set =====
class Student {
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    if (!name || name.trim() === "") {
      throw new Error("⚠️ من فضلك أدخل اسم الطالب");
    }
    this.name = name.trim();
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة تحقق واحدة لكل الدرجات والحضور
  validateGrade(value, label) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`⚠️ ${label} لا يمكن أن يكون فارغاً`);
    }
    value = Number(value);
    if (isNaN(value)) {
      throw new Error(`⚠️ ${label} يجب أن يكون رقماً`);
    }
    if (value < 0 || value > 100) {
      throw new Error(`⚠️ ${label} يجب أن تكون بين 0 و 100`);
    }
    return value;
  }

  set grade1(v) { this.#grade1 = this.validateGrade(v, "درجة المادة الأولى"); }
  get grade1() { return this.#grade1; }

  set grade2(v) { this.#grade2 = this.validateGrade(v, "درجة المادة الثانية"); }
  get grade2() { return this.#grade2; }

  set grade3(v) { this.#grade3 = this.validateGrade(v, "درجة المادة الثالثة"); }
  get grade3() { return this.#grade3; }

  set attendance(v) { this.#attendance = this.validateGrade(v, "نسبة الحضور"); }
  get attendance() { return this.#attendance; }

  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }

  getStatus() {
    const avg = this.getAverage();
    if (avg >= 50) return "✅ ناجح";
    if (avg >= 40) return "⚠️ متعثر - يحتاج رأفة";
    return "❌ راسب";
  }
}

// ===== الخطوة 3: DOM + studentsList =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const studentsListDiv = document.getElementById("studentsListDiv");
const reportDiv = document.getElementById("reportDiv");
const countBadge = document.getElementById("countBadge");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
  successBox.classList.add("d-none");
}

function showSuccess(msg) {
  successBox.textContent = msg;
  successBox.classList.remove("d-none");
  errorBox.classList.add("d-none");
}

function clearInputs() {
  nameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
}

function renderStudents() {
  countBadge.textContent = studentsList.length;
  if (studentsList.length === 0) {
    studentsListDiv.innerHTML = `<p class="text-muted text-center">لا يوجد طلاب بعد...</p>`;
    return;
  }
  studentsListDiv.innerHTML = studentsList.map((s, i) => `
    <div class="student-item d-flex justify-content-between align-items-center border-bottom py-2">
      <div>
        <b>${i + 1}. ${s.name}</b>
        <small class="d-block text-muted">درجات: ${s.grade1} - ${s.grade2} - ${s.grade3} | حضور: ${s.attendance}%</small>
      </div>
      <div class="text-end">
        <span class="badge bg-info">متوسط: ${s.getAverage().toFixed(1)}</span>
        <small class="d-block mt-1">${s.getStatus()}</small>
      </div>
    </div>
  `).join("");
}

// ===== زر إضافة طالب - Try / Catch =====
addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();
    clearInputs();
    showSuccess(`تم إضافة الطالب ${student.name} بنجاح ✅`);

  } catch (error) {
    // بنمسك الخطأ اللي رماه الـ set ونعرضه في الشاشة مش الكونسول
    showError(error.message);
  }
};

// ===== الخطوة 4: لجنة الرأفة - Filter / Map / Reduce =====
mercyBtn.onclick = function () {
  if (studentsList.length === 0) {
    reportDiv.innerHTML = `<div class="alert alert-warning">لا يوجد طلاب لعرض التقرير</div>`;
    return;
  }

  // 1. Filter: المتعثرين من 40 لـ 49
  const struggling = studentsList.filter(s => {
    const avg = s.getAverage();
    return avg >= 40 && avg <= 49;
  });

  // 2. Map: +5 درجات رأفة
  const afterMercy = struggling.map(s => ({
    name: s.name,
    oldAvg: s.getAverage(),
    newAvg: s.getAverage() + 5
  }));

  // 3. Reduce: المتوسط العام بعد الرأفة + حماية القسمة على صفر
  const total = afterMercy.reduce((sum, s) => sum + s.newAvg, 0);
  const generalAvg = afterMercy.length > 0 ? (total / afterMercy.length).toFixed(2) : 0;

  // 4. الطباعة بـ Template Literals ${}
  if (afterMercy.length === 0) {
    reportDiv.innerHTML = `
      <div class="alert alert-success">
        <h5>🎉 لا يوجد طلاب متعثرين!</h5>
        <p>كل الطلاب ناجحين أو راسبين بشكل نهائي، لا أحد يحتاج رأفة.</p>
      </div>`;
    return;
  }

  reportDiv.innerHTML = `
    <div class="alert alert-warning">
      <h5>⚖️ تقرير لجنة الرأفة</h5>
      <p><b>عدد الطلاب المتعثرين:</b> ${afterMercy.length} طالب</p>
      <p><b>المتوسط العام بعد الرأفة:</b> ${generalAvg}</p>
    </div>
    <table class="table table-striped">
      <thead><tr><th>الاسم</th><th>المتوسط قبل</th><th>المتوسط بعد +5</th><th>الحالة</th></tr></thead>
      <tbody>
        ${afterMercy.map(s => `
          <tr>
            <td>${s.name}</td>
            <td>${s.oldAvg.toFixed(1)}</td>
            <td><b class="text-success">${s.newAvg.toFixed(1)}</b></td>
            <td>✅ ناجح بعد الرأفة</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
};






















































































































































































































