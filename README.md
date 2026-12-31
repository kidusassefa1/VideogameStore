# GameVault: Video Game Store

A full-stack e-commerce store for video games and gaming gear. It has a Spring Boot REST API secured with JWT, a MySQL database, and **two separate frontends** built on the same API.

Shoppers can browse and filter the catalog, manage a cart, check out and review their order history. Administrators can manage products and categories.

![Java 17](https://img.shields.io/badge/Java-17-orange) ![Spring Boot 4](https://img.shields.io/badge/Spring%20Boot-4.0-6DB33F) ![MySQL](https://img.shields.io/badge/MySQL-8-4479A1) ![JWT](https://img.shields.io/badge/Auth-JWT-black) ![Tests](https://img.shields.io/badge/tests-72%20passing-brightgreen)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [The two frontends](#the-two-frontends)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Architecture diagrams](#architecture-diagrams)
- [Testing](#testing)
- [Design notes](#design-notes)

---

## Features

**Shoppers**
- Browse 62 products across Console Games, PC Games and Gaming Accessories
- Filter by category, subcategory and price range
- Add items to a persistent cart and change quantities
- Check out using the shipping address saved on your profile
- View past orders with line items, prices at the time of purchase, and totals
- Create an account and edit your profile

**Administrators**
- Create, update and delete products and categories
- Feature products on the home page and manage stock

**Under the hood**
- Stateless JWT authentication with role-based access (`ROLE_USER`, `ROLE_ADMIN`)
- Consistent JSON error responses from a global exception handler
- Checkout runs in one transaction: the order, its line items and clearing the cart either all succeed or all roll back
- Order lines store the sale price, so later price changes don't rewrite order history
- Full Javadoc across the backend

---

## Tech stack

| Layer | Technology |
|---|---|
| Language | Java 17 |
| Framework | Spring Boot 4 (Web MVC, Data JPA, Security, Validation) |
| Database | MySQL 8 (H2 for repository tests) |
| Auth | JSON Web Tokens via `jjwt`, BCrypt password hashing |
| API docs | OpenAPI 3 + Swagger UI (`springdoc`) |
| Testing | JUnit 5, Mockito, Spring `@WebMvcTest` / `@DataJpaTest` |
| Frontends | Vanilla JavaScript, HTML and CSS (no build step) |

---

## Getting started

### Prerequisites

- **JDK 17** or newer
- **MySQL 8** running locally
- No Maven install needed; the project includes the Maven wrapper (`./mvnw`)

### 1. Create the database

Run the seed script in MySQL Workbench, or from the command line:

```bash
mysql -u root -p < database/create_database_videogamestore.sql
```

This drops and recreates the `videogamestore` database. It loads the tables, 62 products, 3 categories and 3 demo accounts.

### 2. Configure the connection

Edit `src/main/resources/application.properties` to match your MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/videogamestore
spring.datasource.username=root
spring.datasource.password=your-password
```

> **Note:** The JWT signing secret also lives in this file. That's fine for a local project, but a real deployment should load it from an environment variable.

### 3. Run the app

```bash
./mvnw spring-boot:run
```

The API starts on **http://localhost:8080**. Set the environment variable `DB_NAME=videogamestore` to get the themed startup banner.

### 4. Open it

| What | URL |
|---|---|
| Arcade storefront (modern) | http://localhost:8080/capstone-client-arcade/index.html |
| Classic storefront | http://localhost:8080/capstone-client-videogamestore/index.html |
| Swagger UI | http://localhost:8080/swagger-ui.html |

### Demo accounts

| Username | Password | Role |
|---|---|---|
| `user` | `password` | Shopper |
| `george` | `password` | Shopper |
| `admin` | `password` | Administrator |

---

## The two frontends

Both frontends live in `src/main/resources/static/`. Spring Boot serves them directly, and they talk to the same API, which shows the backend is fully decoupled from its UI.

### Arcade: `capstone-client-arcade/`

A digital game storefront in the style of modern PC game stores, written as a single-page app in plain ES modules with no framework and no build step.

- **Store home:** a featured carousel with a thumbnail rail, scrollable shelves (Featured, Free to play, Under $30, one per category) and category tiles
- **Browse:** a product grid with a filter sidebar (keywords, category, genre, price). Filters are kept in the URL, so links like `#/browse?cat=2&sub=RPG` can be shared.
- **Product pages:** a large image, description, details table, a buy box that stays in view, and a "More like this" shelf
- **Cart page:** quantity controls, an order summary, the shipping address from your profile, and an order confirmation
- **Header search:** live suggestions with thumbnails; press <kbd>/</kbd> to jump to it
- **Artwork handling:** `js/artwork.js` crops the white padding out of product images and shows box art over a blurred backdrop of itself, and hardware photos on a light background
- Order history, account settings, and a store manager for admins (products, categories, featured toggle)
- A mobile tab bar, keyboard support, and respect for the "reduce motion" setting

### Classic: `capstone-client-videogamestore/`

The original storefront, built with jQuery, Bootstrap, Mustache templates and Axios.

---

## API reference

All request and response bodies are JSON. Protected endpoints need the header `Authorization: Bearer <token>`, using the token returned by `POST /login`. Tokens expire after 30 hours.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/login` | Public | Returns `{ token, user }`. The token is also sent in the `Authorization` header. |
| `POST` | `/register` | Public | Creates an account and an empty profile |

### Categories

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/categories` | Public | List all categories |
| `GET` | `/categories/{id}` | Public | Get one category |
| `GET` | `/categories/{id}/products` | Public | List the products in a category |
| `POST` | `/categories` | Admin | Create a category |
| `PUT` | `/categories/{id}` | Admin | Update a category |
| `DELETE` | `/categories/{id}` | Admin | Delete a category |

### Products

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/products?cat=&minPrice=&maxPrice=&subCategory=` | Public | Search; every filter is optional |
| `GET` | `/products/{id}` | Public | Get one product |
| `POST` | `/products` | Admin | Create a product |
| `PUT` | `/products/{id}` | Admin | Update every editable field, including stock |
| `DELETE` | `/products/{id}` | Admin | Delete a product |

### Shopping cart

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/cart` | Signed in | Get your cart |
| `POST` | `/cart/products/{productId}` | Signed in | Add one unit, or increase the quantity if it's already there |
| `PUT` | `/cart/products/{productId}` | Signed in | Set the quantity. Body: `{ "quantity": 3 }` |
| `DELETE` | `/cart` | Signed in | Empty the cart |

### Profile and orders

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/profile` | Signed in | Get your profile |
| `PUT` | `/profile` | Signed in | Update your contact and shipping details |
| `POST` | `/orders` | Signed in | Check out your cart. No body needed. |
| `GET` | `/orders` | Signed in | Order history, newest first |

### Example

```bash
# Sign in and save the token
TOKEN=$(curl -s -X POST localhost:8080/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"password"}' | jq -r .token)

# Add product 1 to the cart, then check out
curl -X POST localhost:8080/cart/products/1 -H "Authorization: Bearer $TOKEN"
curl -X POST localhost:8080/orders          -H "Authorization: Bearer $TOKEN"
```

### Error responses

Domain errors return a short JSON message:

```json
{ "message": "Product not found with id: 99" }
```

| Status | When |
|---|---|
| `400` | Invalid input, such as a cart quantity below 1 or a username that's already taken |
| `401` | Missing, invalid or expired token, or a wrong password |
| `403` | Signed in but not an administrator |
| `404` | The product, category, cart item or profile doesn't exist |
| `409` | Checking out with an empty cart |

The full specification is in [`openapi.yaml`](openapi.yaml), and you can try it interactively in Swagger UI.

---

## Project structure

```
src/main/java/org/yearup/
├── ECommerceApplication.java   Spring Boot entry point
├── controllers/                REST endpoints and access rules
├── service/                    Business logic (cart, checkout, catalog, profiles)
├── repository/                 Spring Data JPA repositories
├── models/                     JPA entities and cart objects
│   └── authentication/         Login and registration DTOs
├── dto/                        Order history response objects
├── exceptions/                 Domain exceptions + GlobalExceptionHandler
└── security/                   Spring Security and JWT setup
    └── jwt/                    Token creation, validation and request filter

src/main/resources/
├── application.properties
└── static/
    ├── capstone-client-arcade/          Modern frontend
    └── capstone-client-videogamestore/  Classic frontend

src/test/java/org/yearup/
├── controllers/   HTTP contract and security tests
├── service/       Business logic tests
└── repository/    Database tests against H2

database/          MySQL seed scripts
```

The backend follows a layered design: **controller → service → repository**. Controllers handle HTTP and access control, services hold the business rules, and repositories handle persistence.

---

## Architecture diagrams

### Entity relationship diagram

The MySQL schema: seven tables, their columns and types, and how they relate. `shopping_cart` links users to products with a quantity. Each order owns its line items, and every line item stores the price at the time of purchase.

![GameVault entity relationship diagram](docs/diagrams/GameVault-ERD.png)

### Class diagram

The Spring Boot backend by layer: controllers, services, repositories, and the domain models and DTOs. It shows which classes each one depends on.

![GameVault UML class diagram](docs/diagrams/GameVault-UML.png)

---

## Testing

```bash
./mvnw test
```

The suite has **72 tests**:

- **Controller tests (57):** a `@WebMvcTest` for every controller covering create, read, update and delete. They check status codes, JSON bodies and error messages. Each one runs through the real security setup, so they also prove that anonymous callers get `401`, regular users get `403` on admin endpoints, and rejected requests never reach the service.
- **Service tests:** Mockito unit tests for search, product updates, cart rules, profiles and checkout.
- **Repository tests:** `@DataJpaTest` against an in-memory H2 database.

To run a single group:

```bash
./mvnw test -Dtest='org.yearup.controllers.*Test'
```

---

## Design notes

- **Your identity comes from the token, never the request.** Cart, profile and order endpoints get the user from the JWT, so nobody can read or change another account by putting a different ID in the URL or body.
- **Checkout is all or nothing.** `OrderService.checkout` is `@Transactional`, so a failure part-way leaves neither a half-saved order nor a cleared cart.
- **Order history keeps its prices.** Each order line stores the price and discount at the moment of purchase. Names and images still come from the current catalog, with fallbacks if a product was deleted.
- **Usernames are case-insensitive at sign-in.** The login lookup lowercases the username. The Arcade frontend lowercases usernames when you register, so mixed-case accounts can still sign in.
- **Shared assets.** The Arcade frontend uses the product images from the classic frontend's folder instead of keeping a second copy.

---

## Author

**Kidus Assefa**, Year Up capstone project
