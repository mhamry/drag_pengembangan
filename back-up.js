const english = document.getElementsByClassName("english");
const indonesia = document.getElementsByClassName("indonesia");
const alertBetul = document.querySelector(".alert-betul");
const alertSalah = document.querySelector(".alert-salah");
const rightSound = document.querySelector(".right-sound");
const wrongSound = document.querySelector(".wrong-sound");

let userScore = 0;
function updateScore(point) {
  const scoreElement = document.querySelector(".user-score");
  userScore += point;
  scoreElement.innerHTML = userScore;
}

let currentLevel = 1; // mulai dari game satu

function getAllItems() {
  return document.querySelectorAll(
    `.game.${getLevelName(currentLevel)} .english,
     .game.${getLevelName(currentLevel)} .indonesia`
  );
}

function resetLevel(level) {
  document
    .querySelectorAll(
      `.game.${getLevelName(level)} .english,
       .game.${getLevelName(level)} .indonesia`
    )
    .forEach((el) => {
      el.style.display = "block";
      el.classList.remove("border", "shake");
      el.setAttribute("draggable", true);
    });
}
//tidak ada score pada level ulang

// Simpan pasangan yang sudah diberi skor (per level)
let scoredPairs = {};
// contoh struktur: {1: ["buku-Book", "meja-Table"], 2: ["rumah-House"]}
function markPair(level, pairKey) {
  if (!scoredPairs[level]) {
    scoredPairs[level] = [];
  }
  scoredPairs[level].push(pairKey);
}
function hasPairScored(level, pairKey) {
  return scoredPairs[level] && scoredPairs[level].includes(pairKey);
}

//tombol play again
const playAgainBtn = document.querySelector(".play-again");
playAgainBtn.addEventListener("click", (e) => {
  e.preventDefault();
  // sembunyikan layar Game Over
  gameOver.style.display = "none";

  // tampilkan kembali level aktif
  showLevel(currentLevel);
  resetLevel(currentLevel);

  // reset timer
  clearInterval(countdown);
  timeLeft = 1 * 60; // contoh 1 menit
  startTimer();

  // refresh elemen level aktif
  getAllItems().forEach((el) => {
    el.style.display = "block";
    el.classList.remove("border", "shake");
    el.setAttribute("draggable", true);
  });
});

function showLevel(level) {
  // sembunyikan semua game
  document.querySelectorAll(".game").forEach((g) => (g.style.display = "none"));

  const playAgain = document.querySelector(".play-again");
  let game = document.querySelector(`.game.${getLevelName(level)}`);
  if (game) {
    game.style.display = "flex";
  }

  // aktifkan kembali drag & tampilkan item level aktif yang sempat disembunyikan
  document.querySelectorAll(`.game.${getLevelName(currentLevel)} .english, .game.${getLevelName(currentLevel)} .indonesia`).forEach((el) => {
    el.style.display = "block";
    el.classList.remove("border", "shake");
    el.setAttribute("draggable", true);
  });
}

function getLevelName(level) {
  // mapping angka ke nama class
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

function checkWin() {
  const englishVisible = Array.from(document.querySelectorAll(".game." + getLevelName(currentLevel) + " .english")).some((el) => el.offsetParent !== null);

  const indonesiaVisible = Array.from(document.querySelectorAll(".game." + getLevelName(currentLevel) + " .indonesia")).some((el) => el.offsetParent !== null);

  if (!englishVisible && !indonesiaVisible) {
    setTimeout(() => {
      alert("🎉 Selamat anda menang level " + currentLevel + "!");

      currentLevel++;
      if (currentLevel <= 6) {
        showLevel(currentLevel); // tampilkan level berikutnya

        // 🔥 reset timer di sini
        clearInterval(countdown);
        timeLeft = 1 * 60; // balik ke 2 menit (atau ubah sesuai kebutuhan)
        startTimer();
      } else {
        alert("🎉 Semua level selesai! Game clear!");
        clearInterval(countdown); // stop timer kalau semua selesai
      }
    }, 500);
  }
}

let selected = null;

// Semua elemen bisa di-drag
let allItems = document.querySelectorAll(".english, .indonesia");

allItems.forEach((item) => {
  item.addEventListener("dragstart", function () {
    selected = this;
  });
});

// Semua elemen bisa jadi target drop juga
allItems.forEach((target) => {
  target.addEventListener("dragover", function (e) {
    e.preventDefault();
    this.classList.add("border");
  });

  target.addEventListener("dragleave", function (e) {
    e.preventDefault();
    this.classList.remove("border");
  });

  target.addEventListener("drop", function (e) {
    e.preventDefault();

    if (!selected || selected === this) {
      this.classList.remove("border");
      return; // jangan drop ke diri sendiri
    }
    let isSelectedIndo = selected.classList.contains("indonesia");
    let isSelectedEng = selected.classList.contains("english");
    let isTargetIndo = this.classList.contains("indonesia");
    let isTargetEng = this.classList.contains("english");

    let match = false;

    // Indonesia → English
    if (isSelectedIndo && isTargetEng) {
      let indonesiaItem = selected.dataset.indonesia.toLowerCase();
      let englishItem = this.dataset.english.toLowerCase();
      match = indonesiaItem === englishItem;
    }

    // English → Indonesia
    if (isSelectedEng && isTargetIndo) {
      let englishItem = selected.dataset.english.toLowerCase();
      let indonesiaItem = this.dataset.indonesia.toLowerCase();
      match = englishItem === indonesiaItem;
    }

    if (match) {
      // buat "kunci pasangan" biar unik
      let pairKey = isSelectedEng ? selected.dataset.english + "-" + this.dataset.indonesia : selected.dataset.indonesia + "-" + this.dataset.english;

      // cek apakah pasangan ini sudah pernah diberi skor
      if (!hasPairScored(currentLevel, pairKey)) {
        updateScore(100); // ✅ skor hanya ditambah sekali
        markPair(currentLevel, pairKey);
      }
      // this.appendChild(selected); // pindahkan
      rightSound.play();
      this.style.display = "none";
      selected.style.display = "none";
      setTimeout(() => {
        alertBetul.style.display = "block";
      }, 100);

      setTimeout(() => {
        alertBetul.style.display = "none";
        checkWin();
      }, 3000);
    } else {
      this.classList.add("shake");
      wrongSound.play();
      this.addEventListener(
        "animationend",
        () => {
          this.classList.remove("shake");
        },
        { once: true } // supaya listener sekali jalan
      );

      updateScore(-50);
    }

    this.classList.remove("border");
    selected = null;
  });
});

// =======================
// TIMER 5 MENIT
// =======================
let timeLeft = 1 * 60; // 5 menit dalam detik
let countdown;
const timerElement = document.querySelector(".timer"); // buat elemen timer di HTML
const gameOver = document.querySelector(".game-over");

function startTimer() {
  countdown = setInterval(() => {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    if (seconds < 10) seconds = "0" + seconds;

    timerElement.innerHTML = `${minutes}:${seconds}`;

    if (timeLeft <= 0) {
      clearInterval(countdown);
      gameOver.style.display = "flex";
      // Optional: disable drag & drop setelah waktu habis
      allItems.forEach((item) => {
        item.setAttribute("draggable", false);
      });
    }

    timeLeft--;
  }, 1000);
}

startTimer();
