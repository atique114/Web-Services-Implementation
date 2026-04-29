# Secure Service Hub

## Overview

Secure Service Hub is a minor full-stack JavaScript project I built to demonstrate a secured REST API with authentication, CRUD operations, and external service integration. The application includes a backend developed with Node.js and a frontend built with HTML, CSS, and JavaScript.

The main goal of this project is to show how a backend service can securely manage users, protect API routes, store application data, and consume data from another web service in a real service-to-service workflow.

## Features

- User registration and login
- Password hashing for secure credential storage
- Bearer token authentication for protected routes
- Rate limiting and basic security headers
- CRUD operations for security reports
- External API integration
- Simple responsive frontend for testing the API

## Technologies Used

- Node.js
- JavaScript
- HTML
- CSS

## Project Structure

- `server.js` starts the application server
- `src/api.js` contains the API route logic
- `src/security.js` handles password hashing and token verification
- `src/rate-limit.js` manages request limiting
- `src/external-service.js` handles communication with the external API
- `src/data.js` manages local file-based storage
- `public/` contains the frontend files

## API Endpoints

### Public Routes

- `GET /api/health` checks whether the API is running
- `POST /api/auth/register` registers a new user
- `POST /api/auth/login` logs in a user and returns an access token

### Protected Routes

- `GET /api/profile` returns the logged-in user profile
- `GET /api/integrations/security-feed` fetches data from the external service
- `GET /api/reports` returns all reports created by the authenticated user
- `POST /api/reports` creates a new report
- `PUT /api/reports/:id` updates an existing report
- `DELETE /api/reports/:id` deletes a report

## External Service Integration

This project connects to the following external API:

- `https://dummyjson.com/test`

The backend fetches data from this external web service and exposes it through my own REST API route. This demonstrates service-to-service communication in a simple way.

## REST API and Web Service Use

This project includes both of the following:

- A REST API built in Node.js with routes such as `GET /api/health`, `GET /api/products`, `POST /api/auth/login`, and `GET /api/reports`
- An external web service integration using `fetch('https://dummyjson.com/test')`

The flow works like this:

1. The frontend sends a request to my REST API route: `GET /api/products`
2. My backend calls the external web service at `https://dummyjson.com/test`
3. The backend returns the response data to the frontend
4. The website displays the API response to the user

## How to Run the Project

1. Make sure Node.js is installed on your system.
2. Open the project folder in the terminal.
3. Run the following command:

```bash
npm start
```

4. Open your browser and visit:

```bash
http://localhost:3000
```

## Environment Variables

You can optionally set:

- `PORT` for the server port
- `APP_SECRET` for the token signing secret

## Purpose of the Project

I created this project to practice backend security concepts and REST API development while also connecting the application to an external web service. It is a simple project, but it covers important concepts such as authentication, route protection, data handling, and service integration.
