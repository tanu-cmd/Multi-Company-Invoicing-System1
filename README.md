# Multi-Company Invoicing System

A comprehensive invoicing system designed for businesses managing multiple companies, clients, and invoices. This application provides a modern, responsive interface for creating and managing invoices, clients, and companies.

## Project Overview

This project is a full-stack application with:

- **Backend**: Django REST Framework API
- **Frontend**: Angular with Ionic Framework

## Features

### Client Management
- Create, view, edit, and delete clients
- Search and filter clients
- Track client details including contact information, organization details, and notes

### Invoice Management
- Create professional invoices with customizable line items
- Calculate subtotals, taxes, and totals automatically
- Track invoice status (Draft, Pending, Paid, Overdue, Cancelled)
- Generate PDF invoices
- View invoice history

### Company Management
- Support for multiple companies
- Track company details and information

### User Authentication
- Secure user authentication system
- User registration and login

## Tech Stack

### Backend
- **Framework**: Django 5.x
- **API**: Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (recommended for production)
- **Authentication**: Token-based authentication

### Frontend
- **Framework**: Angular 19.x
- **UI Components**: Ionic Framework 8.x
- **HTTP Client**: Angular HttpClient
- **PDF Generation**: jsPDF
- **Form Handling**: Angular Reactive Forms

## Project Structure

### Backend

```
backend/
├── accounts/            # User authentication and management
├── client_management/   # Client data models and API endpoints
├── companies/           # Company data models
├── config/              # Project settings and URL configuration
├── invoices/            # Invoice data models and API endpoints
└── manage.py           # Django management script
```

### Frontend

```
frontend/
├── src/
│   ├── app/
│   │   ├── auth/        # Authentication components
│   │   ├── clients/     # Client management components
│   │   ├── dashboard/   # Dashboard components
│   │   ├── invoices/    # Invoice management components
│   │   ├── models/      # TypeScript interfaces
│   │   └── services/    # API services
│   ├── assets/          # Static assets
│   └── environments/    # Environment configuration
└── package.json        # Frontend dependencies
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd multi-company-invoicing/backend
   ```

2. Create and activate a virtual environment:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```
   python manage.py migrate
   ```

5. Create a superuser:
   ```
   python manage.py createsuperuser
   ```

6. Start the development server:
   ```
   python manage.py runserver
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd multi-company-invoicing/frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

4. Access the application at `http://localhost:4200`

## API Endpoints

- **Authentication**: `/api/auth/`
- **Clients**: `/api/clients/`
- **Invoices**: `/api/invoices/`

## Development

### Backend Development

- Run tests: `python manage.py test`
- Create new app: `python manage.py startapp app_name`

### Frontend Development

- Run tests: `npm test`
- Build for production: `npm run build`
- Lint code: `npm run lint`

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

© 2025 Multi-Company Invoicing System. All rights reserved."Updated by Tejas" 
