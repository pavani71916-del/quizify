
import API from "./axiosConfig";

// Get all users
export const getAllUsers = async () => {
  const response = await API.get("/admin/users");
  return response.data;
};

// Get system statistics
export const getAdminStats = async () => {
  const response = await API.get("/admin/stats");
  return response.data;
};

// Create host account
export const createHost = async (hostData) => {
  const response = await API.post("/admin/hosts", hostData);
  return response.data;
};

// Delete user
export const deleteUser = async (userId) => {
  const response = await API.delete(`/admin/users/${userId}`);
  return response.data;
};

// QUESTION BANK - GET QUESTIONS
export const getAllBankQuestions = async (filters = {}) => {
  const response = await API.get("/admin/questions", {
    params: filters
  });
  return response.data;
};

// QUESTION BANK - ADD QUESTION
export const addBankQuestion = async (questionData) => {
  const response = await API.post(
    "/admin/questions",
    questionData
  );
  return response.data;
};

// QUESTION BANK - UPDATE QUESTION
export const updateBankQuestion = async (id, questionData) => {
  const response = await API.put(
    `/admin/questions/${id}`,
    questionData
  );
  return response.data;
};

// QUESTION BANK - DELETE QUESTION
export const deleteBankQuestion = async (id) => {
  const response = await API.delete(
    `/admin/questions/${id}`
  );
  return response.data;
};
