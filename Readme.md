
# Poll Voting API

A simple **Poll Voting Application** built with **Node.js, Express, Prisma, and PostgreSQL**.
This project allows users to create polls, add options, and vote.

---

## 🚀 Features

* User registration and authentication (basic setup)
* Create polls with multiple options
* Cast votes for poll options
* Fetch poll results and user activity
* Prisma ORM with PostgreSQL

---

## 📦 Tech Stack

* **Backend**: Node.js, Express
* **Database**: PostgreSQL
* **ORM**: Prisma
* **Deployment**: Render (Backend), Vercel (Frontend)

---

## 🔧 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/beingzuhairkhan/voting.git
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

* Copy `.env`:


* Update `.env` with your PostgreSQL connection:

  ```env
  DATABASE_URL="postgresql://username:password@localhost:5432/mydb"
  ```

### 4. Run Prisma migrations

```bash
npx prisma migrate dev
```

This will:

* Create the database schema
* Apply all migrations
* Generate Prisma Client

### 5. Start the development server

```bash
npm run dev
```

By default, the server runs on **[http://localhost:5000](http://localhost:5000)**

---

## 📡 API Endpoints

### 👤 User

* `POST /users` → Create user
* `GET /users` → Get all users
* `GET /users/:id` → Get user by ID

### 📊 Polls

* `POST /polls` → Create poll
* `GET /polls` → Get all polls
* `GET /polls/:id` → Get poll by ID
* `PUT /polls/:id` → Update poll

### 🗳️ Votes

* `POST /votes` → Create vote
* `GET /votes/poll/:id` → Get votes by poll
* `GET /votes/:id` → Get vote by ID

---

## 🛠️ Testing

You can test endpoints using **Postman**.
Example payloads are provided in `postman_collection.json` (if you include one).

---

