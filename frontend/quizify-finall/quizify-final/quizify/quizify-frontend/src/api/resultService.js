import API from "./axiosConfig";

// Save student result
export const saveResult = async (resultData) => {
    const response = await API.post("/results", resultData);
    return response.data;
};

// Get all student results
export const getResults = async () => {
    const response = await API.get("/results");
    return response.data;
};

// Get results for a specific quiz
export const getResultsByQuiz = async (quizId) => {
    const response = await API.get(`/results/quiz/${quizId}`);
    return response.data;
};

// Delete a student result
export const deleteResult = async (id) => {
    const response = await API.delete(`/results/${id}`);
    return response.data;
};