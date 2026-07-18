# MATHAN Bank — Banking Management System (Frontend)

A premium, glassmorphism-styled banking dashboard built with **React 19 + Vite**, wired to the `edu.jsp.Banking_Application` Spring Boot REST API at `http://localhost:8080`.

## ⚠️ Apply the backend fixes first

Two of your controllers have bugs that would silently break parts of the app no matter what the frontend does, and two are missing CORS. See **[`backend-fixes/README.md`](backend-fixes/README.md)** for the corrected `AccountController.java`, `LoanController.java`, and `TransactionController.java` — drop them into
`src/main/java/edu/jsp/Banking_Application/controller/`, replacing the originals, before testing Loans and Transactions filtering.

## ✨ Features

- **Dashboard** — per-user overview (enter a User ID) with animated stat counters, Recharts bar/pie charts built from real transaction/loan data, recent transactions, quick actions
- **Users** — search by name or look up by UID, create, update, delete, details modal *(the API has no "list all users" endpoint — see below)*
- **Accounts** — open account, balance cards, list by user, close account
- **Loans** — apply, list by user, advance status (`APPLIED → APPROVED → DISBURSED → REPAID`), view details, delete
- **Transactions** — credit, debit, filter by date range & amount, delete
- **Dark mode** toggle with persisted preference
- **Responsive** across desktop, tablet, and mobile
- Toast notifications, loading skeletons, empty states, API error states
- Framer Motion page transitions, hover animations, and count-up stats

## 🧱 Tech Stack

React 19 · Vite · React Router DOM v7 · Axios · React Hook Form · Context API · Tailwind CSS · Framer Motion · React Toastify · Lucide React · Recharts

## 🚀 Getting Started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and expects the Spring Boot backend at `http://localhost:8080` (see `src/api/axios.js`).

```bash
npm run build     # production build
npm run preview   # preview the production build
```

## 📦 Entity Model (source of truth: your uploaded `entity/*.java`)

**User** — `uid, name, email, password`
**Account** — `id, accountNo, balance` (+ back-reference to `user`, not serialized)
**Loan** — `id, amount, applyDate, approvalDate, disbursementDate, balance, status, user*` — `status` is `APPLIED | APPROVED | DISBURSED | REPAID`
**Transaction** — `id, amount, date, type, account*` — `type` is `CREDIT | DEBIT`

\* `user` on `Loan`/`Account` and `account` on `Transaction` are annotated `@JsonBackReference`, so the backend **never sends them** in JSON responses — the UI tracks the owning User/Account ID via the lookup inputs on each page instead of reading a nested object.

## 🔌 Backend API Mapping (verified against your controllers)

| Module | Method | Endpoint | Notes |
|---|---|---|---|
| Users | GET | `/api/user?id={id}` | single `User`, query param |
| Users | POST | `/api/user` | |
| Users | PUT | `/api/user?id={id}` | |
| Users | DELETE | `/api/user?id={id}` | |
| Users | GET | `/api/user/{name}` | returns `List<User>` |
| Accounts | POST | `/api/account/{userId}` | returns a `String` message, not the created `Account` — UI reloads the list after creating |
| Accounts | GET | `/api/account/{accountId}` | |
| Accounts | GET | `/api/account/acc/{userId}` | |
| Accounts | DELETE | `/api/account/{userId}/{accountId}` | |
| Accounts | GET | `/api/account/balance/{accountId}` | |
| Loans | POST | `/api/loan/{id}` | `id` = the applying user's ID |
| Loans | GET | `/api/loan/{id}` | |
| Loans | GET | `/api/loan/user/{userId}` | |
| Loans | PUT | `/api/loan/{loanId}/status/{status}` | |
| Loans | DELETE | `/api/loan/{userId}/loan/{loanId}` | **requires the backend fix** — see below |
| Loans | GET | `/api/loan/status/{loanId}` | |
| Transactions | POST | `/api/transaction/{aid}` | |
| Transactions | DELETE | `/api/transaction/{aid}/{tid}` | |
| Transactions | GET | `/api/transaction/user/{userId}` | |
| Transactions | GET | `/api/transaction/date/{userId}/{st}/{end}` | `st`/`end` are `LocalDateTime` path variables — the frontend pads plain dates to `yyyy-MM-ddT00:00:00` / `T23:59:59` |
| Transactions | GET | `/api/transaction/amount/{uid}/{st}/{end}` | **requires the backend fix** — see below |

### Bugs found in the uploaded controllers (fixed in `backend-fixes/`)

1. **`AccountController`, `LoanController`, `TransactionController` had no `@CrossOrigin`** — only `UserController` did, so every non-user request from `http://localhost:5173` was blocked by the browser's CORS policy. Added the same annotation to all three.
2. **`LoanController#deleteLoan`** declared `@DeleteMapping("/{userId}/loan/{loanId}")` but bound its parameters with `@RequestParam` instead of `@PathVariable` — Spring never reads path segments into `@RequestParam`-annotated arguments, so this endpoint could not have worked as written. Fixed to `@PathVariable`.
3. **`TransactionController#getAllTransactionByUserUidAndAmountBetween`** declared `/amount/{uid}/{st}/{end}` but its parameters had no annotation at all — Spring treats unannotated simple types as implicit `@RequestParam`, so the path variables were never bound either. Added `@PathVariable` to match the sibling date-filter endpoint.

### Known API gap: no "list all users"

`UserController` only supports lookup by ID and search by name — there is no endpoint that returns every user, so the Users page is search/lookup-driven rather than a full table on load. `backend-fixes/README.md` has a drop-in snippet for `UserService`/`UserController` if you want to add one later.

## 📁 Project Structure

```
src/
 ├── api/axios.js                 # shared Axios instance (baseURL http://localhost:8080)
 ├── components/
 │    ├── Navbar/                 # top bar: search, notifications, dark mode, profile menu
 │    ├── Sidebar/                # left nav with animated active indicator
 │    ├── Footer/
 │    ├── SearchBar/
 │    ├── Cards/                  # StatCard, BalanceCard, StatusBadge
 │    ├── Tables/                 # DataTable (sort/paginate), RowActions
 │    ├── Forms/                  # Button, Input, Select, entity forms
 │    ├── Modal/                  # Modal, ConfirmDialog
 │    ├── Loader/                 # Spinner, PageLoader, Skeletons
 │    └── Common/                 # EmptyState, ApiError, PageHeader
 ├── context/                     # ThemeContext, AuthContext, LoadingContext
 ├── hooks/                       # useCountUp, useDebounce, useLocalStorage
 ├── layouts/MainLayout.jsx       # sidebar + navbar + animated page outlet
 ├── pages/                       # Dashboard, Users, Accounts, Loans, Transactions, Settings, NotFound
 ├── routes/AppRoutes.jsx
 ├── services/                    # userService, accountService, loanService, transactionService
 └── utils/                       # formatters, validators
backend-fixes/                    # corrected Spring Boot controllers + explanation
```

## 🎨 Design Tokens

- **Primary:** Blue `#3b6ff5`
- **Secondary:** Purple `#8752ed`
- **Surfaces:** White / glassmorphism (`backdrop-blur` + translucent panels)
- **Type:** Sora (display) + Inter (body) + JetBrains Mono (data)

## 🌓 Dark Mode

Toggle from the navbar or Settings page. Preference is saved to `localStorage` (`mathan_theme`) and respects the OS preference on first load.
