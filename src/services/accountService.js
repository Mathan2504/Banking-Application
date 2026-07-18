import axiosInstance from '../api/axios'

const accountService = {
  // POST /api/account/{userId}
  createAccount: (userId, accountData) =>
    axiosInstance.post(`/api/account/${userId}`, accountData),

  // GET /api/account/{accountId}
  getAccountById: (accountId) => axiosInstance.get(`/api/account/${accountId}`),

  // GET /api/account/acc/{userId}
  getAccountsByUser: (userId) => axiosInstance.get(`/api/account/acc/${userId}`),

  // DELETE /api/account/{userId}/{accountId}
  deleteAccount: (userId, accountId) =>
    axiosInstance.delete(`/api/account/${userId}/${accountId}`),

  // GET /api/account/balance/{accountId}
  getBalance: (accountId) => axiosInstance.get(`/api/account/balance/${accountId}`),
}

export default accountService
