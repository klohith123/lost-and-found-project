# Lost and Found Portal

A modern full-stack university portal to report and discover lost/found items across all departments in one centralized platform.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript (responsive + accessible UI)
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT tokens with bcrypt password hashing

## Features

- **User Authentication System**
  - User registration and login
  - JWT-based authentication
  - Role-based access control (User/Admin)
  - Secure password hashing
- Centralized dashboard for approved lost/found posts
- Live search with debounce and multi-filtering
- Card-based responsive UI with lazy-loaded images
- Lost and Found submission forms with:
  - Client-side validation
  - Image preview before upload
  - REST API submission
- Item details page with:
  - Full description and metadata
  - Claim action
  - Similar items suggestions
- Admin panel for moderation (requires admin login):
  - Approve/reject submissions
  - Mark items claimed
  - Delete spam/invalid entries
- API pagination for scalable item listing
- Loading skeletons, toast notifications, smooth transitions

## Authentication

The application includes a complete authentication system:

- **Registration**: Users can create accounts with username, email, password, and department
- **Login**: Secure login with JWT tokens
- **Admin Access**: Admin panel requires admin role authentication
- **Session Management**: Tokens are stored in localStorage and automatically included in API requests

### Default Admin Account

For testing purposes, a default admin account is created:
- Email: `admin@university.edu`
- Password: `admin123`

## Project Structure

```text
.
|-- config/
|   `-- db.js
|-- controllers/
|   `-- itemController.js
|-- middleware/
|   `-- auth.js
|-- models/
|   `-- Item.js
|   `-- User.js
|-- public/
|   |-- css/
|   |   `-- styles.css
|   |-- js/
|   |   |-- admin.js
|   |   |-- api.js
|   |   |-- auth.js
|   |   |-- details.js
|   |   |-- form.js
|   |   |-- home.js
|   |   |-- ui.js
|   |   `-- utils.js
|   |-- admin.html
|   |-- index.html
|   |-- item-details.html
|   |-- report-found.html
|   `-- report-lost.html
|-- routes/
|   `-- itemRoutes.js
|-- .env.example
|-- package.json
`-- server.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Start MongoDB locally (or provide a cloud URI in `.env`).

4. Create admin user (optional, for testing):

```bash
node setup-admin.js
```

5. Run the app:

```bash
npm run dev
```

6. Open:

```text
http://localhost:5000
```

## REST API

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires auth)
- `POST /api/auth/logout` - Logout user

### Item Endpoints
- `POST /api/items/lost` - Report lost item
- `POST /api/items/found` - Report found item
- `GET /api/items` - Get items (with filters)
- `GET /api/items/:id` - Get item by ID
- `PUT /api/items/:id` - Update item (admin only)
- `DELETE /api/items/:id` - Delete item (admin only)
- `GET /api/items/meta` - Get metadata (categories, departments)

### GET /api/items Query Params

- `page`, `limit`
- `q` (search by title/description/location)
- `category`
- `department`
- `status` (`lost|found|claimed`)
- `approvalStatus` (`pending|approved|rejected`)
- `date` (`YYYY-MM-DD`)
- `fromDate`, `toDate`

## Notes

- Image uploads are handled as Base64 data URLs for quick demo deployment.
- New submissions are created as `pending` and become visible on the home page after admin approval.
