
// GET ELEMENTS FROM HTML
const sceneList = document.getElementById("sceneList"); //Find the HTML element whose ID is sceneList and store a reference to it in a variable.
const castList = document.getElementById("castList");

const addSceneBtn = document.getElementById("addSceneBtn"); //for js to listen to the click of these buttons
const addCastBtn = document.getElementById("addCastBtn");
const generateBtn = document.getElementById("generateBtn");

//Output elements
const callSheet = document.getElementById("callSheet");
const callSheetContent = document.getElementById("callSheetContent");
const printBtn = document.getElementById("printBtn");

// ADD A NEW SCENE
function addScene(scene = {}) {
    const sceneDiv = document.createElement("div"); //creates a new HTML element

    sceneDiv.className = "scene-entry"; //giving the new element a class

    sceneDiv.innerHTML = `  //lets js insert html content inside an element
        <label>Scene Number</label>
        <input type="text" class="scene-number"
               placeholder="e.g. 1" required
               value="${scene.number || ""}">

        <label>Scene Description</label>
        <input type="text" class="scene-description"
               placeholder="Brief scene description" required
               value="${scene.description || ""}">

        <label>Scene Time</label>
        <input type="time" class="scene-time" required
               value="${scene.time || ""}">

        <button type="button" class="remove-btn">Remove Scene</button>
    `;

    sceneList.appendChild(sceneDiv);

    sceneDiv.querySelector(".remove-btn").addEventListener("click", () => {
        sceneDiv.remove();
        saveData();
    });
}

// ADD A NEW CAST MEMBER
function addCastMember(cast = {}) {
    const castDiv = document.createElement("div");

    castDiv.className = "cast-entry";

    castDiv.innerHTML = `
        <label>Cast Member Name</label>
        <input type="text" class="cast-name"
               placeholder="Actor's name" required
               value="${cast.name || ""}">

        <label>Character Name</label>
        <input type="text" class="character-name"
               placeholder="Character name" required
               value="${cast.character || ""}">

        <label>Cast Call Time</label>
        <input type="time" class="cast-time" required
               value="${cast.time || ""}">

        <button type="button" class="remove-btn">Remove Cast Member</button>
    `;

    castList.appendChild(castDiv);

    castDiv.querySelector(".remove-btn").addEventListener("click", () => {
        castDiv.remove();
        saveData();
    });
}

// ADD BUTTON EVENTS
addSceneBtn.addEventListener("click", () => addScene());
addCastBtn.addEventListener("click", () => addCastMember());

// SAVE INFORMATION IN THE BROWSER
function saveData() {
    const data = {
        shootDate: document.getElementById("shootDate").value,
        location: document.getElementById("location").value,
        generalCall: document.getElementById("generalCall").value,

        scenes: [...document.querySelectorAll(".scene-entry")].map(item => ({
            number: item.querySelector(".scene-number").value,
            description: item.querySelector(".scene-description").value,
            time: item.querySelector(".scene-time").value
        })),

        cast: [...document.querySelectorAll(".cast-entry")].map(item => ({
            name: item.querySelector(".cast-name").value,
            character: item.querySelector(".character-name").value,
            time: item.querySelector(".cast-time").value
        }))
    };

    localStorage.setItem("setShootData", JSON.stringify(data));
}

// RESTORE PREVIOUSLY SAVED INFORMATION
function loadData() {
    const savedData = localStorage.getItem("setShootData");

    if (!savedData) {
        addScene();
        addCastMember();
        return;
    }

    const data = JSON.parse(savedData);

    document.getElementById("shootDate").value = data.shootDate || "";
    document.getElementById("location").value = data.location || "";
    document.getElementById("generalCall").value = data.generalCall || "";

    if (data.scenes && data.scenes.length) {
        data.scenes.forEach(scene => addScene(scene));
    } else {
        addScene();
    }

    if (data.cast && data.cast.length) {
        data.cast.forEach(member => addCastMember(member));
    } else {
        addCastMember();
    }
}

// AUTOMATICALLY SAVE WHEN INFORMATION CHANGES
document.addEventListener("input", saveData);
document.addEventListener("change", saveData);

// GENERATE THE CALL SHEET
generateBtn.addEventListener("click", () => {
    const shootDate = document.getElementById("shootDate").value;
    const location = document.getElementById("location").value.trim();
    const generalCall = document.getElementById("generalCall").value;

    const scenes = [...document.querySelectorAll(".scene-entry")].map(item => ({
        number: item.querySelector(".scene-number").value.trim(),
        description: item.querySelector(".scene-description").value.trim(),
        time: item.querySelector(".scene-time").value
    }));

    const cast = [...document.querySelectorAll(".cast-entry")].map(item => ({
        name: item.querySelector(".cast-name").value.trim(),
        character: item.querySelector(".character-name").value.trim(),
        time: item.querySelector(".cast-time").value
    }));

    if (!shootDate || !location || !generalCall ||
        scenes.length === 0 || cast.length === 0 ||
        scenes.some(s => !s.number || !s.description || !s.time) ||
        cast.some(c => !c.name || !c.character || !c.time)) {
        alert("Please complete all shoot, scene and cast details.");
        return;
    }

    // SORT SCENES BY TIME
    scenes.sort((a, b) => a.time.localeCompare(b.time));

    // SORT CAST BY CALL TIME
    cast.sort((a, b) => a.time.localeCompare(b.time));

    const formattedDate = new Date(shootDate + "T00:00:00")
        .toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    callSheetContent.innerHTML = `
        <h1>SETSHOOT</h1>
        <h2>FILM CALL SHEET</h2>

        <p><strong>Shoot Date:</strong> ${formattedDate}</p>
        <p><strong>Location:</strong> ${escapeHTML(location)}</p>
        <p><strong>General Call Time:</strong> ${generalCall}</p>

        <hr>

        <h2>SCENE SCHEDULE</h2>
        ${scenes.map(scene => `
            <p>
                <strong>${escapeHTML(scene.time)}</strong> —
                Scene ${escapeHTML(scene.number)}:
                ${escapeHTML(scene.description)}
            </p>
        `).join("")}

        <hr>

        <h2>CAST CALL TIMES</h2>
        ${cast.map(member => `
            <p>
                <strong>${escapeHTML(member.time)}</strong> —
                ${escapeHTML(member.name)}
                as ${escapeHTML(member.character)}
            </p>
        `).join("")}
    `;

    callSheet.classList.remove("hidden");
    saveData();
});

// SAFELY DISPLAY USER-ENTERED TEXT
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// PRINT THE CALL SHEET
printBtn.addEventListener("click", () => {
    window.print();
});

// LOAD DATA WHEN THE PAGE OPENS
loadData();
