const socket = io();

let currentRoom = "";

// JOIN ROOM
function joinRoom() {
    currentRoom = document.getElementById("room").value;

    if (currentRoom === "") {
        alert("Enter room ID");
        return;
    }

    socket.emit("join", { room: currentRoom });
}

// GENERATE ROOM
function generateRoom() {
    let room = Math.random().toString(36).substring(2, 8);
    document.getElementById("room").value = room;
}

// COPY ROOM LINK
function copyRoom() {
    let room = document.getElementById("room").value;

    if (!room) {
        alert("Enter or generate a room first");
        return;
    }

    let url = window.location.origin + "/dashboard?room=" + room;
    navigator.clipboard.writeText(url);

    alert("Room link copied!");
}

// LOAD CODE
socket.on("load_code", (code) => {
    document.getElementById("code").value = code;
});

// SEND CODE
document.getElementById("code").addEventListener("keyup", () => {
    if (currentRoom !== "") {
        socket.emit("code_update", {
            room: currentRoom,
            code: document.getElementById("code").value
        });
    }
});

// RECEIVE CODE
socket.on("code_update", (code) => {
    document.getElementById("code").value = code;
});

// COMMENTS
function sendComment() {
    let comment = document.getElementById("commentInput").value;

    if (currentRoom === "") {
        alert("Join a room first");
        return;
    }

    socket.emit("send_comment", {
        room: currentRoom,
        comment: comment
    });

    document.getElementById("commentInput").value = "";
}

socket.on("receive_comment", (comment) => {
    let div = document.createElement("div");
    div.innerText = comment;
    document.getElementById("comments").appendChild(div);
});

// RUN CODE
function runCode() {
    let code = document.getElementById("code").value;

    fetch("/run", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ code: code })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("output").innerText = data.output;
    });
}

//
// 🔥 NEW: TOGGLE LAYOUT (SAFE ADD)
//
function toggleLayout() {
    const textarea = document.getElementById("code");
    const output = document.getElementById("output");

    let container = document.getElementById("dynamicLayout");

    // FIRST TIME → wrap elements
    if (!container) {
        container = document.createElement("div");
        container.id = "dynamicLayout";

        const parent = textarea.parentNode;

        // textarea ke upar container insert karo
        parent.insertBefore(container, textarea);

        // elements move karo container ke andar
        container.appendChild(textarea);
        container.appendChild(output);
    }

    // FORCE FLEX (important fix)
    container.style.display = "flex";

    // TOGGLE
    if (container.style.flexDirection === "row") {
        container.style.flexDirection = "column";
    } else {
        container.style.flexDirection = "row";
    }
}