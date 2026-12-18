*This project has been created as part of the 42 curriculum by thphilip, ugbrouar, maregnie, ttremel.*

# Ft_transcendence

## Description:

### Transcendence (aka Trans.):

**ft_transcendence** is a project making part of the last level of the 42 curriculum, it's the biggest project in the common core and can be consider as the **final boss**.
The objectivs are to create, in teams of 4 or 5 students, a secured website with a account system, features and more, storing everything in a database, we are free to do whatever we want on our website, as long as we have enough modules set in the subject.
the project aim to teach team work on a big project, forcing good communication, tasks repartition and organisation.
Technically, it aim to teach docker, database, frontend and backend and more depending on the modules we chose.

### Only losers lose:

**Only losers lose** is a very good name for our website. It's a simple **blackjack**, following the classic rules, you can bet whatever you want, you can double and split, the only thing we didn't implement is the insurance system.
We design a complete website, with a frontend, a backend, and a database, all that using a docker system. it contains a signup/login system, a almost complete blackjack where you can create or join a game and play, and a friends and in real time chat feature.

## Team Information :

### Thomas PHILIPPE, Project Owner / Developer:

**Thomas** is the **project owner**, his objective is to direct the project, what we decide to do, what is consider finish, and chose when we get evaluate. But we choosed to do a democratie, everyone shared his ideas, and we voted for the best, we decided what is finish, we decided when we get evaluate.
Thomas presence is still usefull cause he is, like everyone, a developers, he was in charge of the frontend (all the html and css), he design the site, made all the pages and functionality, and help for the connection with the backend.

### Ugo BROUARD, Project Manager / Developer:

**Ugo**, as **manager**, took charge—like a human resources manager—of the entire organization, albeit tedious but essential, of meetings and work sessions; he monitored the progress of the project as well as any potential blockages and, above all, ensured communication within the team.
He fulfilled his mission well.
On the development side, he designed the entire database as well as all the game logic, user management and security management, working closely with Thomas to ensure connection with the user interface (frontend).

### Téodoric TREMEL, Technical Leader / Developer:

**Téodoric**, aka téo, is the **technical leader**, his job was to research, to find and to choose the tools we needed for the project, he finded the framework for the frontend and the backend, he also finded the database and the real time library (socket.io).
On the project, he developed the friends system, with everything with it like the in game invite, the possibility to block, and the chat in real time.
He also design the beautiful coins of the blackjack.

### Mathis REGNIER LEROY, Developer:

**Mathis**, is a simple **developer**, he setup the docker and the docker-compose system, he built the LAN multiplayer system and setup the internationalisation for the multilingual support (i18n). He also found the assets and made all the translations. He did some backend especially for the blackjack game.


## Instruction to start the project:

### 1. Prerequisites:

You need to install the following tools before getting started.

#### Docker (v29.9.0 or later)

Used to build and run the project's containers.

- Check your version: `docker --version`
- Installation: https://docs.docker.com/get-docker/
- Make sure the Docker daemon is running (`docker info` should not return an error).
- Docker Compose v2 is also required (docker compose version).
- On Linux, add your user to the `docker` group to run commands without `sudo`.

#### GNU Make (v4.3 or later)

Used to run the project's tasks (build, start, stop, etc.) through the `Makefile`.

- Check your version: `make --version`
- Installation:
  - Debian/Ubuntu: `sudo apt install make`
  - macOS: `brew install make` (it is installed as `gmake`)
  - Windows: use WSL, or install via Chocolatey (`choco install make`)

#### Node.js (v22.23.2 or later)

Used to run the JavaScript/TypeScript tooling and the backend. It includes `npm`.

- Check your version: `node --version`
- Installation: https://nodejs.org/
- To manage several Node versions, we recommend [nvm](https://github.com/nvm-sh/nvm): `nvm install 22.23.2 && nvm use 22.23.2`

#### OpenSSL

Used to generate secure random secrets and HTTPS certificates.

- Check your version: `openssl version`
- Installation:
    - Debian/Ubuntu: `sudo apt install openssl`
    - macOS: usually already installed.
    - Windows: available through WSL or an OpenSSL installation.

### 2. Start the project:

1. copy **env.example** with: `cp .env.example .env` in a terminal
2. modify it: APP_KEY and SOCKET_SECRET
3. For generate the socket secret `openssl rand -base64 48` in a terminal and copy what it returns to the **SOCKET_SECRET** variable
4. For generate the app keys `cd back && npm install &&node ace generate:key --show` and copy
what it returns to the **APP_KEY** variable
5. `cd ..`
6. `make` and wait

**Makefile commands:**

| Command | Action |
|---|---|
| `make` or `make build` | Creates the data folders, then builds and starts all the containers in the background |
| `make start` | Starts the containers without rebuilding them, with the logs in the terminal |
| `make status` | Shows the state of the containers |
| `make logs` | Shows the logs of the containers |
| `make stop` | Stops the containers |
| `make urls` | shows the two different urls to connect to our website |
| `make clean` | Deletes the containers and the volumes |
| `make fclean` | Same as `make clean`, and also deletes the images |
| `make re` | `make fclean`, then `make build` |

 ### 3. Log in to our website:

After starting the project, available URLs are displayed in the terminal.

The site has been tested on Google Chrome and Brave, but it can also work on other browsers except firefox.

Local access:

On the computer running the project, you can access the website using:

https://localhost:8443

LAN Access:

Other users connected to the same local network can access the website using the LAN IP address of the computer running the project:

https://'your-ip-address':8443

The API is also accessible via the reverse proxy using the following URL:

https://'your-ip-address':8443/backend/

The website and its API are therefore accessible by other computers on the local network. The backend itself is not directly exposed on a separate port.

## Features:

### Account (create and change)

When you connect to the website for the first time, you are automatically redirected to the signup page, here you have to put your username, it can be seen by everyone and it will be use by other user to add you to their friend list, Next you have to put your email (you can use a fake one, it’s used for identification, not to send emails), and finaly you have to put your password and confirm it, don't forget it cause it's the only way to connect to your account, and finaly click on `Sign up` to confirm the creation of your account.
Now if you leave or click on `Log out` on the profile page, you can reconnect at any moment, with your email and password, using the `Log in` section.
All of your information can be change on your profile page, your username and email have to be unique, when you create your account you start with 100 coins

### Blackjack (multiplayer game)

After you Signed up, you can access the blackjack, you can create your game or join the game of someone else, click on `Create` to access the personalisation, you can chose between private, witch means it need a password to join, and public, witch means it can be joined by anyone, then you set the name, it has to be unique, if you chose private, you have to set the password, and finaly set the maximum number of player, then click on `Create` to start your game.
You can also click on `Join`, witch show all the game in play, select the one you want to join, if it has a padlock, it's private and it will ask you for the password, if it success you will join the game

---
Inside a game, if you create it you are the **Host**, the host start every round and can close the game, if he leaves (or become spectator) the first who joined become the host, if there is nobody the game is closed.
If you join someone's game or click on `spectator`, you become a spectator, you dont play, you can just watch the game, but if there is room for a player you can click on `play` to become a guest, and you can play.

---
To play you have to wait for the host to start, when he does, you have 15 seconds to bet by clicking on the coins of value, at the end of the timer, your bet is locked and you can play. if you have any question you have the rules and the tutorial to help you.

---
you can invite any of your friend in a game, click on `invite` then chose the friend you want to invite, they will receive the invite on your chat with him, if he click on `join` he will automatically arrive, even if it's private, it won't ask for the password.


### Friends and chats (and other user profiles)

Users can interact with each other through the friends system and real-time chat.

**Profiles:**
- View your own profile and edit your personal information.
- Visit other users' profiles to see their public information.
- Access other users' profiles from the friends list or other parts of the site.

**Friends:**
- Search other users by their username.
- Send, accept or decline friend requests.
- View the friends list.
- Delete friends.
- Block or unblock other users from their profile.

**Live chat:**
- Send and receive private messages instantly.
- Messages are stored in the database, so conversations are preserved between sessions.
- Display notifications when receiving new messages.
- Invite friends to a blackjack game directly via chat. They can join the party using the invitation without entering its password.


## Technical Stack:

### Docker:

The whole project runs in **Docker**, orchestrated with **Docker Compose**. One command builds and starts every service.

**Services:**

| Service | Image | Role |
|---|---|---|
| `postgres` | `postgres:17` | The database.
| `backend` | `back/Dockerfile` (`node:22-alpine`) | At startup, it runs the database migrations and builds the app. |
| `frontend` | `front/Dockerfile` (`node:22-alpine`) | The Vue 3 website, served by Vite in HTTPS |
| `https` | `caddy:2-alpine` | The reverse proxy, the only entry point from outside. |
| `rtc` | `rtc/Dockerfile` (`node:22-alpine`) | The Socket.IO server, for the real-time features. |
| `redis` | `redis:7-alpine` | Carries the real-time commands from the backend to `rtc`, and is used by the Socket.IO Redis adapter. |

**Network and ports:**

All the services are on the same bridge network, `transcendence`, and talk to each other with their service name.
Only Caddy opens ports on the computer (PostgreSQL also opens port 5432, but only on `127.0.0.1`):

| Port | Leads to |
|---|---|
| `8443` | Main entry point in HTTPS. Serves the website and forwards API requests (`/backend/`) and Socket.IO connections (`/socket.io/`) through Caddy. |
| `8080` | Redirects HTTP requests to the HTTPS website on port `8443`. |
| `5432` | PostgreSQL database. Only accessible from the host machine through `127.0.0.1`. |


The frontend automatically builds the API URL using the address from which the website was opened.
It sends API requests to https://<address>:8443/backend/.

Caddy removes the /backend prefix and forwards these requests to the backend service. Socket.IO connections are handled separately through /socket.io/ and forwarded to the rtc service.

This allows other computers on the local network to use the application through Caddy, without exposing the backend or RTC services directly on the host machine.

**HTTPS and certificates:**

- When their image is built, the backend and the frontend each create a self-signed certificate with `openssl`, valid for 365 days. They use it to serve HTTPS, even inside the Docker network.
- At startup, they copy their certificate in a shared volume (`backend_cert` and `frontend_cert`). Caddy waits for both certificates (up to 60 seconds, in `docker/start-proxy.sh`), then trusts them to talk to the services.
- For the browser, Caddy uses its own internal certificate authority (`tls internal`). It is not a public authority, so the browser shows a security warning the first time.

**LAN multiplayer:**

The website can be played by several computers on the same local network.
`docker/compose.sh`, used by the Makefile, finds the LAN IP address of the computer (or takes `LAN_HOST` from the `.env` file), gives it to the containers, and shows the addresses to use:

```
Site HTTPS : https://<LAN_IP>:8443
Site HTTPS (local): https://localhost:8443
```

The other players only have to open `https://<LAN_IP>:8443` in their browser.

**Data persistence:**

| Volume | Content | Location |
|---|---|---|
| `postgres_data` | The database | `/home/<USER>/data/postgres/` |
| `caddy_data` | The certificates of Caddy | `/home/<USER>/data/caddy_data/` |
| `backend_cert`, `frontend_cert` | The certificates shared with Caddy | Docker volumes |
| `caddy_config` | The configuration of Caddy | Docker volume |

The database and the certificates of Caddy are stored in `/home/<USER>/data/`, so they are kept when the containers are stopped, rebuilt or deleted.

**Configuration:**

Everything is configured in the `.env` file at the root of the project, created from `.env.example`:
- `USER`: your username, used for the data folders and the certificates;
- `APP_KEY`: the secret key of AdonisJS;
- `SOCKET_SECRET`: the secret shared by the backend and `rtc` to sign the real time tickets;
- `DB_*`: the connection to PostgreSQL;
- `LAN_HOST` (optional): the IP address to use, if it is not found automatically.

### Frontend:

The **frontend** is the part of an application that users can see and interact with. It is responsible for displaying information, managing user interactions, and providing a clear and easy-to-use interface.

It connects the user to the application's features by displaying data received from the backend and allowing users to interact with it through buttons, forms, menus, and other interface elements.

A good frontend should be:
- **User-friendly:** easy to understand and navigate.
- **Dynamic:** able to update its content when data changes.
- **Responsive:** able to adapt to different screen sizes.
- **Maintainable:** organised in a way that makes future changes easier.

#### Vue.js

The frontend of this project was developed using **[Vue.js](https://vuejs.org/)**, a JavaScript framework designed to build modern and dynamic user interfaces.

Vue.js is based on a component system. Each component represents a part of the interface and can contain its own HTML structure, JavaScript logic, and CSS styles. This makes the application easier to organise, reuse, and maintain.

Vue.js also provides a reactive system: when the application's data changes, the interface is automatically updated. This avoids having to manually modify HTML elements and makes the development of interactive applications much easier.

The project uses **[Vite](https://vite.dev/)** alongside Vue.js. Vite is a lightweight development tool that provides a fast local development server and handles the application build for production.

Vue.js uses several features to make interface development easier:

- **Single File Components (`.vue`):** Each component is stored in a `.vue` file, which groups its HTML (`template`), JavaScript (`script`) and CSS (`style`).
- **Reactive variables (`ref`):** Allow us to store data that can change over time. When a reactive variable changes, Vue automatically updates the interface.
- **`v-for`:** Allows us to loop through a list of data and automatically display an element for each item.
- **`v-if`:** Allows us to display or hide elements depending on a condition.

Here is an example combining these concepts:

```vue
<script setup>
import { ref } from 'vue'

// Reactive variables
const users = ref([
	{ id: 1, name: 'Alice', online: true },
	{ id: 2, name: 'Bob', online: false },
	{ id: 3, name: 'Charlie', online: true }
])

const showUsers = ref(true)

// Function to toggle the user list
function toggleUsers() {
	showUsers.value = !showUsers.value
}
</script>

<template>
	<div>
		<h2>User list</h2>

		<button @click="toggleUsers">
			Toggle users
		</button>

		<ul v-if="showUsers">
			<li v-for="user in users" :key="user.id">
				{{ user.name }}

				<span v-if="user.online">
					- Online
				</span>
				<span v-else>
					- Offline
				</span>
			</li>
		</ul>
	</div>
</template>
```

In this example:
- `ref()` creates reactive variables to store the user list and control its visibility.
- `v-for` loops through the users and creates a list item for each one.
- `v-if` and `v-else` display the user's status depending on whether they are online or offline.
- `@click` detects a button click and calls the `toggleUsers()` function.
- When `showUsers` changes, Vue automatically updates the interface without requiring any direct DOM manipulation.

This example demonstrates how Vue.js combines reactive data and simple directives to create interactive interfaces with very little code.

### Backend:


The **backend** is the server-side part of an application. It runs behind the scenes and powers everything users interact with on the frontend: it receives requests, applies the business rules, reads and writes data, and sends back responses.

A good Backend should be:
- **Secure:** validate and sanitize all input, hash passwords, protect against common attacks (SQL injection, XSS, CSRF), use HTTPS, and keep secrets out of the code.
- **Reliable:** handle errors cleanly, return clear status codes and messages, and keep logs so problems can be traced.
- **Performant:** respond quickly, use efficient database queries and caching where it makes sense.
- **Scalable:** handle growing traffic, ideally by staying stateless so several instances can run in parallel.
- **Maintainable:** use a clear structure and consistent conventions, keep the code readable, and separate responsibilities (routes, controllers, services, models).
- **Tested:** cover critical logic with unit and integration tests.
- **Documented:** describe endpoints, environment variables and setup steps so new contributors can get started quickly.
- **Observable:** provide logging, monitoring and health checks to detect issues early.

#### AdonisJS v6
The backend is built with [AdonisJS](https://adonisjs.com/) v6, a full-featured, TypeScript-first web framework for Node.js. It includes the main building blocks out of the box, so few extra dependencies are needed.

- Language: TypeScript, with first-class support and no extra setup to start coding.
- Built-in features: routing, controllers, validation, authentication, ORM (Lucid), middleware, and the `ace` command-line tool.
- Requires: Node.js 20 or later (see the prerequisites above).
- Useful commands:
  - `node ace serve --hmr`: start the development server with hot reload
  - `node ace build`: compile the project for production
  - `node ace list`: list all available commands
- Documentation: https://docs.adonisjs.com/


### Database:

<img width="1804" height="1592" alt="db_diagram" src="https://github.com/user-attachments/assets/be112a7c-e443-46b7-9989-9a852bc6e016" />

**diagram**

https://dbdiagram.io/d/6a58d64c067336e1de8e5eb6

#### What is a Database?

A database is an organized collection of data stored electronically. It allows applications to store, retrieve, update, and delete information efficiently.

Databases are used to manage information in a structured way, making it easier to access and maintain data while ensuring consistency.

In our project, the database stores information such as user accounts, wallets, friendships, game rooms, blackjack games, and chat messages.

Unlike a simple collection of files, PostgreSQL organizes information into tables made up of rows and columns. Each table represents a type of information, and relationships between tables allow data to be connected.

All of those Tables have their use, for example, the table **users** is use to make and store every account with:
- a username and email
- a password stored hashed
- their api_key hashed for the most part
- and profile parameters (language or avatar).

While the table **game_rooms, blackjack_rounds and blackjack_hands** store all the information relative to a game like:
- the style and parameter set by the host,
- the current status of the game and the rounds,
- the players and their bets/hands,
- and the dealer and his cards.

#### PostgreSQL

PostgreSQL is based on a relational model:

- **Tables:** Organize data into different categories, such as users, wallets, or game rooms.
- **Rows:** Represent individual records stored in a table.
- **Columns:** Define the properties of each record, such as an ID, username, or email.
- **Primary Keys:** Uniquely identify each record in a table.
- **Foreign Keys:** Create relationships between tables by referencing records in other tables.
- **SQL Queries:** Allow applications to insert, retrieve, update, and delete data.

PostgreSQL also supports transactions, which allow multiple database operations to be executed as a single unit. If an operation fails, the transaction can be rolled back to prevent inconsistent data.

#### Advantages of PostgreSQL

We chose PostgreSQL for our project because it offers several advantages:

- **Reliability:** Helps maintain data integrity and consistency.
- **Relational structure:** Makes it easy to organize and connect different types of data.
- **Transactions:** Ensures that multiple operations succeed or fail together.
- **Security:** Provides user permissions and access control.
- **Performance:** Efficiently handles complex queries and large amounts of data.
- **Open-source:** Free to use, with a large community and extensive documentation.

PostgreSQL is well suited to our project because it allows us to manage relationships between users, wallets, friendships, game rooms, blackjack games, and chat messages in a reliable and structured way.

### Realtime features (Socket.io and redis):

#### Socket.io

Socket.io is a library for realtime, bidirectional, event-based communication between clients and the server. It uses WebSockets and falls back to HTTP long-polling when WebSockets are unavailable.

- Used for: instant exchange of events and messages between connected clients (e.g. notifications, live updates, chat).
- Documentation: https://socket.io/docs/v4/

#### Redis

Redis is an in-memory data store system. It runs as a separate service (here, in its own Docker container).

- Used for: the Socket.io Redis adapter, which relays events between several server instances so that every connected client receives them, whichever instance it is connected to.
- Also usable as a fast cache for temporary data.
- Check that it is running: `docker compose ps` (or `redis-cli ping`, which should answer `PONG`).
- Documentation: https://redis.io/docs/

## AI Usage

During the development of this project, we used AI tools such as ChatGPT or Claude as an assistance tool.

AI was mainly used for:

- **Understanding:** getting explanations about technologies, programming concepts and documentation.
- **Debugging:** understanding error messages and investigating problems in our code.
- **Development assistance:** discussing possible solutions and implementation approaches when we encountered difficulties.
- **Documentation:** improving the wording, structure and clarity of our README.

AI was used as a support tool, not as a replacement for our own work. We reviewed the suggestions, adapted them to our project and tested the resulting code ourselves.


## Modules

### Listing and Score

A Major module is worth 2 points and a Minor module is worth 1 point. The subject requires 14 points: our project reaches **22 points**.

| # | Category | Module | Type | Points |
|---|---|---|---|---|
| 1 | Web | Use a framework for both the frontend and backend | Major | 2 |
| 2 | Web | Implement real-time features using WebSockets | Major | 2 |
| 3 | Web | Allow users to interact with other users | Major | 2 |
| 4 | Web | Use an ORM for the database | Minor | 1 |
| 5 | Web | A public API to interact with the database with a secured API key, rate limiting, documentation, and at least 5 endpoints | Major | 2 |
| 6 | Web | A complete notification system | Minor | 1 |
| 7 | Accessibility and Internationalization | Support for multiple languages | Minor | 1 |
| 8 | Accessibility and Internationalization | Support for multiple browsers | Minor | 1 |
| 9 | Gaming and user experience | Implement a complete web-based game | Major | 2 |
| 10 | Gaming and user experience | Remote players | Major | 2 |
| 11 | Gaming and user experience | Multiplayer game (more than two players) | Major | 2 |
| 12 | Gaming and user experience | Implement spectator mode for games | Minor | 1 |
| 13 | Gaming and user experience | Game customization options | Minor | 1 |
| 14 | User Management | Standard user management and authentication | Major | 2 |


### Choices Justifications and Implementation

**1. Use a framework for both the frontend and backend (Major, 2 points)**

- **Why:** frameworks give us a clear structure, routing and ready-made tools, so we could focus on the features of our website instead of rewriting the basics. Vue 3 is simple to learn, and AdonisJS is a complete TypeScript backend framework with routing, validation, authentication, sessions, an ORM and rate limiting in one ecosystem.
- **How:** the frontend is a Vue 3 application built with Vite, with Vue Router for the pages and vue-i18n for the translations. The backend is an AdonisJS 6 application in TypeScript, organized in controllers, VineJS validators, middlewares and services, with session authentication and rate limiting.
- **Who:** Téodoric chose the frameworks, Thomas built the frontend, Ugo and Téodoric built the backend.

**2. Implement real-time features using WebSockets (Major, 2 points)**

- **Why:** chat messages and blackjack actions must appear instantly for every player, without reloading the page.
- **How:**
  - A dedicated service, `rtc`, runs a Socket.IO server. After an action, the backend publishes a command on Redis (send an event to a room, or make a user join or leave a room), and `rtc` executes it. The Socket.IO Redis adapter broadcasts the events.
  - Each socket is authenticated with a ticket: a token signed with a secret shared by the backend and `rtc`, valid for 60 seconds. It lists the rooms the user can join: their personal room, their chats and their blackjack tables.
  - After a disconnection, Socket.IO reconnects automatically and asks the backend for a new ticket.
- **Who:** Téodoric (Socket.IO, Redis and chat), Ugo (game events).

**3. Allow users to interact with other users (Major, 2 points)**

- **Why:** blackjack is more fun with friends: users need to find each other, talk, and invite each other to a table.
- **How:**
  - **Friends:** users can search other users by username, send friend requests, accept or refuse them, see their friends list and remove a friend.
  - **Chat:** Messages are stored in the database and sent in real time.
  - **Profiles:** each user has a profile page with, and can open the profile of other users.
  - **Block:** from the profile of another user, a user can block or unblock them. A blocked user cannot send them messages anymore.
- **Who:** Téodoric (friends system and chat), Thomas (pages and interface), Ugo (interaction users profile).

**4. Use an ORM for the database (Minor, 1 point)**

- **Why:** an ORM gives us models, relationships and migrations, and protects the database against certain SQL injections. Lucid is the official ORM of AdonisJS, so it works directly with its validation and authentication.
- **How:** every table has a Lucid model with its relations (a user has a wallet, transactions, friends, blackjack hands...). The schema is created by migrations, run automatically when the backend starts. Money operations, like bets and payouts, run inside database with controllers and secure transactions.
- **Who:** Ugo.

**5. A public API to interact with the database with a secured API key (major, 2 point)**
- **Why:** to be able to connect from the terminal, to interact with the site will keeping an identity (with the command `curl`)
- **How:** the API use an API_KEY to be able to connect to the website without using cookies, via a different securisation system to protect the routes.
- **Who:** Ugo (backend and database)

**6. A complete notification system (Minor, 1 point)**

- **Why:** users must know when something concerns them (friend request, game invitation, new message...), even when they are on another page.
- **How:** notifications are stored in a `notifications` table, with the receiver, the sender, a type and a message. The backend creates one for a friend request, a game invitation and a new chat message, and sends it at once to the receiver with the `notification:new` Socket.IO event. Users get their notifications with `GET /notification/me` and delete them with `DELETE /notification/:id`, and the side navigation shows live counters on the `Friends` and `Chats` icons.
- **Who:** Téodoric (backend and database), Thomas (frontend).

**7. Support for multiple languages (Minor, 1 point)**

- **Why:** our players do not all speak the same language, so the website should be usable in several languages.
- **How:** the frontend uses vue-i18n, with one file per language in `front/src/locales/`: English, French and Spanish. Each file is loaded automatically. Every text shown to the user, including the Privacy Policy and the Terms of Service, uses a translation key. English is used when a text is missing. Users choose their language with the language switcher on the profile page: the choice is saved in their account and applied again when they come back.
- **Who:** Mathis.

**8. Support for multiple browsers (Minor, 1 point)**

- **Why:** Users should be able to access our website regardless of the browser they use.
- **How:** We tested the website on Google Chrome and Brave to make sure its features and interface work correctly on both browsers.
- **Who:** The whole team (browser testing and compatibility fixes).

**9. Implement a complete web-based game (Major, 2 points)**

- **Why:** blackjack is a classic casino game, with simple and well-known rules. It works well with several players at the same table and with virtual coins.
- **How:**
  - The whole game logic runs on the backend, so players cannot cheat from their browser.
  - Cards are drawn with `crypto.randomInt`, with an infinite number of decks. The dealer stands from 17.
  - Players can hit, stand, double and split.
  - Payouts: a blackjack pays 2.5 times the bet, a win pays 2 times the bet, and a draw gives the bet back.
  - Each user has a wallet of virtual coins, with 100 coins at signup.
  - The rules and a tutorial are available in the game.
- **Who:** Ugo (game logic backend and database), Thomas (game interface).

**10. Remote players (Major, 2 points)**

- **Why:** to play together, players must be able to join the same table from different computers.
- **How:**
  - The website is served on the local network through Caddy, in HTTPS. Players open the address shown when the project starts.
  - Their browsers reach the API and Socket.IO through the same address, under `/backend/`.
  - The backend and RTC services are not directly exposed on host ports. Clients access them through Caddy, which forwards API and Socket.IO requests to the appropriate services.
  - The state of the game is kept on the server, so every player sees the same table.
  - Actions are sent to the API, and their result is sent to all the players with Socket.IO.
  - Disconnections: Socket.IO reconnects automatically with a new ticket, and after a page reload, the client gets the current round from the server (`GET /round/:id/current`).
- **Who:** Mathis (local network, Docker and HTTPS), Téodoric (Socket.IO), Ugo (game, Socket.IO).

**11. Multiplayer game (more than two players) (Major, 2 points)**

- **Why:** a blackjack table is naturally shared by several players.
- **How:**
  - A table accepts up to 5 players, a number chosen by the host when creating it.
  - All the players bet during the same betting phase, then play their hands against the same dealer.
  - Each action updates the table for everyone with the `blackjack:updated` event.
  - The dealer plays only when every hand is finished or time is up, so the round is resolved in the same way for all the players.
- **Who:** Ugo (game logic backend and database), Thomas (game interface), Mathis (LAN).

**12. Implement spectator mode for games (Minor, 1 point)**

- **Why:** users can watch a table before taking a seat, or keep watching after leaving their seat.
- **How:** a spectator receives the same real-time updates as the players, but cannot bet. A spectator can become a player if a seat is free, and a player can go back to spectator mode.
- **Who:** Ugo (backend and database).

**13. Game customization options (Minor, 1 point)**

- **Why:** Players should be able to customize their game rooms to suit their preferences before starting a blackjack game.
- **How:** When creating a game, the host can choose its name, set it as public or private, define a password for private games, and select the maximum number of players allowed at the table as well as the color of the game carpet.
- **Who:** Ugo (backend and database), Thomas (frontend and interface).

**14. Standard user management and authentication (major, 2 points)**

- **Why:** every good website have his user authentication system, it was an evidence to set it up.
- **How:**
  - if you aren't loged in you are sent to the sign up/log in page where you have to put your information.
  - when you are loged in you can change your information in the profile section.
  - all the user can see your profile, it will be use for friends and games.
  - A cookie is created when you log in, it is linked to your account and helps keep your authentication.
- **Who:** Ugo (backend and database)



## Individual contributions

### Thomas PHILIPPE

Thomas contributed to the overall development of the project.

His main contributions include:

- **Frontend:** designed and developed the site interface, including pages, layouts, components, and styling.
- **User interface:** implemented interactions and navigation between different pages.
- **Blackjack:** created the game interface and its animations.
- **Integration:** allowed to connect the different parts of the application and ensured that the frontend worked correctly with the backend, including on mobile devices.
- **Testing and Debugging:** helped identify and troubleshoot issues during development.


### Ugo BROUARD

Ugo was responsible for a significant part of the project’s development, in particular the backend and database. He also played an important role in the management and organization of the project.

His main contributions include:

- **Database:** designed and implemented the complete database structure including tables, relationships, migrations, and data organization.
- **Backend:** developed much of the backend including controllers, business logic, database interactions, and API endpoints.
- **Blackjack:** has implemented the logic of the game, such as game management, player actions, bets, hands and winnings. He also worked on the synchronization of the multiplayer game using the tools developed by the team.
- **User management:** worked on account management, authentication, and security.
- **Project management:** coordinated the team’s work, organized tasks, and monitored the project’s progress.
- **Frontend Integration:** helped connect the frontend features to the backend and ensure proper data exchange.


### Téodoric TREMEL

- **Technical research:** researched and selected the main technologies used in the project, especially the backend framework.
- **Friends System:** has developed the friend system, including friend requests and notifications.
- **Real-time chat:** implemented the real-time chat system using Socket.IO.
- **Game Invitations:** has developed the feature that allows users to invite their friends to blackjack games.
- **Visual Assets:** designed the blackjack coin’s assets.


### Mathis REGNIER LEROY

- **Docker:** configured Docker and Docker Compose for the project.
- **Multiplayer LAN:** implemented the local network configuration, allowing players to connect from different computers.
- **Internationalization:** configured the i18n system to support multiple languages.
- **Visual Assets and Translations:** gathered visual resources and worked on the website translations.
- **Testing and Debugging:** helped identify and troubleshoot issues during development.


#### challenges faced

We didn’t encounter any major problems other than having our eyes bigger than our stomach, but the solution was easy to find: reducing our ambitions by making choices for a more feasible project that remains clean.


## Project Management:

### Team Organization:

Our organisation was simple, we started by giving every on a task and when he finished, he does an other one. Sometimes we do meatings to get the advancement of everyone, who want to do what thing and so on, we use a simple communication system called Discord, and because we do a programmation projet, we obviously use Github, it allow a team to work on the same projet and provide a lot of usefull tools and concepts. we also used Teldraw, which is a free collaborative whiteboard web application.



## Resources:Information  

for the frontend:
- https://www.youtube.com/watch?v=6hCGTJCo_Uo
- https://www.youtube.com/playlist?list=PLMS9Cy4Enq5JAzNgWPK96HnkE_U7Ol3im

for the frontend framework (VueJS + Vite):
- https://www.youtube.com/watch?v=Kt2E8nblvXU
- https://vuejs.org/guide/

for the docker and proxy:
- https://caddyserver.com/docs/
- https://hub.docker.com/

for the language traduction:
- https://www.wanadevdigital.fr/948-maitriser-la-traduction-i18n-dans-un-projet-web-partie-1-configurer-proprement/

for the backend (adonisJS):
- https://adonisjs.com/
- https://stackoverflow.com/

- for data base:
  - https://dbdiagram.io/home

- for backend:
  - https://www.w3schools.com/vue/vue_http.php
  - https://v5-docs.adonisjs.com/reference/validator/rules/trim
  - https://docs.adonisjs.com/guides/security/hashing
  - https://docs.adonisjs.com/guides/auth/session-guard
  - https://docs.adonisjs.com/guides/basics/session
  - https://lucid.adonisjs.com/docs/introduction

- socket.io:
  - https://socket.io/docs/v4/


