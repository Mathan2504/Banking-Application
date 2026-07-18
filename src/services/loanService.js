import axiosInstance from '../api/axios'

/**
 * Maps 1:1 to edu.jsp.Banking_Application.controller.LoanController
 *
 * NOTE on deleteLoan: the original controller declared
 *   @DeleteMapping("/{userId}/loan/{loanId}")
 *   public String deleteLoan(@RequestParam long userId, @RequestParam long loanId)
 * which mixes path placeholders with @RequestParam binding — Spring would
 * never populate userId/loanId from the URL. This service assumes the
 * corrected controller (see backend-fixes/LoanController.java) using
 * @PathVariable, matching the URL pattern it already declares.
 */
const loanService = {
  // POST /api/loan/{id}  (id = userId applying for the loan)
  applyLoan: (id, loanData) => axiosInstance.post(`/api/loan/${id}`, loanData),

  // GET /api/loan/{id}  (single Loan by loan id)
  getLoanById: (id) => axiosInstance.get(`/api/loan/${id}`),

  // GET /api/loan/user/{userId}  -> List<Loan>
  getLoansByUser: (userId) => axiosInstance.get(`/api/loan/user/${userId}`),

  // PUT /api/loan/{loanId}/status/{status}
  updateLoanStatus: (loanId, status) =>
    axiosInstance.put(`/api/loan/${loanId}/status/${status}`),

  // DELETE /api/loan/{userId}/loan/{loanId}
  deleteLoan: (userId, loanId) =>
    axiosInstance.delete(`/api/loan/${userId}/loan/${loanId}`),

  // GET /api/loan/status/{loanId}  -> String
  getLoanStatus: (loanId) => axiosInstance.get(`/api/loan/status/${loanId}`),
}

export default loanService
