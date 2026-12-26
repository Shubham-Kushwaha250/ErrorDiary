# ErrorDiary -- A Bug Memory for Developers

**Fix it once. Remember it forever.**

A personal debugging knowledge base that helps developers save,
organize, and revisit programming errors and their solutions.

[Live Demo](https://error-diary.vercel.app) • [GitHub
Repository](https://github.com/Shubham-Kushwaha250/ErrorDiary)

------------------------------------------------------------------------

## Overview

**ErrorDiary** is a full-stack MERN application designed to help
developers build their own personal library of programming errors, root
causes, and solutions.

Developers often encounter similar bugs repeatedly and spend time
searching for solutions they have already discovered. ErrorDiary
addresses this problem by providing a centralized space to document
debugging experiences and retrieve them whenever needed.

From saving error messages and code snippets to discovering potentially
related issues, ErrorDiary makes debugging knowledge reusable and
organized.

## Live Application

-   **Frontend:** [Vercel](https://error-diary.vercel.app)
-   **Backend:** [Render](https://errordiary.onrender.com)
-   **Database:** MongoDB Atlas

**Try it:** [Open ErrorDiary](https://error-diary.vercel.app)

------------------------------------------------------------------------

## Key Features

-   **Secure Authentication:** Register, log in, and log out using
    JWT-based authentication.
-   **Personal Error Library:** Create, view, edit, and delete saved
    programming errors.
-   **Structured Error Records:** Store error messages, root causes,
    solutions, code snippets, and tags.
-   **Search and Filtering:** Find saved errors using keywords and
    programming languages.
-   **Similar Error Finder:** Discover potentially related entries using
    keyword and tag-based matching.
-   **Dashboard:** View error statistics and recently saved entries.
-   **User Data Isolation:** Ensure users can access and manage only
    their own records.
-   **Input Validation:** Validate incoming data on the frontend and
    backend.
-   **Error Handling:** Handle invalid requests, authentication
    failures, and database errors.

------------------------------------------------------------------------

## Technology Stack

-   **Frontend:** React.js, Vite, CSS
-   **Backend:** Node.js, Express.js
-   **Database:** MongoDB, Mongoose
-   **Authentication:** JWT, bcryptjs, HTTP-only cookies
-   **API Communication:** Axios
-   **Security:** Helmet, CORS, express-rate-limit
-   **Validation:** express-validator, Mongoose validation
-   **Development Tools:** VS Code, Git, GitHub

------------------------------------------------------------------------

## Application Architecture

ErrorDiary follows a client-server architecture in which the React
frontend communicates with the Express backend through REST APIs.

``` text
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
          ---------------------
          |         |         |
        Routes  Middleware  Controllers
          |         |         |
          ---------------------
                   |
                   v
                MONGOOSE
                   |
                   v
                MONGODB
```

### Application Workflow

1.  The user interacts with the React frontend.
2.  Axios sends requests to the Express REST API.
3.  Authentication middleware verifies protected requests.
4.  Controllers process application logic and validate operations.
5.  Mongoose interacts with MongoDB to store and retrieve records.
6.  The backend returns appropriate responses to the frontend.

------------------------------------------------------------------------

## Project Structure

``` text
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
├── screenshots/
│   └── Code0/
│
├── .gitignore
├── README.md
└── CODE0.md
```

------------------------------------------------------------------------

## Getting Started

Follow these instructions to run ErrorDiary locally.

### Prerequisites

-   [Node.js](https://nodejs.org/)
-   npm
-   [MongoDB Atlas](https://www.mongodb.com/atlas) account or local
    MongoDB
-   Git

### 1. Clone the Repository

``` bash
git clone https://github.com/Shubham-Kushwaha250/ErrorDiary.git
cd ErrorDiary
```

### 2. Set Up the Backend

``` bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

``` env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Replace the placeholder values with your own configuration.

**Security Note:** Never commit your `.env` file or expose database
credentials and authentication secrets.

Start the backend:

``` bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Set Up the Frontend

Open a separate terminal:

``` bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

### 4. Create a Production Build

From the `client` directory:

``` bash
npm run build
```

------------------------------------------------------------------------

## Testing and Validation

Important application workflows and API scenarios were manually checked
during development.

-   **User Registration:** Verify account creation and input validation.
-   **User Login:** Verify authentication.
-   **Protected Routes:** Check access without authentication.
-   **Error Management:** Verify error creation and retrieval.
-   **Input Validation:** Check invalid and empty inputs.
-   **Resource ID Handling:** Check invalid MongoDB IDs.
-   **Data Isolation:** Verify user-specific records.
-   **Authorization:** Prevent cross-user record modification and
    deletion.
-   **Error Handling:** Check malformed JSON and invalid requests.

Frontend production build and lint checks were also run successfully.

``` bash
npm run build
npm run lint
```

------------------------------------------------------------------------

## Similar Error Matching

The Similar Error Finder uses a lightweight heuristic matching approach
based on available error information, including:

-   Error keywords
-   Programming language
-   Tags

It helps developers discover potentially related entries within their
personal error library.

**Note:** This functionality uses keyword and tag-based matching. It
does not rely on LLM-based or semantic search.

------------------------------------------------------------------------

## AI-Assisted Development

AI-assisted development tools were used for selected architecture
analysis, frontend and backend understanding, database and
authentication review, and potential issue identification.

The activities performed using Code0, its contributions, and independent
verification are documented in [CODE0.md](./CODE0.md).

------------------------------------------------------------------------

## Future Enhancements

-   More advanced error similarity matching.
-   Error categorization and analytics.
-   Syntax highlighting for saved code snippets.
-   Import and export of error records.
-   Expanded automated testing.

------------------------------------------------------------------------

## Author

**Shubham Kushwaha**

-   GitHub:
    [Shubham-Kushwaha250](https://github.com/Shubham-Kushwaha250)
-   Project: [ErrorDiary
    Repository](https://github.com/Shubham-Kushwaha250/ErrorDiary)
-   Live Application:
    [error-diary.vercel.app](https://error-diary.vercel.app)

------------------------------------------------------------------------

**ErrorDiary --- Your debugging experiences, remembered.**
