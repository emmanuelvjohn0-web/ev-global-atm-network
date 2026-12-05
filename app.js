
/* ================================================================
   EV GLOBAL ATM NETWORK
   PREMIUM DIGITAL ATM APPLICATION ENGINE
   ----------------------------------------------------------------
   Application: EV Global ATM Network
   Version:     2.0.0
   Headquarters: Wau Town, South Sudan

   CORE FEATURES
   01. Application configuration
   02. Navigation management
   03. Mobile menu
   04. Dashboard interactions
   05. Currency selection
   06. ATM network search interface
   07. Demo deposits and withdrawals
   08. Transaction history
   09. Notification system
   10. Contact form
   11. Online/offline monitoring
   12. Service worker registration
   13. Accessibility improvements
   14. Application initialization

   SECURITY:
   This is a front-end demonstration.
   No real banking transactions are processed.
   ================================================================ */


/* ================================================================
   01. APPLICATION CONFIGURATION
   ================================================================ */

"use strict";

const EV_APP = {

    name: "EV Global ATM Network",

    shortName: "EV Global",

    version: "2.0.0",

    headquarters: "Wau Town, South Sudan",

    mode: "DEMO",

    defaultCurrency: "USD",

    supportedCurrencies: {

        USD: {
            name: "US Dollar",
            symbol: "$",
            locale: "en-US"
        },

        SSP: {
            name: "South Sudanese Pound",
            symbol: "SSP",
            locale: "en"
        },

        EUR: {
            name: "Euro",
            symbol: "€",
            locale: "de-DE"
        },

        GBP: {
            name: "British Pound",
            symbol: "£",
            locale: "en-GB"
        },

        KES: {
            name: "Kenyan Shilling",
            symbol: "KSh",
            locale: "en-KE"
        },

        UGX: {
            name: "Ugandan Shilling",
            symbol: "USh",
            locale: "en-UG"
        },

        ETB: {
            name: "Ethiopian Birr",
            symbol: "Br",
            locale: "en-ET"
        },

        NGN: {
            name: "Nigerian Naira",
            symbol: "₦",
            locale: "en-NG"
        },

        ZAR: {
            name: "South African Rand",
            symbol: "R",
            locale: "en-ZA"
        },

        AED: {
            name: "UAE Dirham",
            symbol: "AED",
            locale: "en-AE"
        },

        INR: {
            name: "Indian Rupee",
            symbol: "₹",
            locale: "en-IN"
        },

        CAD: {
            name: "Canadian Dollar",
            symbol: "CA$",
            locale: "en-CA"
        },

        AUD: {
            name: "Australian Dollar",
            symbol: "A$",
            locale: "en-AU"
        }

    }

};


/* ================================================================
   02. APPLICATION STATE
   ================================================================ */

const EV_STATE = {

    selectedCurrency: EV_APP.defaultCurrency,

    menuOpen: false,

    balanceVisible: true,

    notifications: [],

    transactions: [],

    transactionCounter: 0,

    isOnline: navigator.onLine,

    modalOpen: false,

    searchResults: []

};


/* ================================================================
   03. GENERAL HELPER FUNCTIONS
   ================================================================ */

const EV_UTILS = {

    select(selector, parent = document) {

        return parent.querySelector(selector);

    },

    selectAll(selector, parent = document) {

        return Array.from(
            parent.querySelectorAll(selector)
        );

    },

    createElement(tag, className = "") {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        return element;

    },

    formatDate(date = new Date()) {

        return new Intl.DateTimeFormat("en", {

            day: "numeric",
            month: "short",
            year: "numeric"

        }).format(date);

    },

    formatTime(date = new Date()) {

        return new Intl.DateTimeFormat("en", {

            hour: "2-digit",
            minute: "2-digit"

        }).format(date);

    },

    formatMoney(amount, currency = EV_STATE.selectedCurrency) {

        const currencyData =
            EV_APP.supportedCurrencies[currency];

        if (!currencyData) {
            return `${amount} ${currency}`;
        }

        try {

            return new Intl.NumberFormat(
                currencyData.locale,
                {
                    style: "currency",
                    currency: currency,
                    maximumFractionDigits: 2
                }
            ).format(amount);

        } catch (error) {

            return `${currencyData.symbol}${Number(amount).toFixed(2)}`;

        }

    },

    escapeHTML(value) {

        return String(value).replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );

    },

    announce(message) {

        const region = EV_UTILS.select("#ev-live-region");

        if (region) {
            region.textContent = message;
        }

    }

};


/* ================================================================
   04. APPLICATION NOTIFICATION SYSTEM
   ================================================================ */

const EV_NOTIFICATIONS = {

    container: null,

    initialize() {

        this.container = EV_UTILS.select(
            ".notification-container"
        );

        if (!this.container) {

            this.container = EV_UTILS.createElement(
                "div",
                "notification-container"
            );

            this.container.setAttribute(
                "aria-live",
                "polite"
            );

            this.container.setAttribute(
                "aria-atomic",
                "false"
            );

            document.body.appendChild(this.container);

        }

    },

    show(message, type = "info", duration = 4000) {

        if (!this.container) {
            this.initialize();
        }

        const notification =
            EV_UTILS.createElement(
                "div",
                `ev-notification ev-notification-${type}`
            );

        const icons = {

            success: "✓",
            error: "!",
            warning: "⚠",
            info: "i"

        };

        const icon = EV_UTILS.createElement(
            "span",
            "ev-notification-icon"
        );

        icon.textContent = icons[type] || "i";

        const text = EV_UTILS.createElement(
            "span",
            "ev-notification-message"
        );

        text.textContent = message;

        const close = EV_UTILS.createElement(
            "button",
            "ev-notification-close"
        );

        close.type = "button";
        close.textContent = "×";
        close.setAttribute("aria-label", "Close notification");

        close.addEventListener("click", () => {
            notification.remove();
        });

        notification.append(icon, text, close);

        this.container.appendChild(notification);

        EV_STATE.notifications.push(notification);

        EV_UTILS.announce(message);

        if (duration > 0) {

            window.setTimeout(() => {

                notification.remove();

            }, duration);

        }

    }

};


/* ================================================================
   05. APPLICATION LOADING SCREEN
   ================================================================ */

const EV_LOADING = {

    hide() {

        const screen = EV_UTILS.select(".loading-screen");

        if (!screen) {
            return;
        }

        screen.classList.add("loading-hidden");

        window.setTimeout(() => {

            screen.style.display = "none";

        }, 500);

    }

};


/* ================================================================
   06. MOBILE NAVIGATION
   ================================================================ */

const EV_NAVIGATION = {

    initialize() {

        const menuButton = EV_UTILS.select(
            ".mobile-menu-button"
        );

        const navigation = EV_UTILS.select(
            ".main-navigation"
        );

        if (!menuButton || !navigation) {
            return;
        }

        menuButton.addEventListener("click", () => {

            this.toggle();

        });

        EV_UTILS.selectAll(
            ".main-navigation a"
        ).forEach(link => {

            link.addEventListener("click", () => {

                this.close();

            });

        });

        document.addEventListener("click", event => {

            if (
                EV_STATE.menuOpen &&
                !navigation.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {

                this.close();

            }

        });

    },

    toggle() {

        const navigation = EV_UTILS.select(
            ".main-navigation"
        );

        const button = EV_UTILS.select(
            ".mobile-menu-button"
        );

        if (!navigation || !button) {
            return;
        }

        EV_STATE.menuOpen = !EV_STATE.menuOpen;

        navigation.classList.toggle(
            "open",
            EV_STATE.menuOpen
        );

        button.setAttribute(
            "aria-expanded",
            String(EV_STATE.menuOpen)
        );

    },

    close() {

        const navigation = EV_UTILS.select(
            ".main-navigation"
        );

        const button = EV_UTILS.select(
            ".mobile-menu-button"
        );

        EV_STATE.menuOpen = false;

        if (navigation) {
            navigation.classList.remove("open");
        }

        if (button) {
            button.setAttribute("aria-expanded", "false");
        }

    }

};


/* ================================================================
   07. NAVIGATION SCROLL EFFECTS
   ================================================================ */

const EV_SCROLL = {

    initialize() {

        const header = EV_UTILS.select(".main-header");

        const backToTop = EV_UTILS.select(".back-to-top");

        window.addEventListener("scroll", () => {

            const position = window.scrollY;

            if (header) {

                header.classList.toggle(
                    "header-scrolled",
                    position > 50
                );

            }

            if (backToTop) {

                backToTop.classList.toggle(
                    "visible",
                    position > 400
                );

            }

            this.updateActiveNavigation();

        }, { passive: true });

        if (backToTop) {

            backToTop.addEventListener("click", () => {

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            });

        }

    },

    updateActiveNavigation() {

        const sections = EV_UTILS.selectAll(
            "main section[id], section[id]"
        );

        let currentSection = "";

        sections.forEach(section => {

            const top = section.offsetTop - 150;

            if (window.scrollY >= top) {

                currentSection = section.id;

            }

        });

        EV_UTILS.selectAll(
            ".main-navigation a[href^='#']"
        ).forEach(link => {

            link.classList.remove("active");

            const target = link.getAttribute("href");

            if (target === `#${currentSection}`) {

                link.classList.add("active");

            }

        });

    }

};


/* ================================================================
   08. CURRENCY MANAGEMENT
   ================================================================ */

const EV_CURRENCY = {

    initialize() {

        const selectors = EV_UTILS.selectAll(
            "[data-currency-select]"
        );

        selectors.forEach(selector => {

            selector.value = EV_STATE.selectedCurrency;

            selector.addEventListener("change", event => {

                this.change(event.target.value);

            });

        });

        this.updateCurrencyDisplays();

    },

    change(currency) {

        if (!EV_APP.supportedCurrencies[currency]) {

            EV_NOTIFICATIONS.show(
                "This currency is not supported by the demo.",
                "warning"
            );

            return;

        }

        EV_STATE.selectedCurrency = currency;

        this.updateCurrencyDisplays();

        EV_NOTIFICATIONS.show(
            `Display currency changed to ${currency}. This is not a live exchange-rate conversion.`,
            "success"
        );

    },

    updateCurrencyDisplays() {

        EV_UTILS.selectAll(
            "[data-currency-select]"
        ).forEach(selector => {

            selector.value = EV_STATE.selectedCurrency;

        });

        EV_UTILS.selectAll(
            "[data-currency-code]"
        ).forEach(element => {

            element.textContent = EV_STATE.selectedCurrency;

        });

    }

};


/* ================================================================
   09. DASHBOARD BALANCE VISIBILITY
   ================================================================ */

const EV_DASHBOARD = {

    initialize() {

        const toggleButton = EV_UTILS.select(
            "[data-action='toggle-balance']"
        );

        if (toggleButton) {

            toggleButton.addEventListener("click", () => {

                this.toggleBalance(toggleButton);

            });

        }

        this.updateDashboard();

    },

    toggleBalance(button) {

        EV_STATE.balanceVisible =
            !EV_STATE.balanceVisible;

        const balanceElements = EV_UTILS.selectAll(
            "[data-account-balance]"
        );

        balanceElements.forEach(element => {

            if (EV_STATE.balanceVisible) {

                element.textContent =
                    element.dataset.originalBalance ||
                    "Demo balance unavailable";

            } else {

                if (!element.dataset.originalBalance) {

                    element.dataset.originalBalance =
                        element.textContent;

                }

                element.textContent = "••••••••";

            }

        });

        button.setAttribute(
            "aria-label",
            EV_STATE.balanceVisible
                ? "Hide balance"
                : "Show balance"
        );

    },

    updateDashboard() {

        const dateElement = EV_UTILS.select(
            "[data-dashboard-date]"
        );

        if (dateElement) {

            dateElement.textContent =
                EV_UTILS.formatDate();

        }

    }

};


/* ================================================================
   10. DEMO TRANSACTION SYSTEM
   ---------------------------------------------------------------
   Simulates interface interactions only.
   No money is deposited or withdrawn.
   ================================================================ */

const EV_TRANSACTIONS = {

    initialize() {

        EV_UTILS.selectAll(
            "[data-action='withdraw'], .withdraw-button"
        ).forEach(button => {

            button.addEventListener("click", () => {

                this.open("withdraw");

            });

        });

        EV_UTILS.selectAll(
            "[data-action='deposit'], .deposit-button"
        ).forEach(button => {

            button.addEventListener("click", () => {

                this.open("deposit");

            });

        });

        EV_UTILS.selectAll(
            "[data-action='history']"
        ).forEach(button => {

            button.addEventListener("click", () => {

                const history = EV_UTILS.select(
                    "[data-transaction-history]"
                );

                if (history) {

                    history.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                }

            });

        });

        this.createModal();

        this.renderHistory();

    },

    createModal() {

        if (EV_UTILS.select("#ev-transaction-modal")) {
            return;
        }

        const modal = EV_UTILS.createElement(
            "div",
            "ev-transaction-modal"
        );

        modal.id = "ev-transaction-modal";

        modal.setAttribute("aria-hidden", "true");

        modal.innerHTML = `

            <div class="ev-modal-backdrop"></div>

            <div
                class="ev-modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="ev-modal-title"
            >

                <button
                    class="ev-modal-close"
                    type="button"
                    aria-label="Close transaction window"
                >×</button>

                <div class="ev-modal-brand">EV GLOBAL</div>

                <h2 id="ev-modal-title">
                    Demo Transaction
                </h2>

                <p class="ev-modal-description">
                    Try the demonstration interface.
                    No real money will move.
                </p>

                <form id="ev-transaction-form">

                    <label for="ev-transaction-type">
                        Transaction type
                    </label>

                    <select id="ev-transaction-type" required>
                        <option value="deposit">Demo Deposit</option>
                        <option value="withdraw">Demo Withdrawal</option>
                    </select>

                    <label for="ev-transaction-currency">
                        Currency
                    </label>

                    <select id="ev-transaction-currency" required>
                        ${Object.keys(EV_APP.supportedCurrencies)
                            .map(currency =>
                                `<option value="${currency}">
                                    ${currency} — ${EV_APP.supportedCurrencies[currency].name}
                                </option>`
                            ).join("")}
                    </select>

                    <label for="ev-transaction-amount">
                        Amount
                    </label>

                    <input
                        id="ev-transaction-amount"
                        type="number"
                        min="0.01"
                        max="1000000"
                        step="0.01"
                        placeholder="Enter demo amount"
                        required
                    >

                    <div class="ev-demo-warning">
                        DEMO MODE: This is not a real banking
                        transaction. Never enter your bank PIN
                        or card details here.
                    </div>

                    <button
                        class="ev-transaction-submit"
                        type="submit"
                    >
                        Confirm Demo Transaction
                    </button>

                </form>

            </div>

        `;

        document.body.appendChild(modal);

        this.addModalStyles();

        EV_UTILS.select(
            ".ev-modal-close",
            modal
        ).addEventListener("click", () => {

            this.close();

        });

        EV_UTILS.select(
            ".ev-modal-backdrop",
            modal
        ).addEventListener("click", () => {

            this.close();

        });

        EV_UTILS.select(
         
