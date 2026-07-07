const correctSound = new Audio("../sounds/mixkit-correct-answer-tone-2870.wav");
const wrongSound = new Audio(
  "../sounds/mixkit-game-show-wrong-answer-buzz-950.wav",
);
const timerSound = new Audio("../sounds/mixkit-clock-countdown-bleeps-916.wav");
const completeSound = new Audio(
  "../sounds/mixkit-casino-bling-achievement-2067.wav",
);

export default class Question {
  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.wrongAnswers = this.questionData.incorrect_answers.map((answer) =>
      this.decodeHtml(answer),
    );
    this.answers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
    this.handleKeydown = null;
  }

  decodeHtml(html) {
    let parser = new DOMParser();
    let doc = parser.parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }

  shuffleAnswers() {
    const answers = [...this.wrongAnswers, this.correctAnswer];

    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [answers[i], answers[j]] = [answers[j], answers[i]];
    }

    return answers;
  }

  getProgress() {
    return Math.round(
      ((this.quiz.currentQuestionIndex + 1) / this.quiz.numberOfQuestions) *
        100,
    );
  }

  displayQuestion() {
    const questionHtml = `

    <div class="game-card question-card">
      
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}/${this.quiz.questions.length}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>
        <div class="stat-badge difficulty ${this.quiz.difficulty}">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.quiz.difficulty}</span>
        </div>
        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>
        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.quiz.questions.length}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
      ${this.answers
        .map((answer, index) => {
          return `<button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">${index + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>`;
        })
        .join("")} 
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-${this.answers.length} to select
      </p>

       <div class="time-up-message hidden">
      <i class="fa-solid fa-clock"></i> TIME'S UP!
    </div>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>
    `;

    this.container.innerHTML = questionHtml;
    this.addEventListeners();
    this.startTimer();
  }
  addEventListeners() {
    const answersBtn = document.querySelectorAll(".answer-btn");
    answersBtn.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.checkAnswer(btn);
      });
    });

    this.handleKeydown = (e) => {
      const validKeys = ["1", "2", "3", "4"];
      if (validKeys.includes(e.key)) {
        let index = Number(e.key) - 1;
        this.checkAnswer(answersBtn[index]);
      }
    };

    document.addEventListener("keydown", this.handleKeydown);
  }

  removeEventListeners() {
    document.removeEventListener("keydown", this.handleKeydown);
  }
  startTimer() {
    const timerValue = document.querySelector(".timer-value");
    const timerBadge = document.querySelector(".stat-badge.timer");
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      timerValue.textContent = this.timeRemaining;
      if (this.timeRemaining <= 5) {
        timerBadge.classList.add("warning");
        timerSound.play();
      }
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();
    const answersBtn = document.querySelectorAll(".answer-btn");
    const timeUpMessage = document.querySelector(".time-up-message");
    answersBtn.forEach((btn) => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add("correct");
      }
    });

    timeUpMessage.classList.remove("hidden");
    setTimeout(() => {
      this.animateQuestion();
    }, 1500);
  }

  checkAnswer(choiceElement) {
    if (this.answered) return;

    this.answered = true;

    this.stopTimer();

    const selectedAnswer = choiceElement.dataset.answer;

    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add("correct");
      correctSound.play();
      this.quiz.incrementScore();
    } else {
      choiceElement.classList.add("wrong");
      wrongSound.play();
      this.highlightCorrectAnswer();
    }

    const buttons = document.querySelectorAll(".answer-btn");

    buttons.forEach((button) => {
      if (button !== choiceElement) {
        button.classList.add("disabled");
      }
    });
    this.animateQuestion();
  }

  highlightCorrectAnswer() {
    const answersBtn = document.querySelectorAll(".answer-btn");
    answersBtn.forEach((btn) => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add("correct-reveal");
      }
    });
  }

  getNextQuestion() {
    let res = this.quiz.nextQuestion();
    if (res) {
      let question = new Question(this.quiz, this.container, this.onQuizEnd);
      question.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();
      completeSound.play();
      let restartBtn = document.querySelector(".btn-restart");
      restartBtn.addEventListener("click", () => {
        this.onQuizEnd();
      });
    }
  }

  animateQuestion(duration = 500) {
    let questionCard = document.querySelector(".question-card");
    setTimeout(() => {
      questionCard.classList.add("exit");
      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}
