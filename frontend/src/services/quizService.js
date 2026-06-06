import api from "./api";

const quizService = {
  /**
   * Fetches all quizzes (Public)
   */
  async getAllQuizzes() {
    const response = await api.get("/Quiz");
    return response.data;
  },

  /**
   * Fetches questions for a specific quiz (Public)
   * @param {number} quizId
   */
  async getQuestionsByQuizId(quizId) {
    const response = await api.get(`/Quiz/${quizId}/questions`);
    return response.data;
  },

  /**
   * Creates a new quiz (Protected - Teacher/Admin)
   * @param {object} quizData - { title, description }
   */
  async createQuiz(quizData) {
    const response = await api.post("/Quiz/create", quizData);
    return response.data;
  },

  /**
   * Adds a question to an existing quiz (Protected - Teacher/Admin)
   * @param {object} questionData - { quizId, text, options, correctAnswer }
   */
  async addQuestion(questionData) {
    const response = await api.post("/Quiz/add-question", questionData);
    return response.data;
  },

  /**
   * Parses questions from a file (Protected - Teacher/Admin)
   * @param {File} file
   */
  async parseQuestionsFile(file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/Quiz/parse-file", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Generates quiz and questions from a raw study text file (Protected - Teacher/Admin)
   * @param {File} file
   * @param {number} numQuestions
   */
  async generateFromFile(file, numQuestions) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("numQuestions", numQuestions);
    const response = await api.post("/Quiz/generate-from-file", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Adds multiple questions to an existing quiz in bulk (Protected - Teacher/Admin)
   * @param {Array} questions - Array of question objects
   */
  async addQuestionsBulk(questions) {
    const response = await api.post("/Quiz/add-questions-bulk", questions);
    return response.data;
  },

  /**
   * Toggles the active status of a quiz (Protected - Teacher/Admin)
   * @param {number} quizId
   */
  async toggleQuizStatus(quizId) {
    const response = await api.put(`/Quiz/${quizId}/toggle-status`);
    return response.data;
  },
};

export default quizService;
