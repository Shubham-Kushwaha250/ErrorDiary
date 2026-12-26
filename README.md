# ErrorDiary – A Bug Memory for Developers

**Fix it once. Remember it forever.**

ErrorDiary is a full-stack MERN application that helps developers maintain a personal library of programming errors, their root causes, and their solutions. Instead of repeatedly searching for fixes to errors they have already encountered, developers can save, organize, search, and revisit their previous debugging experiences.

## Features

- **User Authentication:** Register, log in, and log out securely.
- **Personal Error Library:** Create, view, edit, and delete saved programming errors.
- **Structured Error Records:** Store error titles, messages, programming languages, frameworks, root causes, solutions, code snippets, and tags.
- **Search and Filter:** Find saved errors using keywords and programming languages.
- **Similar Error Finder:** Identify potentially related saved errors using keyword and tag-based matching.
- **Dashboard:** View error statistics and recently saved entries.
- **Data Isolation:** Each user can access and manage only their own saved errors.
- **Input Validation:** Validate user input on both frontend and backend.
- **Error Handling:** Handle invalid requests, authentication failures, and database errors with appropriate API responses.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| API Communication | Axios |
| Security | Helmet, CORS, express-rate-limit |
| Validation | express-validator, Mongoose validation |
| Version Control | Git, GitHub |

## Application Architecture

ErrorDiary follows a client-server architecture.

1. **React Frontend:** Provides the user interface for authentication, dashboard, error management, and search.
2. **Express Backend:** Exposes REST API endpoints and handles application logic.
3. **MongoDB Database:** Stores user accounts and error records.
4. **Authentication Middleware:** Verifies JWT-based sessions and protects private routes.
5. **Data Access:** Mongoose models interact with MongoDB while user-specific queries enforce data isolation.

```text
                 USER
                   |
                   v
          REACT FRONTEND
             (Vite)
                   |
              Axios API
                   |
                   v
          EXPRESS BACKEND
                   |
          -----------------
          |       |       |
       Routes  Middleware Controllers
                   |
                   v
              MONGOOSE
                   |
                   v
                MONGODB
```

## Project Structure

```text
ErrorDiary/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── README.md
└── CODE0.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Shubham-Kushwaha250/ErrorDiary.git
cd ErrorDiary
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Replace the placeholder values with your own configuration. Never commit your `.env` file or expose database credentials.

Start the backend:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

### 4. Production Build

From the `client` directory:

```bash
npm run build
```

## Testing and Validation

The following backend workflows have been manually checked during development:

- User registration and login.
- Authentication-protected API access.
- Error creation and retrieval.
- Search and invalid resource ID handling.
- Input validation and malformed JSON handling.
- User-specific data isolation.
- Prevention of cross-user record updates and deletion.

Frontend production build and lint checks have also been run successfully.

```bash
# Frontend
npm run build
npm run lint
```

## Similar Error Matching

The similar error finder uses a lightweight heuristic matching approach based on available error information, such as keywords, programming language, and tags.

It is intended to help developers find related entries in their own library. It is not an LLM-based or semantic search system.

## AI-Assisted Development

AI-assisted development tools were used during the development process for selected coding, debugging, and review activities. The actual activities and independent verification are documented separately in [CODE0.md](./CODE0.md).

## Future Enhancements

- Advanced similarity matching.
- Error categorization and analytics.
- Code snippet formatting and syntax highlighting.
- Export and import of error records.
- Additional testing and deployment improvements.

## Author

**Shubham Kushwaha**

GitHub: [Shubham-Kushwaha250](https://github.com/Shubham-Kushwaha250)

Project Repository: [ErrorDiary](https://github.com/Shubham-Kushwaha250/ErrorDiary)
