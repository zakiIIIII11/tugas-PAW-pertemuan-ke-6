import "./style.css";
import dayjs from "dayjs";
import "dayjs/locale/id";
import type {
  DaftarTugas,
  FilterStatus,
  StatusTugas,
  TugasKuliah,
} from "./types";
import { cariBerdasarkanId } from "./types";
import { StorageManager } from "./storage";

dayjs.locale("id");

// Mengambil Environment Variables non-rahasia dari .env
const APP_NAME: string = import.meta.env.VITE_APP_NAME || "Daftar Tugas Kuliah";
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || "1.0.0";
const AUTHOR_NAME: string = import.meta.env.VITE_AUTHOR_NAME || "Mahasiswa";

// Inisialisasi penyimpanan berbasis Generics
const storage = new StorageManager<TugasKuliah>("tugas_kuliah_v1");

const dataDefault: DaftarTugas = [
  {
    id: "tugas-1",
    judul: "Praktikum Git, TypeScript, dan Vite",
    mataKuliah: "Pengembangan Aplikasi Web",
    sks: 3,
    deadline: dayjs().add(3, "day").format("YYYY-MM-DD"),
    selesai: false,
    status: "Belum Selesai",
  },
  {
    id: "tugas-2",
    judul: "Merancang ERD Sistem Informasi",
    mataKuliah: "Basis Data",
    sks: 3,
    deadline: dayjs().subtract(1, "day").format("YYYY-MM-DD"),
    selesai: true,
    status: "Selesai",
  },
];

let daftarTugas: DaftarTugas = storage.muat(dataDefault);
let filterAktif: FilterStatus = "Semua";

// Seleksi Elemen DOM
const appTitleEl = document.getElementById("app-title") as HTMLElement;
const appVersionEl = document.getElementById("app-version") as HTMLElement;
const footerInfoEl = document.getElementById("footer-info") as HTMLElement;

const formEl = document.getElementById("task-form") as HTMLFormElement;
const formHeadingEl = document.getElementById("form-heading") as HTMLElement;
const taskIdInput = document.getElementById("task-id") as HTMLInputElement;
const judulInput = document.getElementById("judul") as HTMLInputElement;
const matkulInput = document.getElementById("mata-kuliah") as HTMLInputElement;
const sksInput = document.getElementById("sks") as HTMLInputElement;
const deadlineInput = document.getElementById("deadline") as HTMLInputElement;
const submitBtn = document.getElementById("submit-btn") as HTMLButtonElement;
const cancelBtn = document.getElementById("cancel-btn") as HTMLButtonElement;

const taskListEl = document.getElementById("task-list") as HTMLUListElement;
const statTotalEl = document.getElementById("stat-total") as HTMLElement;
const statPendingEl = document.getElementById("stat-pending") as HTMLElement;
const statDoneEl = document.getElementById("stat-done") as HTMLElement;
const filterButtons =
  document.querySelectorAll<HTMLButtonElement>(".filter-btn");

// Set info dari Environment Variables
document.title = `${APP_NAME} (v${APP_VERSION})`;
appTitleEl.textContent = APP_NAME;
appVersionEl.textContent = `v${APP_VERSION}`;
footerInfoEl.textContent = `Dibuat oleh ${AUTHOR_NAME} • ${APP_NAME} v${APP_VERSION}`;
deadlineInput.value = dayjs().add(2, "day").format("YYYY-MM-DD");

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function updateStatistik(): void {
  const total: number = daftarTugas.length;
  const selesaiCount: number = daftarTugas.filter((t) => t.selesai).length;
  const belumCount: number = total - selesaiCount;

  statTotalEl.textContent = String(total);
  statDoneEl.textContent = String(selesaiCount);
  statPendingEl.textContent = String(belumCount);
}

function resetForm(): void {
  formEl.reset();
  taskIdInput.value = "";
  sksInput.value = "3";
  deadlineInput.value = dayjs().add(2, "day").format("YYYY-MM-DD");
  formHeadingEl.textContent = "Tambah Tugas Baru";
  submitBtn.textContent = "Tambah Tugas";
  cancelBtn.classList.add("hidden");
}

function renderTugas(): void {
  updateStatistik();

  const tugasTerfilter: DaftarTugas = daftarTugas.filter((tugas) => {
    if (filterAktif === "Semua") return true;
    return tugas.status === filterAktif;
  });

  if (tugasTerfilter.length === 0) {
    taskListEl.innerHTML = `
      <li class="empty-state">
        Tidak ada tugas pada kategori <strong>${filterAktif}</strong>.
      </li>
    `;
    return;
  }

  taskListEl.innerHTML = tugasTerfilter
    .map((tugas) => {
      const tanggalFormatted = dayjs(tugas.deadline).format("DD MMM YYYY");
      const statusClass = tugas.selesai ? "badge-done" : "badge-pending";
      const itemClass = tugas.selesai ? "task-item completed" : "task-item";

      return `
        <li class="${itemClass}" data-id="${tugas.id}">
          <div class="task-content">
            <div class="task-top">
              <span class="badge-status ${statusClass}">${tugas.status}</span>
              <span class="task-course">${escapeHtml(tugas.mataKuliah)} (${tugas.sks} SKS)</span>
            </div>
            <h3 class="task-title">${escapeHtml(tugas.judul)}</h3>
            <p class="task-deadline">Deadline: ${tanggalFormatted}</p>
          </div>
          <div class="task-actions">
            <button type="button" class="btn btn-sm btn-toggle" data-action="toggle" data-id="${tugas.id}">
              ${tugas.selesai ? "Tandai Belum Selesai" : "Tandai Selesai"}
            </button>
            <button type="button" class="btn btn-sm btn-edit" data-action="edit" data-id="${tugas.id}">
              Edit
            </button>
            <button type="button" class="btn btn-sm btn-danger" data-action="delete" data-id="${tugas.id}">
              Hapus
            </button>
          </div>
        </li>
      `;
    })
    .join("");
}

// Event: Tambah atau Edit Tugas
formEl.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();

  const idEdit = taskIdInput.value.trim();
  const judul = judulInput.value.trim();
  const mataKuliah = matkulInput.value.trim();
  const sks = Number(sksInput.value);
  const deadline = deadlineInput.value;

  if (!judul || !mataKuliah || !deadline) return;

  if (idEdit) {
    // Mode Edit menggunakan generic helper
    const target = cariBerdasarkanId(daftarTugas, idEdit);
    if (target) {
      target.judul = judul;
      target.mataKuliah = mataKuliah;
      target.sks = sks;
      target.deadline = deadline;
    }
  } else {
    // Mode Tambah
    const statusBaru: StatusTugas = "Belum Selesai";
    const tugasBaru: TugasKuliah = {
      id: `tugas-${Date.now()}`,
      judul,
      mataKuliah,
      sks,
      deadline,
      selesai: false,
      status: statusBaru,
    };
    daftarTugas.unshift(tugasBaru);
  }

  storage.simpan(daftarTugas);
  resetForm();
  renderTugas();
});

cancelBtn.addEventListener("click", () => {
  resetForm();
});

// Event: Aksi pada setiap item tugas (Toggle, Edit, Hapus)
taskListEl.addEventListener("click", (event: MouseEvent) => {
  const targetEl = event.target as HTMLElement;
  const button = targetEl.closest<HTMLButtonElement>("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  if (!id) return;

  if (action === "toggle") {
    const tugas = cariBerdasarkanId(daftarTugas, id);
    if (tugas) {
      tugas.selesai = !tugas.selesai;
      tugas.status = tugas.selesai ? "Selesai" : "Belum Selesai";
      storage.simpan(daftarTugas);
      renderTugas();
    }
  } else if (action === "edit") {
    const tugas = cariBerdasarkanId(daftarTugas, id);
    if (tugas) {
      taskIdInput.value = tugas.id;
      judulInput.value = tugas.judul;
      matkulInput.value = tugas.mataKuliah;
      sksInput.value = String(tugas.sks);
      deadlineInput.value = tugas.deadline;

      formHeadingEl.textContent = "Edit Tugas Kuliah";
      submitBtn.textContent = "Simpan Perubahan";
      cancelBtn.classList.remove("hidden");
      formEl.scrollIntoView({ behavior: "smooth" });
    }
  } else if (action === "delete") {
    daftarTugas = daftarTugas.filter((t) => t.id !== id);
    storage.simpan(daftarTugas);
    renderTugas();
  }
});

// Event: Filter Status
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterAktif = (btn.dataset.filter as FilterStatus) || "Semua";
    renderTugas();
  });
});

// Render awal
renderTugas();
