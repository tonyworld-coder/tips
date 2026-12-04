# QuizCash

Quiz and rewards app: players sign in, answer scheduled questions, earn points, and spend those points on airtime and data. Built as an **Expo (React Native)** app and a **PHP** API.

The phone app and the API live in different folders on this computer (`C:\projects\react_native_projects\Tips` and `C:\laragon\www\quizApp`). This repository puts both in one place for **portfolio and HR review**. The running copies were left where they are.

The app calls **https://www.quizcash.com.ng**. Those URLs match the scripts in `backend/`. Airtime and data provider keys, the app `.env`, and user profile photos are **not** included.

---

## Highlights (portfolio)

- **Accounts** — Registration, login, email OTP, forgot-password and reset, logout, and account deletion.
- **Quiz** — Fetch the current question, options, and a YouTube link. A countdown leads into the game. Correct play updates the player’s points.
- **Participation** — The API records who joined a round and can return that list on a schedule.
- **Wallet** — Point balance, airtime top-up, data top-up, and a transaction history.
- **Profile** — Username edit and profile photo upload. Photos are stored under `uploads/` and are not in this repo.
- **Admin** — Add and remove admins, list users, and publish a quiz (question, options, YouTube link).
- **Operations** — Maintenance mode the app checks on launch, app-version check, and Expo push notifications.

## Tech stack

| Layer | Technology |
|--------|------------|
| App | Expo, React Native, React Navigation, Axios |
| API | PHP, JSON endpoints |
| Database | MySQL (`quizapp`), mysqli and PDO |
| Airtime and data | N3TData |
| Notifications | Expo push tokens |

## Repository layout

```
quizcash/
├── mobile/     # Expo app (screens, quiz UI, wallet, admin tools)
└── backend/    # PHP API (auth, quiz, payments, notifications)
```

On this PC the same code also stays in:

- `C:\projects\react_native_projects\Tips`
- `C:\laragon\www\quizApp`

---

## Quick start (local)

**Backend.** Laragon (or any PHP + MySQL host). The database name is `quizapp`. Connections are in `backend/quizAppMysqliDbConfig.php` and `backend/quizAppPDODbConfig.php` (`localhost`, user `root`, empty password). Point the web root at `backend`, or copy it to `www/quizApp`, then open `http://localhost/quizApp`.

For airtime and data, copy `backend/payment/secrets.example.php` to `backend/payment/secrets.php` and fill in the N3TData token and login.

**App.**

```powershell
cd mobile
npm install
npx expo start
```

The screens currently call `https://www.quizcash.com.ng`. To use a local API, point those URLs at `http://<your-lan-ip>/quizApp` (the commented example is in `mobile/.env.example`). A device on the same Wi-Fi cannot use `localhost`.

---

## Security and configuration

- `backend/payment/secrets.php` and `mobile/.env` are gitignored. Commit only the example files.
- `backend/uploads/` is gitignored. It holds user profile photos on the server.
- Do not commit payment tokens, `.env` values, or user photos.

---

## License

Proprietary / all rights reserved unless a `LICENSE` file is added. Suitable for **portfolio and HR review**; contact the author for reuse.
