// ================= VALIDASI SCREENING =================
const screeningSelects = document.querySelectorAll("#screeningSection select");
const lanjutBtn = document.getElementById("lanjutBtn");

screeningSelects.forEach((select) => {
  select.addEventListener("change", checkForm);
});

function checkForm() {
  let allFilled = true;
  screeningSelects.forEach((select) => {
    if (select.value === "") allFilled = false;
  });
  lanjutBtn.disabled = !allFilled;
}

function goToUpload() {
  document.getElementById("screeningSection").style.display = "none";
  document.getElementById("uploadSection").style.display = "block";
}

// ================= PREVIEW =================
document.getElementById("imageInput").addEventListener("change", function () {
  const file = this.files[0];
  const preview = document.getElementById("imagePreview");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.innerHTML = `
        <div class="preview-box">
          <img src="${e.target.result}" class="preview-img">
        </div>
      `;
    };
    reader.readAsDataURL(file);
  }
});

// ================= ANALYZE =================
async function analyze() {
  const file = document.getElementById("imageInput").files[0];
  const warna = document.getElementById("warnaUpload").value;
  const resultBox = document.getElementById("finalResult");
  const btn = document.getElementById("btn");

  if (!warna) return alert("Pilih warna ingus terlebih dahulu!");
  if (!file) return alert("Upload gambar dulu!");

  btn.disabled = true;
  btn.innerText = "Menganalisis...";

  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await fetch("/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      resultBox.innerHTML = `<div class="error-card">${data.message}</div>`;
      return;
    }

    let aiText = data.result || "";
    let lowerText = aiText.toLowerCase();

    if (
      !lowerText.includes("ingus") &&
      !lowerText.includes("mucus") &&
      !lowerText.includes("lendir")
    ) {
      resultBox.innerHTML = `
        <div class="error-card">
          ⚠️ Gambar tidak terdeteksi sebagai sampel ingus.
        </div>
      `;
    } else {
      let score = 0;

      const durasi = document.getElementById("durasi").value;
      const nyeri = document.getElementById("nyeri").value;
      const tersumbat = document.getElementById("tersumbat").value;

      if (durasi === "Lebih dari 7 hari") score += 25;
      else if (durasi === "4-7 hari") score += 15;

      if (nyeri === "Sering dan cukup parah") score += 25;
      else if (nyeri === "Kadang-kadang") score += 10;

      if (tersumbat === "Sangat parah hingga sulit bernapas") score += 20;
      else if (tersumbat === "Sedang") score += 10;

      if (warna === "Hijau" || warna === "Kuning") score += 20;
      else if (warna === "Coklat" || warna === "Oranye") score += 15;
      else if (warna === "Merah") score += 25;

      if (lowerText.includes("peradangan") || lowerText.includes("infeksi"))
        score += 10;

      if (score > 100) score = 100;

      let kesimpulan =
        score < 35
          ? "Pilek Biasa"
          : score < 70
            ? "Kemungkinan Sinusitis Ringan"
            : "Kemungkinan Sinusitis";

      resultBox.innerHTML = `
        <div class="result-card">
          <h3>📊 Peluang Sinusitis</h3>
          <div class="confidence">${score}%</div>

          <h3>🩺 Kesimpulan</h3>
          <p><strong>${kesimpulan}</strong></p>

          <div>${aiText.replace(/\n/g, "<br>")}</div>

          <p class="disclaimer">
            *Bukan diagnosis medis. Konsultasikan ke dokter bila perlu.
          </p>
        </div>
      `;
    }

    // PINDAH KE HALAMAN RESULT
    document.getElementById("uploadSection").style.display = "none";
    document.getElementById("resultSection").style.display = "block";
  } catch (error) {
    resultBox.innerHTML = `
      <div class="error-card">
        Terjadi error koneksi ke server
      </div>
    `;
  }

  btn.disabled = false;
  btn.innerText = "Scan Sekarang";
}

// ================= RESET =================
function resetScan() {
  document.getElementById("resultSection").style.display = "none";
  document.getElementById("uploadSection").style.display = "none";
  document.getElementById("screeningSection").style.display = "block";

  document.getElementById("imageInput").value = "";
  document.getElementById("imagePreview").innerHTML = "";
  document.getElementById("finalResult").innerHTML = "";
  document.getElementById("warnaUpload").value = "";
  document.getElementById("durasi").value = "";
  document.getElementById("nyeri").value = "";
  document.getElementById("tersumbat").value = "";

  lanjutBtn.disabled = true;
}
function showPage(pageId) {
  const pages = document.querySelectorAll(".page");
  pages.forEach((page) => page.classList.remove("active"));
  document.getElementById(pageId).classList.add("active");
}
