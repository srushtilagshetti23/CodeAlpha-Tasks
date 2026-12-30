# CodeAlpha Tasks

A collection of full-stack web development projects developed as part of CodeAlpha internship tasks.

This repository contains two independent projects: **AVORA** and **SOCIO**.

---

## 1. AVORA – Electronics E-Commerce Website

AVORA is an electronics and gadgets e-commerce web application designed to provide a simple online shopping experience.

### Technologies Used
- Python
- Django
- Django REST Framework
- PostgreSQL
- HTML
- CSS
- JavaScript

### Project Structure
```text
AVORA/
├── backend/
│   ├── apps/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
├── .env.example
└── README.md
```

### Backend Setup

1. Open the AVORA backend folder:
   ```bash
   cd AVORA/backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate it on Windows:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Create a `.env` file using the provided `.env.example` and configure your Django secret key and PostgreSQL credentials.

6. Apply database migrations:
   ```bash
   python manage.py migrate
   ```

7. Start the development server:
   ```bash
   python manage.py runserver
   ```

---

## 2. SOCIO – Social Media Web Application

SOCIO is a social media web application designed to support user connections, content sharing, and social interaction.

### Technologies Used
- Node.js
- Express.js
- PostgreSQL
- HTML
- CSS
- JavaScript
- JSON Web Tokens (JWT)
- bcrypt

### Project Structure
```text
SOCIO/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── assets/
    ├── css/
    ├── js/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── home.html
    ├── profile.html
    ├── create-post.html
    └── chat.html
```

### Backend Setup

1. Open the SOCIO backend folder:
   ```bash
   cd SOCIO/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file using `.env.example`.

4. Configure your PostgreSQL database credentials and JWT secret.

5. Ensure PostgreSQL is running and the configured database exists.

6. Start the backend:
   ```bash
   npm run dev
   ```

### Frontend Setup

Open `SOCIO/frontend/index.html` using a local development server, such as the VS Code Live Server extension.

---

## Environment Configuration

- Actual `.env` files containing credentials must not be uploaded.
- The `.env.example` files provide templates for local configuration.
- Replace placeholder values with your own database credentials and secret keys.

## Repository Information

- AVORA and SOCIO are maintained as separate projects within this repository.
- Each project has its own backend and frontend.
- Dependencies must be installed separately for each project.
- SOCIO's uploaded media files are stored in its backend uploads folder.

---

## Author

**Srushti Santosh Lagshetti**