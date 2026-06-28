document.addEventListener("DOMContentLoaded", function () {
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const openSidebar = document.getElementById("openSidebar");

  if (openSidebar && sidebar && sidebarBackdrop) {
    openSidebar.addEventListener("click", function () {
      sidebar.classList.add("show");
      sidebarBackdrop.classList.add("show");
    });

    sidebarBackdrop.addEventListener("click", function () {
      sidebar.classList.remove("show");
      sidebarBackdrop.classList.remove("show");
    });
  }

  document.querySelectorAll(".side-nav a").forEach(function (link) {
    link.addEventListener("click", function () {
      document.querySelectorAll(".side-nav a").forEach(function (a) {
        a.classList.remove("active");
      });

      link.classList.add("active");

      if (window.innerWidth <= 992 && sidebar && sidebarBackdrop) {
        sidebar.classList.remove("show");
        sidebarBackdrop.classList.remove("show");
      }
    });
  });

  const bentukAkuarium = document.getElementById("bentukAkuarium");
  const simBentuk = document.getElementById("simBentuk");
  const simJarakSensor = document.getElementById("simJarakSensor");
  const simTinggiAkuarium = document.getElementById("simTinggiAkuarium");

  if (bentukAkuarium) {
    bentukAkuarium.addEventListener("change", ubahBentuk);
  }

  if (simBentuk) {
    simBentuk.addEventListener("change", ubahBentukSimulasi);
  }

  if (simJarakSensor) {
    simJarakSensor.addEventListener("input", function () {
      updateRangeText();
      hitungSimulasi();
    });
  }

  if (simTinggiAkuarium) {
    simTinggiAkuarium.addEventListener("input", hitungSimulasi);
  }

  const tombol = [
    ["btnHitung", hitungLengkap],
    ["btnReset", resetHitung],
    ["btnKonversi", konversiTinggi],
    ["btnSimulasi", hitungSimulasi]
  ];

  tombol.forEach(function ([id, fungsi]) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", fungsi);
    }
  });

  document.querySelectorAll(".quiz-option").forEach(function (button) {
    button.addEventListener("click", function () {
      jawabKuis(button.dataset.benar === "true", button);
    });
  });

  ubahBentuk();
  ubahBentukSimulasi();
  hitungSimulasi();
});

function getEl(id) {
  return document.getElementById(id);
}

function angka(id) {
  const el = getEl(id);
  if (!el) return 0;
  return parseFloat(el.value) || 0;
}

function formatAngka(nilai) {
  return Number(nilai).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function setText(id, text) {
  const el = getEl(id);
  if (el) el.textContent = text;
}

function setHtml(id, html) {
  const el = getEl(id);
  if (el) el.innerHTML = html;
}

function ubahBentuk() {
  const bentuk = getEl("bentukAkuarium")?.value || "kotak";

  document.querySelectorAll(".input-kotak").forEach(function (el) {
    el.classList.toggle("d-none", bentuk !== "kotak");
  });

  document.querySelectorAll(".input-bulat").forEach(function (el) {
    el.classList.toggle("d-none", bentuk !== "bulat");
  });
}

function hitungData(bentuk, panjang, lebar, jariJari, tinggiAkuarium, jarakSensor) {
  let tinggiAir = tinggiAkuarium - jarakSensor;

  if (tinggiAir < 0) tinggiAir = 0;
  if (tinggiAir > tinggiAkuarium) tinggiAir = tinggiAkuarium;

  let volumeAirCm3 = 0;
  let kapasitasCm3 = 0;

  if (bentuk === "kotak") {
    volumeAirCm3 = panjang * lebar * tinggiAir;
    kapasitasCm3 = panjang * lebar * tinggiAkuarium;
  } else {
    volumeAirCm3 = 3.14 * jariJari * jariJari * tinggiAir;
    kapasitasCm3 = 3.14 * jariJari * jariJari * tinggiAkuarium;
  }

  const volumeLiter = volumeAirCm3 / 1000;
  const kapasitasLiter = kapasitasCm3 / 1000;
  const ruangKosongLiter = Math.max(kapasitasLiter - volumeLiter, 0);
  const persenIsi = tinggiAkuarium > 0 ? (tinggiAir / tinggiAkuarium) * 100 : 0;

  return {
    tinggiAir,
    volumeAirCm3,
    volumeLiter,
    kapasitasLiter,
    ruangKosongLiter,
    persenIsi
  };
}

function statusAir(persenIsi, batasRendah = 35, batasTinggi = 85) {
  if (persenIsi < batasRendah) {
    return {
      status: "Air Rendah",
      keterangan: "Air terlalu rendah. Sebaiknya tambahkan air agar volume akuarium kembali aman.",
      pompa: "ON",
      buzzer: "ON",
      led: "MERAH"
    };
  }

  if (persenIsi > batasTinggi) {
    return {
      status: "Air Tinggi",
      keterangan: "Air terlalu tinggi. Sebaiknya kurangi air agar akuarium tidak meluap.",
      pompa: "OFF",
      buzzer: "ON",
      led: "KUNING"
    };
  }

  return {
    status: "Air Normal",
    keterangan: "Ketinggian air berada pada batas aman untuk akuarium.",
    pompa: "OFF",
    buzzer: "OFF",
    led: "HIJAU"
  };
}

function hitungLengkap() {
  const bentuk = getEl("bentukAkuarium")?.value || "kotak";
  const tinggiAkuarium = angka("tinggiAkuarium");
  const jarakSensor = angka("jarakSensor");

  if (tinggiAkuarium <= 0) {
    setHtml("hasilKeterangan", "<strong>Data belum lengkap.</strong><br>Masukkan tinggi akuarium terlebih dahulu.");
    return;
  }

  const data = hitungData(
    bentuk,
    angka("panjang"),
    angka("lebar"),
    angka("jariJari"),
    tinggiAkuarium,
    jarakSensor
  );

  const batasRendah = angka("batasRendah") || 35;
  const batasTinggi = angka("batasTinggi") || 85;
  const status = statusAir(data.persenIsi, batasRendah, batasTinggi);

  setText("hasilTinggiAir", formatAngka(data.tinggiAir));
  setText("hasilVolumeLiter", formatAngka(data.volumeLiter));
  setText("hasilVolumeCm3", formatAngka(data.volumeAirCm3));
  setText("hasilPersen", formatAngka(data.persenIsi));

  setHtml(
    "hasilKeterangan",
    "<strong>Status: " + status.status + "</strong><br>" +
      status.keterangan + "<br>" +
      "Pompa: " + status.pompa + " | Buzzer: " + status.buzzer + " | LED: " + status.led
  );
}

function resetHitung() {
  ["panjang", "lebar", "jariJari", "tinggiAkuarium", "jarakSensor"].forEach(function (id) {
    const el = getEl(id);
    if (el) el.value = "";
  });

  setText("hasilTinggiAir", "-");
  setText("hasilVolumeLiter", "-");
  setText("hasilVolumeCm3", "-");
  setText("hasilPersen", "-");
  setText("hasilKeterangan", "Masukkan data akuarium lalu klik tombol Hitung Semua.");
}

function konversiTinggi() {
  const cm = angka("tinggiKonversi");

  setText("konversiCm", formatAngka(cm) + " cm");
  setText("konversiMeter", formatAngka(cm / 100) + " m");
  setText("konversiMm", formatAngka(cm * 10) + " mm");

  let kategori = "Rendah";
  if (cm >= 20 && cm <= 40) kategori = "Sedang / Normal";
  if (cm > 40) kategori = "Tinggi";

  setText("konversiKategori", kategori);
}

function ubahBentukSimulasi() {
  const bentuk = getEl("simBentuk")?.value || "kotak";

  document.querySelectorAll(".sim-kotak").forEach(function (el) {
    el.classList.toggle("d-none", bentuk !== "kotak");
  });

  document.querySelectorAll(".sim-bulat").forEach(function (el) {
    el.classList.toggle("d-none", bentuk !== "bulat");
  });

  hitungSimulasi();
}

function updateRangeText() {
  const jarak = angka("simJarakSensor");
  setText("simJarakText", jarak + " cm");
}

function hitungSimulasi() {
  const tinggiAkuarium = angka("simTinggiAkuarium") || 40;
  const jarakRange = getEl("simJarakSensor");

  if (jarakRange) {
    jarakRange.max = tinggiAkuarium;
    setText("simMaxText", tinggiAkuarium + " cm");

    if (angka("simJarakSensor") > tinggiAkuarium) {
      jarakRange.value = tinggiAkuarium;
    }
  }

  updateRangeText();

  const bentuk = getEl("simBentuk")?.value || "kotak";
  const data = hitungData(
    bentuk,
    angka("simPanjang"),
    angka("simLebar"),
    angka("simJariJari"),
    tinggiAkuarium,
    angka("simJarakSensor")
  );

  const status = statusAir(data.persenIsi, 35, 85);
  const persenVisual = Math.max(0, Math.min(data.persenIsi, 100));

  const waterFill = getEl("waterFill");
  const levelLine = getEl("levelLine");

  if (waterFill) waterFill.style.height = persenVisual + "%";
  if (levelLine) levelLine.style.bottom = persenVisual + "%";

  setText("simTinggiAir", formatAngka(data.tinggiAir) + " cm");
  setText("simVolumeAir", formatAngka(data.volumeLiter) + " L");
  setText("simKapasitas", formatAngka(data.kapasitasLiter) + " L");
  setText("simPersen", formatAngka(data.persenIsi) + "%");
  setText("simRuangKosong", formatAngka(data.ruangKosongLiter) + " L");
  setText("simStatus", status.status);
  setText("simPompa", status.pompa);
  setText("simBuzzer", status.buzzer);
  setText("simLed", status.led);

  setHtml(
    "simKeterangan",
    "<strong>" + status.status + "</strong><br>" +
      "Tinggi air dihitung dari tinggi akuarium dikurangi jarak sensor. " +
      status.keterangan
  );
}

function jawabKuis(benar, tombol) {
  document.querySelectorAll(".quiz-option").forEach(function (button) {
    button.classList.remove("correct", "wrong");
  });

  if (tombol) {
    tombol.classList.add(benar ? "correct" : "wrong");
  }

  setHtml(
    "hasilKuis",
    benar
      ? "<strong>Benar!</strong> Rumusnya adalah tinggi air = tinggi akuarium - jarak sensor."
      : "<strong>Belum tepat.</strong> Perhatikan kembali posisi sensor di bagian atas akuarium."
  );
}
