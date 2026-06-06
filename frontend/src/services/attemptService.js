import api from "./api";

const attemptService = {
  /**
   * Starts a quiz attempt (Protected)
   * @param {number} quizId - ID of the quiz to take
   */
  async startQuiz(quizId) {
    const response = await api.post("/Attempt/start", { quizId });
    return response.data.attemptId; // Returns the starting attempt ID
  },

  /**
   * Saves an answer to a question in the attempt (Protected)
   * @param {object} answerData - { attemptId, questionId, selectedAnswer }
   */
  async saveAnswer(answerData) {
    const response = await api.post("/Attempt/answer", answerData);
    return response.data;
  },

  /**
   * Submits the quiz for grading (Protected)
   * @param {number} attemptId - The attempt ID to submit
   */
  async submitQuiz(attemptId) {
    const response = await api.post("/Attempt/submit", { attemptId });
    return response.data;
  },

  /**
   * Fetches the results/score of a completed attempt (Protected)
   * @param {number} attemptId
   */
  async getQuizResult(attemptId) {
    const response = await api.get(`/Attempt/${attemptId}/result`);
    return response.data;
  },

  /**
   * Fetches all attempts for the currently logged-in user (Protected)
   */
  async getMyAttempts() {
    const response = await api.get("/Attempt/my-attempts");
    return response.data;
  },

  /**
   * Fetches all student attempts in the system (Protected - Admin/Teacher)
   */
  async getAllAttempts() {
    const response = await api.get("/Attempt/all-attempts");
    return response.data;
  },
};

export default attemptService;
