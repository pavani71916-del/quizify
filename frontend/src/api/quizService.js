
import API from "./axiosConfig";

// Get all quizzes
export const getQuizzes = async () => {
    const response = await API.get("/quizzes");
    return response.data;
};

// Get single quiz
export const getQuizById = async (id) => {
    const response = await API.get(`/quizzes/${id}`);
    return response.data;
};

// Create quiz
export const createQuiz = async (quizData) => {
    const response = await API.post("/quizzes", quizData);
    return response.data;
};

// Update quiz
export const updateQuiz = async (id, quizData) => {
    const response = await API.put(`/quizzes/${id}`, quizData);
    return response.data;
};

// Delete quiz
export const deleteQuiz = async (id) => {
    const response = await API.delete(`/quizzes/${id}`);
    return response.data;
};

// Start quiz attempt
export const startQuizAttempt = async (id) => {
    const response = await API.post(`/quizzes/${id}/start`);
    return response.data;
};

// Submit quiz attempt
export const submitQuizAttempt = async (id, payload) => {
    const response = await API.post(`/quizzes/${id}/submit`, payload);
    return response.data;
};
// Get logged-in student's quiz attempts
export const getMyAttempts = async () => {
    const response = await API.get("/quizzes/attempts/my");
    return response.data;
};