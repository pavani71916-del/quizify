import API from "./axiosConfig";

// Get all quizzes
export const getQuizzes = async () => {
    const response = await API.get("/quizzes");
    return response.data;
};

// Get a quiz by ID
export const getQuizById = async (id) => {
    const response = await API.get(`/quizzes/${id}`);
    return response.data;
};

// Create a new quiz
export const createQuiz = async (quizData) => {
    const response = await API.post("/quizzes", quizData);
    return response.data;
};

// Update a quiz
export const updateQuiz = async (id, quizData) => {
    const response = await API.put(`/quizzes/${id}`, quizData);
    return response.data;
};

// Delete a quiz
export const deleteQuiz = async (id) => {
    const response = await API.delete(`/quizzes/${id}`);
    return response.data;
};