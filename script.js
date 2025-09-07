// ==========================
// 1. Ambil elemen dari HTML
// ==========================
const english = document.getElementsByClassName("english"); // semua kata English
const indonesia = document.getElementsByClassName("indonesia"); // semua kata Indonesia
const alertBetul = document.querySelector(".alert-betul"); // pesan kalau jawaban benar
const alertSalah = document.querySelector(".alert-salah"); // pesan kalau jawaban salah
const rightSound = document.querySelector(".right-sound"); // suara benar
const wrongSound = document.querySelector(".wrong-sound"); // suara salah
const timeElement = document.querySelector(".remain-time");
const hitungMundur = document.querySelector(".hitung-mundur");

// ==========================
// 2. Variabel skor
// ==========================
let userScore = 0; // skor awal
function updateScore(point) {
  const scoreElement = document.querySelector(".user-score"); // ambil elemen skor
  userScore += point; // tambahkan poin (positif/negatif)
  scoreElement.innerHTML = userScore; // tampilkan skor ke layar
}

// ==========================
// 3. Level management
// ==========================
let currentLevel = 1; // mulai dari level 1

// ambil semua item (English + Indonesia) di level tertentu
function getAllItems() {
  return document.querySelectorAll(
    `.game.${getLevelName(currentLevel)} .english,
     .game.${getLevelName(currentLevel)} .indonesia`
  );
}

// reset ulang kondisi elemen di level tertentu
function resetLevel(level) {
  document
    .querySelectorAll(
      `.game.${getLevelName(level)} .english,
       .game.${getLevelName(level)} .indonesia`
    )
    .forEach((el) => {
      el.style.display = "block"; // tampilkan lagi itemnya
      el.classList.remove("border", "shake"); // hapus efek border/shake
      el.setAttribute("draggable", true); // bisa di-drag lagi
    });
}

// ==========================
// 4. Skor hanya sekali per pasangan
// ==========================
let scoredPairs = {};
// contoh: {1: ["buku-Book", "meja-Table"], 2: ["rumah-House"]}

// tandai pasangan sudah diberi skor
function markPair(level, pairKey) {
  if (!scoredPairs[level]) {
    scoredPairs[level] = [];
  }
  scoredPairs[level].push(pairKey);
}

// cek apakah pasangan sudah pernah diberi skor
function hasPairScored(level, pairKey) {
  return scoredPairs[level] && scoredPairs[level].includes(pairKey);
}

// ==========================
// 5. Tombol Play Again
// ==========================
const playAgainBtn = document.querySelector(".play-again");
playAgainBtn.addEventListener("click", (e) => {
  e.preventDefault();
  gameOver.style.display = "none"; // sembunyikan layar Game Over

  showLevel(currentLevel); // tampilkan kembali level aktif
  resetLevel(currentLevel); // reset item level

  clearInterval(countdown); // hentikan timer lama
  timeLeft = 1 * 60; // atur ulang timer (1 menit)
  startTimer(); // mulai ulang timer

  // refresh elemen di level aktif
  getAllItems().forEach((el) => {
    el.style.display = "block";
    el.classList.remove("border", "shake");
    el.setAttribute("draggable", true);
  });
});

// ==========================
// 6. Fungsi untuk menampilkan level
// ==========================
function showLevel(level) {
  // sembunyikan semua game
  document.querySelectorAll(".game").forEach((g) => (g.style.display = "none"));

  let game = document.querySelector(`.game.${getLevelName(level)}`);
  if (game) {
    game.style.display = "block"; // tampilkan level tertentu
  }

  // aktifkan ulang item di level aktif
  document.querySelectorAll(`.game.${getLevelName(currentLevel)} .english, .game.${getLevelName(currentLevel)} .indonesia`).forEach((el) => {
    el.style.display = "block";
    el.classList.remove("border", "shake");
    el.setAttribute("draggable", true);
  });
}

// mapping angka level ke nama class
function getLevelName(level) {
  switch (level) {
    case 1:
      return "satu";
    case 2:
      return "dua";
    case 3:
      return "tiga";
    case 4:
      return "empat";
    case 5:
      return "lima";
    case 6:
      return "enam";
    default:
      return "";
  }
}

// ==========================
// 7. Cek kemenangan level
// ==========================
function checkWin() {
  // cek apakah masih ada item English yang kelihatan
  const englishVisible = Array.from(document.querySelectorAll(".game." + getLevelName(currentLevel) + " .english")).some((el) => el.offsetParent !== null);

  // cek apakah masih ada item Indonesia yang kelihatan
  const indonesiaVisible = Array.from(document.querySelectorAll(".game." + getLevelName(currentLevel) + " .indonesia")).some((el) => el.offsetParent !== null);

  // kalau semua sudah habis (tidak ada yang kelihatan)
  if (!englishVisible && !indonesiaVisible) {
    setTimeout(() => {
      alert("🎉 Selamat anda berhasil menyelesaikan level " + currentLevel + "!");

      currentLevel++; // naik level
      if (currentLevel <= 6) {
        showLevel(currentLevel); // tampilkan level berikutnya

        clearInterval(countdown); // reset timer
        timeLeft = 1 * 40;
        startTimer();
      } else {
        alert("🎉 Semua level selesai! Game clear!");
        clearInterval(countdown); // stop timer kalau semua selesai
      }
    }, 500);
  }
}

// ==========================
// 8. Drag & Drop
// ==========================
let selected = null; // elemen yang sedang di-drag
let allItems = document.querySelectorAll(".english, .indonesia");

// event saat mulai drag
allItems.forEach((item) => {
  item.addEventListener("dragstart", function () {
    selected = this; // simpan elemen yang di-drag
  });
});

// event untuk semua target drop
allItems.forEach((target) => {
  target.addEventListener("dragover", function (e) {
    e.preventDefault();
    this.classList.add("border"); // kasih border saat diseret di atas target
  });

  target.addEventListener("dragleave", function (e) {
    e.preventDefault();
    this.classList.remove("border"); // hapus border kalau keluar
  });

  target.addEventListener("drop", function (e) {
    e.preventDefault();

    if (!selected || selected === this) {
      this.classList.remove("border");
      return; // cegah drop ke diri sendiri
    }

    // cek tipe elemen (English/Indonesia)
    let isSelectedIndo = selected.classList.contains("indonesia");
    let isSelectedEng = selected.classList.contains("english");
    let isTargetIndo = this.classList.contains("indonesia");
    let isTargetEng = this.classList.contains("english");

    let match = false;

    // drag Indonesia → English
    if (isSelectedIndo && isTargetEng) {
      let indonesiaItem = selected.dataset.indonesia.toLowerCase();
      let englishItem = this.dataset.english.toLowerCase();
      match = indonesiaItem === englishItem;
    }

    // drag English → Indonesia
    if (isSelectedEng && isTargetIndo) {
      let englishItem = selected.dataset.english.toLowerCase();
      let indonesiaItem = this.dataset.indonesia.toLowerCase();
      match = englishItem === indonesiaItem;
    }

    if (match) {
      // bikin kunci pasangan biar unik
      let pairKey = isSelectedEng ? selected.dataset.english + "-" + this.dataset.indonesia : selected.dataset.indonesia + "-" + this.dataset.english;

      // tambahkan skor kalau belum pernah
      if (!hasPairScored(currentLevel, pairKey)) {
        updateScore(100);
        markPair(currentLevel, pairKey);
      }

      rightSound.play(); // mainkan suara benar

      this.classList.add("delete"); // sembunyikan target
      selected.classList.add("delete"); // sembunyikan item yang di-drag

      setTimeout(() => {
        alertBetul.style.display = "block"; // tampilkan pesan benar
      }, 100);

      setTimeout(() => {
        alertBetul.style.display = "none"; // sembunyikan pesan
        checkWin(); // cek apakah sudah menang level
      }, 3000);
    } else {
      // kalau salah
      this.classList.add("shake"); // animasi salah
      wrongSound.play(); // mainkan suara salah
      setTimeout(() => {
        alertSalah.style.display = "block";
      }, 500);

      setTimeout(() => {
        alertSalah.style.display = "none";
      }, 2000);
      this.addEventListener(
        "animationend",
        () => {
          this.classList.remove("shake"); // hapus efek shake setelah selesai
        },
        { once: true }
      );

      updateScore(-50); // kurangi skor
    }

    this.classList.remove("border"); // hapus border
    selected = null; // reset pilihan
  });
});

// ==========================
// 9. TIMER
// ==========================
let timeLeft = 1 * 40; // waktu 1 menit (bisa diubah)
let countdown;
const timerElement = document.querySelector(".timer"); // elemen timer di HTML
const gameOver = document.querySelector(".game-over");
let gameEnded = false; // flag untuk mencegah 2 alert muncul bersamaan

function startTimer() {
  countdown = setInterval(() => {
    let minutes = Math.floor(timeLeft / 60); // hitung menit
    let seconds = timeLeft % 60; // hitung detik
    if (seconds < 10) seconds = "0" + seconds; // format detik jadi 2 digit

    timerElement.innerHTML = `${minutes}:${seconds}`; // tampilkan ke layar

    if (timeLeft <= 0) {
      clearInterval(countdown); // stop timer

      gameOver.style.display = "flex"; // tampilkan layar game over

      // disable drag & drop setelah waktu habis
      allItems.forEach((item) => {
        item.setAttribute("draggable", false);
      });
      // hentikan blinking saat game over
      timeElement.classList.remove("blink");
      hitungMundur.pause();
    } else if (timeLeft <= 4) {
      allItems.forEach((item) => {
        item.setAttribute("draggable", false);
      });
    } else if (timeLeft <= 5) {
      timeElement.classList.add("blink");

      hitungMundur.play();
    } else {
      timeElement.classList.remove("blink");
    }

    timeLeft--; // kurangi waktu tiap detik
  }, 1000);
}
startTimer();
