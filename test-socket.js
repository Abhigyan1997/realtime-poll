// test-socket.js

const { io } = require("socket.io-client");

const API_BASE = "http://localhost:4000/api";

async function main() {
    // --- STEP 1: Create a dummy user ---
    const userRes = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Test User",
            email: `test${Date.now()}@example.com`,
            password: "password123"
        })
    });
    const user = await userRes.json();
    console.log("👤 Created User:", user);

    // --- STEP 2: Create a poll with options ---
    const pollRes = await fetch(`${API_BASE}/polls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            question: "Who is the best superhero?",
            options: ["Batman", "Superman", "Spiderman"],
            creatorId: user.id
        })
    });
    const poll = await pollRes.json();
    console.log("📊 Created Poll:", poll);

    // --- STEP 3: Connect via Socket.io and join poll room ---
    const socket = io("http://localhost:4000");
    socket.emit("joinPoll", poll.id);

    socket.on("connect", () => {
        console.log("✅ Socket connected:", socket.id);
    });

    socket.on("vote:update", (data) => {
        console.log("🔔 Live Update:", JSON.stringify(data, null, 2));
    });

    // --- STEP 4: Simulate voting after a delay ---
    setTimeout(async () => {
        console.log("🗳 Casting vote for first option...");
        const voteRes = await fetch(`${API_BASE}/polls/${poll.id}/vote`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: user.id,
                optionId: poll.options[0].id
            })
        });
        const voteResult = await voteRes.json();
        console.log("✅ Vote Response:", voteResult);
    }, 2000);
}

main().catch((err) => console.error("❌ Error:", err));
