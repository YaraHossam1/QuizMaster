import Question from "./question.js";
import { Quiz } from "./quiz.js";

const quizOptions = document.getElementById("quizOptions");
const playerNameInput = document.getElementById("playerName");
const categoryInput = document.getElementById("categoryMenu");
const difficultyOptions = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startQuizBtn = document.getElementById("startQuiz");
const questionsContainer = document.getElementById("questionsContainer");

let currentQuiz = null;

function showLoading() {
  let loadingOverlay = document.createElement("div");
  loadingOverlay.classList.add("loading-overlay");
  let loadingSpinner = document.createElement("div");
  loadingSpinner.classList.add("loading-spinner");
  let loadingText = document.createElement("p");
  loadingText.classList.add("loading-text");
  loadingOverlay.append(loadingSpinner, loadingText);

  questionsContainer.append(loadingOverlay);
}

function hideLoading() {
  questionsContainer.innerHTML = "";
}

function showError(message) {
  let errorCard = document.createElement("div");
  errorCard.classList.add("game-card", "error-card");
  let errorIconContainer = document.createElement("div");
  errorIconContainer.classList.add("error-icon");
  let errorIcon = document.createElement("i");
  errorIcon.classList.add("fa-solid", "fa-triangle-exclamation");
  errorIconContainer.append(errorIcon);
  let errorTitle = document.createElement("h3");
  errorTitle.classList.add("error-title");
  errorTitle.textContent = "Oops! Something went wrong";
  let errorMessage = document.createElement("p");
  errorMessage.classList.add("error-message");
  errorMessage.textContent = message;
  let retryBtn = document.createElement("button");
  retryBtn.classList.add("btn-play", "retry-btn");
  let retryBtnIcon = document.createElement("i");
  retryBtnIcon.classList.add("fa-solid", "fa-rotate-right");
  retryBtn.append(retryBtnIcon, "Try Again");

  retryBtn.addEventListener("click", () => {
    resetToStart();
  });

  errorCard.append(errorIconContainer, errorTitle, errorMessage, retryBtn);
  questionsContainer.append(errorCard);
}

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)

function validateForm() {
  let obj = {
    isValid: false,
    error: null,
  };

  if (!questionsNumber.value) {
    obj.error = "Please enter the number of questions.";
  } else if (questionsNumber.value < 1) {
    obj.error = "Minimum number of questions is 1.";
  } else if (questionsNumber.value > 50) {
    obj.error = "Maximum number of questions is 50.";
  } else {
    obj.isValid = true;
  }

  return obj;
}
// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect

function showFormError(message) {
  let formError = document.createElement("div");
  formError.classList.add("form-error");
  let formErrorIcon = document.createElement("i");
  formErrorIcon.classList.add("fa-solid", "fa-circle-exclamation");
  formError.append(formErrorIcon, message);
  startQuizBtn.before(formError);
  setTimeout(() => {
    formError.remove();
  }, 3000);
}

// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null

function resetToStart() {
  questionsContainer.innerHTML = "";
  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyOptions.value = "";
  questionsNumber.value = "";

  quizOptions.classList.remove("hidden");
  currentQuiz = null;
}

// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message
async function startQuiz() {
  let obj = validateForm();
  if (obj.isValid === false) {
    showFormError(obj.error);
    return;
  }

  let playerName = playerNameInput.value || "player";
  let category = categoryInput.value;
  let difficulty = difficultyOptions.value;
  let numberOfQuestions = questionsNumber.value;

  currentQuiz = new Quiz(playerName, category, difficulty, numberOfQuestions);
  quizOptions.classList.add("hidden");

  showLoading();

  try {
    await currentQuiz.getQuestions();
    hideLoading();
    if (currentQuiz.questions.length > 0) {
      const question = new Question(
        currentQuiz,
        questionsContainer,
        resetToStart,
      );
      question.displayQuestion();
    } else {
      showError("No questions found.");
      return;
    }
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()

startQuizBtn.addEventListener("click", () => {
  startQuiz();
});

questionsNumber.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    startQuiz();
  }
});
