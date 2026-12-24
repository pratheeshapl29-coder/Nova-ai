const chatForm = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const sendButton = document.getElementById("send-button");

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

function appendMessage(role, content) {
    const row = document.createElement("div");
    row.className = `message-row ${role}`;

    if (role === "assistant") {
        row.innerHTML = `
            <span class="message-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M12 2l2.15 5.85L20 10l-5.85 2.15L12 18l-2.15-5.85L4 10l5.85-2.15L12 2z"/></svg>
            </span>`;
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.innerHTML = escapeHtml(content);
    row.appendChild(bubble);
    chatBox.appendChild(row);
    chatBox.scrollTop = chatBox.scrollHeight;
    return bubble;
}

async function sendMessage(message) {
    const text = (message || input?.value || "").trim();
    if (!text) return;

    const welcome = document.getElementById("welcome");
    if (welcome) welcome.remove();

    appendMessage("user", text);
    if (input) {
        input.value = "";
        input.style.height = "40px";
    }
    if (sendButton) sendButton.disabled = true;

    const row = document.createElement("div");
    row.className = "message-row assistant";
    row.innerHTML = `
        <span class="message-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 2l2.15 5.85L20 10l-5.85 2.15L12 18l-2.15-5.85L4 10l5.85-2.15L12 2z"/></svg>
        </span>
        <div class="message-bubble typing"><i></i><i></i><i></i></div>`;
    chatBox.appendChild(row);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text })
        });
        const data = await response.json();
        row.remove();
        if (data.reply) {
            appendMessage("assistant", data.reply);
        } else if (response.status === 503) {
            appendMessage("assistant", "Nova demo mode: Gemini API key is not configured yet. Add the key to the server environment to enable live AI replies.");
        } else {
            appendMessage("assistant", data.error || "Gemini did not return a response.");
        }
    } catch (error) {
        row.remove();
        appendMessage("assistant", "Nova demo mode: live server chat is unavailable here. The interface is ready and will connect to Gemini when hosted with the API backend.");
    }
}

if (chatForm) {
    chatForm.addEventListener("submit", event => {
        event.preventDefault();
        sendMessage();
    });
}

if (input) {
    input.addEventListener("input", () => {
        input.style.height = "40px";
        input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
        if (sendButton) sendButton.disabled = input.value.trim().length === 0;
    });
    input.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (input.value.trim()) chatForm.requestSubmit();
        }
    });
}

document.querySelectorAll(".prompt-card").forEach(card => {
    card.addEventListener("click", () => sendMessage(card.dataset.prompt));
});

document.querySelectorAll(".history-item").forEach(item => {
    item.addEventListener("click", () => {
        document.querySelectorAll(".history-item").forEach(history => history.classList.remove("active"));
        item.classList.add("active");
        const welcome = document.getElementById("welcome");
        if (welcome) welcome.remove();
        appendMessage("assistant", `You opened “${item.dataset.title}”. What would you like to continue?`);
        document.getElementById("sidebar")?.classList.remove("open");
    });
});

document.getElementById("new-chat")?.addEventListener("click", () => {
    document.querySelectorAll(".history-item").forEach(item => item.classList.remove("active"));
    document.querySelector(".history-item")?.classList.add("active");
    chatBox.innerHTML = `
        <div class="welcome" id="welcome">
            <div class="nova-orb"><svg viewBox="0 0 48 48"><path d="M24 6l4.2 11.8L40 22l-11.8 4.2L24 38l-4.2-11.8L8 22l11.8-4.2L24 6z"/></svg></div>
            <h1>How can I help you today?</h1>
            <p>Ask me anything, create content, or solve a problem.</p>
        </div>`;
    input?.focus();
});

const savedTheme = localStorage.getItem("nova-theme");
if (savedTheme === "light") document.body.classList.add("light");

document.getElementById("theme-button")?.addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("nova-theme", document.body.classList.contains("light") ? "light" : "dark");
});

document.getElementById("menu-button")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.toggle("open");
});

document.getElementById("attach-button")?.addEventListener("click", () => {
    document.getElementById("file-input")?.click();
});

document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("new-chat")?.click();
    }
});

function toggleTheme() {
    document.body.classList.toggle("light");
    localStorage.setItem("nova-theme", document.body.classList.contains("light") ? "light" : "dark");
}

function signup() {
    alert("Account created successfully!");
    window.location.href = "index.html";
}

function login() {
    alert("Login successful!");
    window.location.href = "index.html";
}

function loginUser() {
    login();
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
}
