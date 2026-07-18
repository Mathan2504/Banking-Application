import axiosInstance from '../api/axios'

/**
 * Maps 1:1 to edu.jsp.Banking_Application.controller.TransactionController
 *
 * NOTE on getTransactionsByDate: the controller declares
 *   @GetMapping("/date/{userId}/{st}/{end}")
 *   public List<Transaction> getAllTransactionByUserDate(
 *     @PathVariable Long userId, @PathVariable LocalDateTime st, @PathVariable LocalDateTime end)
 * Spring's default converter for a LocalDateTime path variable expects
 * ISO_LOCAL_DATE_TIME, e.g. "2026-07-18T00:00:00" — a plain "2026-07-18"
 * date string will fail to bind. toLocalDateTimeParam() below pads a
 * <input type="date"> value into a full LocalDateTime string.
 *
 * NOTE on getTransactionsByAmount: the controller method
 *   public List<Transaction> getAllTransactionByUserUidAndAmountBetween(Long uid, double st, double end)
 * omits @PathVariable entirely, even though the mapping declares
 * "/amount/{uid}/{st}/{end}". Unannotated simple-type parameters like
 * these are resolved by Spring as implicit @RequestParam, not path
 * variables. This service assumes the corrected controller (see
 * backend-fixes/TransactionController.java) with @PathVariable added,
 * matching the URL pattern it already declares.
 */

// "2026-07-18" -> "2026-07-18T00:00:00" (or "T23:59:59" for end-of-day)
export function toLocalDateTimeParam(dateStr, endOfDay = false) {
  if (!dateStr) return dateStr
  if (dateStr.includes('T')) return dateStr
  return `${dateStr}T${endOfDay ? '23:59:59' : '00:00:00'}`
}

const transactionService = {
  // POST /api/transaction/{aid}
  createTransaction: (aid, transactionData) =>
    axiosInstance.post(`/api/transaction/${aid}`, transactionData),

  // DELETE /api/transaction/{aid}/{tid}
  deleteTransaction: (aid, tid) =>
    axiosInstance.delete(`/api/transaction/${aid}/${tid}`),

  // GET /api/transaction/user/{userId}  -> List<Transaction>
  getTransactionsByUser: (userId) =>
    axiosInstance.get(`/api/transaction/user/${userId}`),

  // GET /api/transaction/date/{userId}/{st}/{end}
  getTransactionsByDate: (userId, start, end) =>
    axiosInstance.get(
      `/api/transaction/date/${userId}/${toLocalDateTimeParam(start)}/${toLocalDateTimeParam(end, true)}`
    ),

  // GET /api/transaction/amount/{uid}/{st}/{end}
  getTransactionsByAmount: (uid, min, max) =>
    axiosInstance.get(`/api/transaction/amount/${uid}/${min}/${max}`),
}

export default transactionService
