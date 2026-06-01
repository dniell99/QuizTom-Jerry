// Data 20 Soal (HTML, CSS, PHP Dasar)
const questions = [
    { q: "Dalam HTML, tag manakah yang digunakan untuk membuat tautan hyperlink?", options: ["<link>", "<a>", "<href>", "<url>", "<anchor>"], answer: 1 },
    { q: "Properti CSS apa yang digunakan untuk mengubah warna teks?", options: ["text-color", "font-color", "color", "text-style", "bgcolor"], answer: 2 },
    { q: "Bagaimana cara memulai blok kode PHP?", options: ["<php>", "<?php", "<script>", "<%", "<?="], answer: 1 },
    { q: "Tag HTML mana yang digunakan untuk menyisipkan gambar?", options: ["<image>", "<pic>", "<img>", "<src>", "<picture>"], answer: 2 },
    { q: "Di PHP, karakter apa yang digunakan untuk mendeklarasikan variabel?", options: ["@", "#", "%", "$", "&"], answer: 3 },
    { q: "Bagaimana cara menghilangkan garis bawah pada sebuah link menggunakan CSS?", options: ["text-decoration: no-underline", "text-decoration: none", "font-decoration: none", "text-style: none", "underline: none"], answer: 1 },
    { q: "Perintah apa yang digunakan untuk mencetak teks di PHP?", options: ["print_text", "display", "console.log", "echo", "write"], answer: 3 },
    { q: "Apa tag HTML untuk membuat daftar bernomor (ordered list)?", options: ["<ul>", "<dl>", "<list>", "<ol>", "<li>"], answer: 3 },
    { q: "Simbol apa yang digunakan untuk ID selector di CSS?", options: [".", "#", "*", "@", ">"], answer: 1 },
    { q: "Bagaimana cara membuat komentar satu baris di PHP?", options: ["", "/* comment */", "// comment", "# comment", "B dan C benar"], answer: 4 },
    { q: "Di HTML, atribut apa yang digunakan untuk memberikan teks alternatif pada gambar?", options: ["title", "src", "alt", "href", "desc"], answer: 2 },
    { q: "Properti CSS untuk mengatur ketebalan huruf adalah?", options: ["font-style", "font-weight", "text-thickness", "font-size", "boldness"], answer: 1 },
    { q: "Operator apa yang digunakan untuk menggabungkan string (concatenation) di PHP?", options: ["+", ".", "&", ",", ":"], answer: 1 },
    { q: "Tag apa yang mendefinisikan baris di dalam tabel HTML?", options: ["<td>", "<th>", "<table-row>", "<tr>", "<row>"], answer: 3 },
    { q: "Bagaimana cara memilih semua elemen dengan tag <p> di CSS?", options: ["p { }", ".p { }", "#p { }", "all.p { }", "*p { }"], answer: 0 },
    { q: "Metode form mana yang mengirim data secara tersembunyi (tidak terlihat di URL) di PHP?", options: ["GET", "SEND", "POST", "HIDDEN", "REQUEST"], answer: 2 },
    { q: "Tag apa yang digunakan untuk membuat baris baru di HTML?", options: ["<break>", "<lb>", "<newline>", "<br>", "<hr>"], answer: 3 },
    { q: "Properti CSS apa yang mengatur jarak di bagian dalam elemen (antara konten dan border)?", options: ["margin", "spacing", "padding", "border-spacing", "indent"], answer: 2 },
    { q: "Superglobal array mana di PHP yang digunakan untuk menampung data dari form dengan method POST?", options: ["$_GET", "$_REQUEST", "$_FORM", "$_POST", "$_DATA"], answer: 3 },
    { q: "Tag apa yang menunjukkan heading paling besar/utama di HTML?", options: ["<h6>", "<head>", "<h1>", "<heading>", "<header>"], answer: 2 }
];

const TIME_LIMIT = 45;
let currentQuestionIndex = 0;
let userAnswers = new Array(questions.length).fill(null); // null = belum dijawab, -1 = waktu habis
let timeLeft = TIME_LIMIT;
let timerInterval;

// Elements DOM
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const timeDisplay = document.getElementById('time-left');
const timerCircle = document.getElementById('timer-circle');
const currentQNumDisplay = document.getElementById('current-q-num');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const timeoutWarning = document.getElementById('timeout-warning');

function switchScreen(screenToActivate) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screenToActivate.classList.add('active');
}

function startQuiz() {
    switchScreen(quizScreen);
    currentQuestionIndex = 0;
    userAnswers.fill(null);
    loadQuestion();
}

function loadQuestion() {
    clearInterval(timerInterval);
    const qData = questions[currentQuestionIndex];
    
    // Update Header
    currentQNumDisplay.innerText = currentQuestionIndex + 1;
    let progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
    progressBar.style.width = progressPercent + "%";
    progressText.innerText = Math.round(progressPercent) + "%";

    // Load Question Text
    questionText.innerText = `${currentQuestionIndex + 1}. ${qData.q}`;

    // Load Options
    optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D', 'E'];
    qData.options.forEach((opt, idx) => {
        const isSelected = userAnswers[currentQuestionIndex] === idx;
        const optionHTML = `
            <div class="option-item ${isSelected ? 'selected' : ''}" onclick="selectOption(${idx})">
                <div class="option-letter">${letters[idx]}</div>
                <p class="option-text">${opt.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
            </div>
        `;
        optionsContainer.innerHTML += optionHTML;
    });

    // Buttons Setup
    btnPrev.style.visibility = currentQuestionIndex === 0 ? 'hidden' : 'visible';
    if (currentQuestionIndex === questions.length - 1) {
        btnNext.innerHTML = 'Selesai <i class="bi bi-check2-circle"></i>';
        btnNext.classList.replace('btn-warning', 'btn-success');
    } else {
        btnNext.innerHTML = 'Next <i class="bi bi-chevron-right"></i>';
        btnNext.classList.replace('btn-success', 'btn-warning');
    }

    // Reset & Start Timer
    timeLeft = TIME_LIMIT;
    updateTimerDisplay();
    timeoutWarning.classList.add('d-none');
    
    // Resume timer only if it wasn't already answered or timed out
    if (userAnswers[currentQuestionIndex] === null) {
        startTimer();
    } else {
        // If already answered previously, disable timer visual
        timeLeft = 0;
        updateTimerDisplay(true);
    }
}

function selectOption(idx) {
    // If time is up, prevent selection
    if (userAnswers[currentQuestionIndex] === -1) return;
    
    userAnswers[currentQuestionIndex] = idx;
    
    // Re-render options to update class 'selected'
    const items = optionsContainer.querySelectorAll('.option-item');
    items.forEach(item => item.classList.remove('selected'));
    items[idx].classList.add('selected');
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if(timeLeft <= 5 && timeLeft > 0) {
            timeoutWarning.classList.remove('d-none');
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeoutWarning.classList.remove('d-none');
            timeoutWarning.innerText = "Waktu Habis!";
            
            // If user hasn't selected anything, mark as timeout
            if (userAnswers[currentQuestionIndex] === null) {
                userAnswers[currentQuestionIndex] = -1; 
            }

            // Auto next after 1 second
            setTimeout(() => {
                nextQuestion();
            }, 1000);
        }
    }, 1000);
}

function updateTimerDisplay(isPast = false) {
    if(isPast) {
        timeDisplay.innerText = "--";
        timerCircle.style.background = `conic-gradient(#e9ecef 360deg, #e9ecef 0deg)`;
        return;
    }
    
    timeDisplay.innerText = timeLeft;
    // Calculate degree for gradient (360 deg = full time)
    let deg = (timeLeft / TIME_LIMIT) * 360;
    let color = timeLeft <= 5 ? '#dc3545' : '#374151'; // red if low time
    timerCircle.style.background = `conic-gradient(${color} ${deg}deg, #e9ecef 0deg)`;
}

function nextQuestion() {
    // 🟢 Ganti alert bawaan dengan showAlert custom buatan kita
    if(userAnswers[currentQuestionIndex] === null && timeLeft > 0) {
        showAlert("Pilih salah satu jawaban dulu, Tom & Jerry nungguin nih!", "Waduh, Belum Diisi!");
        return;
    }

    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        calculateResult();
    }
}
function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        loadQuestion();
    }
}

function calculateResult() {
    clearInterval(timerInterval);
    let correct = 0;
    let wrong = 0;
    let timeout = 0;

    userAnswers.forEach((ans, idx) => {
        if (ans === -1) {
            timeout++;
        } else if (ans === questions[idx].answer) {
            correct++;
        } else {
            wrong++;
        }
    });

    const score = Math.round((correct / questions.length) * 100);

    // Update Result UI
    document.getElementById('final-score').innerText = score;
    document.getElementById('final-correct').innerText = correct;
    document.getElementById('final-wrong').innerText = wrong;
    document.getElementById('final-percent').innerText = score;
    
    document.getElementById('sum-correct').innerText = correct;
    document.getElementById('sum-wrong').innerText = wrong;
    document.getElementById('sum-timeout').innerText = timeout;

    // Custom Message
    let msg = "";
    if(score >= 80) msg = "Coding monster kayak Tom & Jerry \uD83D\uDD25";
    else if(score >= 50) msg = "Lumayan Jago! Terus belajar ya \uD83D\uDC4D";
    else msg = "Jangan menyerah, coba lagi yuk! \uD83D\uDCAA";
    
    document.getElementById('feedback-msg').innerText = msg;

    switchScreen(resultScreen);
}

function restartQuiz() {
    switchScreen(startScreen);
}
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');

// Fungsi untuk play musik
function playMusic() {
    if (musicToggle.checked) {
        bgMusic.play().catch(e => console.log("Autoplay dicegat browser, tunggu user interaksi"));
    }
}

// Event listener buat tombol checkbox musik
musicToggle.addEventListener('change', function() {
    if (this.checked) {
        bgMusic.play();
    } else {
        bgMusic.pause();
    }
});

// Integrasi ke fungsi startQuiz() yang sudah ada
function musicStart() {
    // ... kode yang sudah ada (misal: ganti layar) ...
    
    // Tambahkan baris ini di dalam fungsi startQuiz lu:
    playMusic();
}

// ==========================================================
// FITUR TAMBAHAN: OTOMATIS SOUND EFFECT PAS KLIK TOMBOL/OPSI
// ==========================================================
const clickSound = document.getElementById('clickSound');

function playClickSound() {
    if (clickSound) {
        clickSound.currentTime = 0; // Reset ke awal biar kalau diklik cepet suaranya ga kepotong
        clickSound.play().catch(e => console.log("Audio play dicegat browser sebelum user interaksi:", e));
    }
}

// Deteksi klik global untuk semua tombol (.btn), opsi kuis (.option-item), dan tombol musik (.toggle-pill)
document.addEventListener('click', function(event) {
    if (
        event.target.closest('.btn') || 
        event.target.closest('.option-item') || 
        event.target.closest('.toggle-pill')
    ) {
        playClickSound();
    }
});

// ==========================================================
// FITUR TAMBAHAN: MODAL ALERT CUSTOM THEME TOM & JERRY
// ==========================================================
function showAlert(message, title = "Eits, Tunggu Dulu!") {
    const alertOverlay = document.getElementById('custom-alert');
    const alertTitle = document.getElementById('custom-alert-title');
    const alertMessage = document.getElementById('custom-alert-message');
    
    if (alertOverlay && alertTitle && alertMessage) {
        alertTitle.innerText = title;
        alertMessage.innerText = message;
        
        alertOverlay.classList.remove('d-none');
        // Delay microsecond supaya efek animasi transform scale CSS-nya bekerja
        setTimeout(() => {
            alertOverlay.classList.add('active');
        }, 10);
    }
}

function closeCustomAlert() {
    const alertOverlay = document.getElementById('custom-alert');
    if (alertOverlay) {
        alertOverlay.classList.remove('active');
        // Tunggu animasi transisi menutup selesai baru sembunyikan total
        setTimeout(() => {
            alertOverlay.classList.add('d-none');
        }, 250);
    }
}