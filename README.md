<div align="center">

```
                  (
                   )
                ___...___
               /          \
              |  BREWHUB   |
              |            |
               \__________/
                 \_______/
```

# ☕ BrewHub

### *Order. Brew. Enjoy.*

A full-stack coffee ordering and café management platform, built to bring the café counter online.

**`React.js`**  •  **`Spring Boot`**  •  **`MySQL`**  •  **`JWT`**  •  **`WebSocket`**

</div>

<br>

> ☕ *"From choosing your favorite blend to running the whole café — everything in one place."*

---

## 🌟 About

**BrewHub** digitizes café operations end-to-end. Customers browse the menu, book tables, place orders, and track them live. Staff run the entire café — menu, orders, tables, customers — from a single dashboard.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 👤 Customer
- 🔐 Secure registration & JWT login
- ☕ Browse the digital menu
- 🛒 Cart & online ordering
- 🪑 Table booking
- 📦 Real-time order tracking
- 💳 Online payments (Razorpay)
- 🙋 Profile management

</td>
<td width="50%" valign="top">

### 👨‍🍳 Staff / Admin
- 📋 Add, edit & remove menu items
- 🔄 View & update order status
- 🪑 Manage table bookings
- 👥 Manage customer records
- 📊 Monitor café operations

</td>
</tr>
</table>

---

## 🛠️ Tech Stack

| Layer | Technologies |
|:---|:---|
| 🎨 **Frontend** | React.js, JavaScript, HTML5, CSS3, Axios, React Router |
| ⚙️ **Backend** | Java, Spring Boot, Spring Data JPA, Spring Security, REST APIs |
| 🗄️ **Database** | MySQL |
| 🔑 **Auth** | JWT |
| 💳 **Payments** | Razorpay |
| 🔄 **Real-time** | WebSocket |

---

## 🏗️ Architecture

```
   React.js UI   ──▶   Spring Boot REST API   ──▶   MySQL + JWT Security
```

---

## 🚀 Getting Started

### 1️⃣ Clone the repo
```bash
git clone https://github.com/yourusername/brewhub.git
```

### 2️⃣ Run the backend
```bash
cd backend
mvn spring-boot:run
```
📍 Runs on `http://localhost:8080`

### 3️⃣ Run the frontend
```bash
cd frontend
npm install
npm start
```
📍 Runs on `http://localhost:3000`

### 4️⃣ Set up the database
```sql
CREATE DATABASE brewhub;
```

Update `application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/brewhub
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

---

## 📂 Project Structure

```
BrewHub/
├── frontend/          React app (components, pages, services)
├── backend/           Spring Boot app (Java source, resources)
└── README.md
```

---

## 🗺️ Roadmap

- [ ] 🤖 AI-based coffee recommendations
- [ ] 📱 Mobile app
- [ ] 🔔 Push notifications
- [ ] 📊 Sales analytics dashboard
- [ ] ⭐ Customer reviews & ratings
- [ ] 🎁 Loyalty & reward points
- [ ] 🧾 Digital invoicing

---

## 👩‍💻 Developer

**Srinithi S**
🎓 B.E. Computer Science & Engineering — Java & Web Development

`Java` · `Spring Boot` · `React.js` · `JavaScript` · `MySQL` · `REST API` · `JWT`

---

<div align="center">

### ☕ Order Smart. Brew Fresh. Enjoy More.

If you find this project useful, consider giving it a ⭐

**Made with ❤️ and lots of ☕**

</div>
