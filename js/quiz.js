export class Quiz {
  constructor(playerName, category, difficulty, numberOfQuestions) {
    this.playerName = playerName;
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;

    this.score = 0;
    this.questions = [];

    this.currentQuestionIndex = 0;
  }

  async getQuestions() {
    let res = await fetch(
      this.buildApiUrl(this.numberOfQuestions, this.category, this.difficulty),
    );

    if (!res.ok) {
      throw new Error("Failed to fetch questions");
    }
    let data = await res.json();

    if (data.response_code !== 0) {
      throw new Error("No questions found");
    }

    this.questions = data.results;

    return this.questions;
  }

  buildApiUrl(numberOfQuestions, category, difficulty) {
    return `https://opentdb.com/api.php?amount=${numberOfQuestions}&category=${category}&difficulty=${difficulty}`;
  }

  incrementScore() {
    this.score++;
  }

  getCurrentQuestion() {
    if (this.currentQuestionIndex > this.questions.length - 1) {
      return null;
    } else {
      return this.questions[this.currentQuestionIndex];
    }
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    if (this.currentQuestionIndex < this.questions.length) {
      return true;
    } else {
      return false;
    }
  }

  isComplete() {
    if (this.currentQuestionIndex >= this.questions.length) {
      return true;
    } else {
      return false;
    }
  }

  getScorePercentage() {
    let scorePercentage = (this.score / this.questions.length) * 100;
    return Math.round(scorePercentage);
  }

  saveHighScore() {
    let highScores = this.getHighScores();
    const nemScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: Date.now(),
    };

    highScores.push(nemScore);
    highScores.sort((a, b) => b.percentage - a.percentage);
    if (highScores.length > 10) {
      highScores.splice(10);
    }

    localStorage.setItem("quizHighScores", JSON.stringify(highScores));
  }

  getHighScores() {
    try {
      return localStorage.getItem("quizHighScores")
        ? JSON.parse(localStorage.getItem("quizHighScores"))
        : [];
    } catch (error) {
      console.log(error);
    }
  }

  isHighScore() {
    let highScores = this.getHighScores();

    if (
      highScores.length < 10 ||
      this.getScorePercentage() > highScores[highScores.length - 1].percentage
    ) {
      return true;
    } else return false;
  }

  endQuiz() {
    let currentScorePercentage = this.getScorePercentage();
    if (this.isHighScore()) {
      this.saveHighScore();
    }

    let highScore = this.getHighScores();

    return `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
      <p class="results-percentage">${this.getScorePercentage()}% Accuracy</p>
      
      ${
        this.isHighScore()
          ? `
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
    `
          : ""
      }
      
      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
        ${highScore
          .map((score, index) => {
            let rankClass = "";
            if (index === 0) rankClass = "gold";
            else if (index === 1) rankClass = "silver";
            else if (index === 2) rankClass = "bronze";
            return ` <li class="leaderboard-item ${rankClass}">
            <span class="leaderboard-rank">#${index + 1}</span>
            <span class="leaderboard-name">${score.name ? score.name : "Player "(index + 1)}</span>
            <span class="leaderboard-score">${score.percentage}%</span>
          </li>`;
          })
          .join("")}
        </ul>
      </div>
      
      <div class="action-buttons">
        <button class="btn-restart">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>
    `;
  }
}
