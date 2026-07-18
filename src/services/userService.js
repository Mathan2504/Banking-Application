import axiosInstance from '../api/axios'

/**
 * Maps 1:1 to edu.jsp.Banking_Application.controller.UserController
 *
 * NOTE: The backend has NO "list all users" endpoint — only lookup by id
 * (query param) or search by name (path variable). The Users page is
 * therefore search/lookup-driven rather than a full table listing.
 */
const userService = {
  // GET /api/user?id={id}  -> single User
  getUserById: (id) => axiosInstance.get(`/api/user`, { params: { id } }),

  // POST /api/user  -> ResponseEntity<User>
  createUser: (userData) => axiosInstance.post(`/api/user`, userData),

  // PUT /api/user?id={id}  -> ResponseEntity<String>
  updateUser: (id, userData) =>
    axiosInstance.put(`/api/user`, userData, { params: { id } }),

  // DELETE /api/user?id={id}  -> ResponseEntity<String>
  deleteUser: (id) => axiosInstance.delete(`/api/user`, { params: { id } }),

  // GET /api/user/{name}  -> ResponseEntity<List<User>>
  searchUserByName: (name) => axiosInstance.get(`/api/user/${encodeURIComponent(name)}`),
}

export default userService
