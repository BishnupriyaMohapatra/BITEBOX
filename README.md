# BiteBox

BiteBox is a responsive food-ordering front end built with HTML, CSS, and vanilla JavaScript. Open `index.html` in a browser to get started.

## Features

- Browse, search, and filter food by category.
- Add, edit, and remove menu items.
- Add dishes or combo offers to a persistent shopping cart; change quantities and review the order summary.
- Switch between light and dark themes.
- Create and use a local demo account.
- Responsive layouts for mobile, tablet, and desktop.

## Project structure

- `index.html` and `Home.html` — home page
- `menu.html` — food menu and menu-item editor
- `bitedeals.html` — combo offers
- `Cart.html` — shopping cart and order summary
- `login.html` and `signup.html` — demo account screens
- `css/style.css` — shared styling and responsive layouts
- `js/script.js` — browser-side interactions and local storage
- `images/` and `media/` — project image and video assets

## Run locally

No build step or package installation is required. Open `index.html` in a modern browser, or serve the project folder with any static web server.

## Demo limitations

Menu changes, cart contents, theme preference, and demo account data are stored in the current browser using `localStorage`. This is a front-end demonstration, not production authentication or a payment flow; online checkout and server-side persistence are not connected.
