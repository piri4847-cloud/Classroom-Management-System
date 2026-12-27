const STORAGE_KEY = "cms_state_v1";

const defaultState = {
  rooms: [
    { id: "IT-301", building: "อาคาร 3", capacity: 40, equipment: "โปรเจคเตอร์, PC 40 เครื่อง", status: "ว่าง" },
    { id: "IT-302", building: "อาคาร 3", capacity: 35, equipment: "โปรเจคเตอร์, แอร์", status: "กำลังใช้งาน" },
    { id: "IT-303", building: "อาคาร 3", capacity: 40, equipment: "Smart Board, PC 40 เครื่อง", status: "ว่าง" },
    { id: "NET-101", building: "อาคารปฏิบัติการ", capacity: 30, equipment: "Switch, Router, โปรเจคเตอร์", status: "ปิดปรับปรุง" }
  ],
  schedules: [
    { time: "08:30 - 10:30", course: "DevOps & Git Workflow", room: "IT-302", teacher: "อ.ที่ปรึกษา" },
    { time: "10:30 - 12:30", course: "Database Management", room: "IT-301", teacher: "อ.ที่ปรึกษา" },
    { time: "13:30 - 15:30", course: "Web System Design", room: "IT-303", teacher: "อ.ที่ปรึกษา" }
  ],
  students: [
    { code: "69319010005", name: "ชัยชนะ ขัดผาบ", role: "หัวหน้ากลุ่ม", status: "มาเรียน" },
    { code: "69319010037", name: "อาคิรา เปี้ยสืบ", role: "ผู้ทดสอบระบบ", status: "มาเรียน" },
    { code: "69319010032", name: "พลวรรธษ์ คำตา", role: "ทำระบบ", status: "มาเรียน" },
    { code: "69319010036", name: "วรชาติ ศรีชัยวงศ์", role: "ดูแลหลังบ้าน", status: "มาเรียน" },
    { code: "69319010034", name: "พิริยากร ทอนช่วย", role: "ออกแบบระบบ", status: "มาเรียน" }
  ],
  announcements: [
    {
      title: "เริ่มต้นพัฒนา Classroom Management System",
      body: "กรุณาทำงานบน branch feature/... และเปิด Pull Request เข้า develop ก่อนรวมเข้า main",
      date: "27 ธ.ค. 2569"
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function setupTabs() {
  const buttons = document.querySelectorAll(".nav-btn");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => p.classList.toggle("active", p.id === target));
    });
  });
}

function statusBadgeClass(status) {
  if (status === "ว่าง" || status === "มาเรียน") return "badge-ok";
  if (status === "กำลังใช้งาน" || status === "สาย" || status === "ลา") return "badge-warn";
  return "badge-err";
}

function renderStats() {
  const totalRooms = state.rooms.length;
  const freeRooms = state.rooms.filter((r) => r.status === "ว่าง").length;
  const presentCount = state.students.filter((s) => s.status === "มาเรียน").length;
  const rate = state.students.length ? Math.round((presentCount / state.students.length) * 100) : 0;

  document.getElementById("stat-total-rooms").textContent = totalRooms;
  document.getElementById("stat-free-rooms").textContent = freeRooms;
  document.getElementById("stat-attendance-rate").textContent = `${rate}%`;
  document.getElementById("stat-announcements").textContent = state.announcements.length;
}

function renderSchedule() {
  const tbody = document.getElementById("schedule-tbody");
  tbody.innerHTML = state.schedules
    .map(
      (s) => `
      <tr>
        <td>${s.time}</td>
        <td>${s.course}</td>
        <td><strong>${s.room}</strong></td>
        <td>${s.teacher}</td>
      </tr>`
    )
    .join("");
}

function nextRoomStatus(current) {
  const order = ["ว่าง", "กำลังใช้งาน", "ปิดปรับปรุง"];
  return order[(order.indexOf(current) + 1) % order.length];
}

function renderRooms() {
  const q = document.getElementById("room-search").value.trim().toLowerCase();
  const filter = document.getElementById("room-status-filter").value;
  const tbody = document.getElementById("rooms-tbody");

  const filtered = state.rooms.filter((r) => {
    const matchText =
      r.id.toLowerCase().includes(q) ||
      r.building.toLowerCase().includes(q) ||
      r.equipment.toLowerCase().includes(q);
    const matchStatus = filter === "all" || r.status === filter;
    return matchText && matchStatus;
  });

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr>
        <td><strong>${r.id}</strong></td>
        <td>${r.building}</td>
        <td>${r.capacity}</td>
        <td>${r.equipment}</td>
        <td><span class="badge ${statusBadgeClass(r.status)}">${r.status}</span></td>
        <td>
          <button class="btn btn-ghost" type="button" onclick="toggleRoomStatus('${r.id}')">
            เปลี่ยนสถานะ
          </button>
        </td>
      </tr>`
    )
    .join("");
}

window.toggleRoomStatus = function (roomId) {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room) return;
  room.status = nextRoomStatus(room.status);
  saveState();
  renderRooms();
  renderStats();
};

function renderAttendance() {
  const tbody = document.getElementById("attendance-tbody");
  tbody.innerHTML = state.students
    .map(
      (s, i) => `
      <tr>
        <td>${s.code}</td>
        <td>${s.name}</td>
        <td>${s.role}</td>
        <td>
          <select data-student-index="${i}" class="attendance-select">
            ${["มาเรียน", "สาย", "ลา", "ขาด"]
              .map((opt) => `<option value="${opt}" ${s.status === opt ? "selected" : ""}>${opt}</option>`)
              .join("")}
          </select>
        </td>
      </tr>`
    )
    .join("");
}

function setupAttendanceSave() {
  document.getElementById("save-attendance-btn").addEventListener("click", () => {
    document.querySelectorAll(".attendance-select").forEach((sel) => {
      const idx = Number(sel.dataset.studentIndex);
      state.students[idx].status = sel.value;
    });
    saveState();
    renderStats();

    const feedback = document.getElementById("attendance-feedback");
    feedback.textContent = "บันทึกการเช็กชื่อเรียบร้อยแล้ว";
    setTimeout(() => {
      feedback.textContent = "";
    }, 3000);
  });
}

function renderAnnouncements() {
  const html = state.announcements
    .map(
      (a) => `
      <article class="announce-item">
        <h4>${a.title}</h4>
        <p>${a.body}</p>
        <small>โพสต์เมื่อ ${a.date}</small>
      </article>`
    )
    .join("");

  document.getElementById("announcements-list").innerHTML = html;
  document.getElementById("dashboard-announcements").innerHTML = state.announcements
    .slice(0, 2)
    .map(
      (a) => `
      <article class="announce-item">
        <strong>${a.title}</strong>
        <p>${a.body}</p>
      </article>`
    )
    .join("");
}

function setupAnnouncementForm() {
  document.getElementById("announcement-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const titleInput = document.getElementById("announce-title");
    const bodyInput = document.getElementById("announce-body");

    state.announcements.unshift({
      title: titleInput.value.trim(),
      body: bodyInput.value.trim(),
      date: new Date().toLocaleDateString("th-TH")
    });

    titleInput.value = "";
    bodyInput.value = "";
    saveState();
    renderAnnouncements();
    renderStats();
  });
}

function renderTeam() {
  document.getElementById("team-tbody").innerHTML = state.students
    .map(
      (s) => `
      <tr>
        <td>${s.code}</td>
        <td>${s.name}</td>
        <td>${s.role}</td>
      </tr>`
    )
    .join("");
}

setupTabs();
document.getElementById("room-search").addEventListener("input", renderRooms);
document.getElementById("room-status-filter").addEventListener("change", renderRooms);
setupAttendanceSave();
setupAnnouncementForm();

renderStats();
renderSchedule();
renderRooms();
renderAttendance();
renderAnnouncements();
renderTeam();