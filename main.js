let mainNode = document.getElementById("main");
let truthOrDareNode = document.getElementById("truth-or-dare-choice");

let genderButton = document.getElementById("gender-button");

let playerNameForm = document.getElementById("player-name");
let addButton = document.getElementById("add-button");

let modeButton = document.getElementById("mode-button");
let isRandomMode = true;

let playerList = document.getElementById("player-list");

let startButton = document.getElementById("start-button");

let truthButton = document.getElementById("question");
let dareButton = document.getElementById("dare");
let truthOfDareLabel = document.getElementById("dares-table-label");

let taskTable = document.getElementById("task-dialog");
let nextTaskButton = document.getElementById("next");
let taskLabel = document.getElementById("task-label");

let stopGameButton = document.getElementById("stop");

class player {
    constructor(name, gender) {
        this.name = name;
        this.gender = gender;
    }
}

let players = [];
let currentSelectedGender = 'M';
let currentPlayer;
let currentPLayerIndex = 0;
let playerCounter = 0;

genderButton.addEventListener("click", function() {
    if (currentSelectedGender === 'M') {
        currentSelectedGender = 'F';
    } else {
        currentSelectedGender = 'M';
    }

    genderButton.value = currentSelectedGender;
});

addButton.addEventListener("click", function() {
    let playerName = playerNameForm.value.trim();
    if (playerName !== "") {
        const row = document.createElement("div");

        row.id = playerName;
        row.className = "player-row";
        const nameCell = document.createElement("div");
        nameCell.className = "playerListNameCell  iosevka-charon-regular";
        nameCell.textContent = playerName;
        const genderCell = document.createElement("div");
        genderCell.className = "playerListGenderCell iosevka-charon-regular";
        genderCell.textContent = currentSelectedGender;

        const removeButtonCell = document.createElement("div");
        removeButtonCell.className = "playerListremoveButtonCell iosevka-charon-regular";
        const removeButton = document.createElement("input");
        removeButton.type = "button";
        removeButton.value = 'X';
        removeButton.className = "button-style iosevka-charon-regular";

        removeButton.addEventListener("click", function() {
            let el = document.getElementById(playerName);
            el.parentNode.removeChild(el);
        });

        removeButtonCell.appendChild(removeButton);

        row.append(nameCell, genderCell, removeButtonCell);
        playerList.appendChild(row);
    }
});

modeButton.addEventListener("click", function() {
    isRandomMode = !isRandomMode;
    modeButton.value = isRandomMode ? "Случайный игрок" : "По списку";
});

startButton.addEventListener("click", function() {
    if (playerList.children.length < 2) {
        alert("Нужно как минимум 2 игрока!");
        return;
    }
    for (const child of playerList.children) {
        let name = child.children[0].textContent;
        let gender = child.children[1].textContent;
        let newPlayer = new player(name, gender);
        players.push(newPlayer);
    }
    hideMainMenu();
    showTruthOrDare();

    loadQuestions();
    selectPlayer();
});

async function loadQuestions() {
    try {
        const resp = await fetch("questions.json");
        if (!resp.ok) {
            throw new Error(`Не удалось загрузить вопросы: ${resp.status}`);
        }

        const data = await resp.json();
        parseQuestions(data);
    } catch(error) {
        alert("Ошибка с файлом: ", error);
    }
}

class question {
    constructor(gender, text) {
        this.gender = gender;
        this.text = text;
    }
}

let questions = []
let dares = []

function countSubstrings(str, sub, allowOverlap = false) {
    if (!sub) return 0;

    let count = 0;
    let pos = 0;
    const step = allowOverlap ? 1 : sub.length;

    while ((pos = str.indexOf(sub, pos)) !== -1) {
        count++;
        pos += step;
    }

    return count;
}

let keyWords = [
    "{player}"
]

function checkText(text) {
    for (const word of keyWords) {
        if (countSubstrings(text, word) > 1) {
            return false;
        }
    }
    return true;
}

function parseQuestions(data) {
    data.truths.forEach((item) => {
        for (const [gender, text] of Object.entries(item)) {
            if (checkText(text)) {
                questions.push(new question(gender, text));
            }
        }
    });

    data.dares.forEach((item) => {
        for (const [gender, text] of Object.entries(item)) {
            if (checkText(text)) {
                dares.push(new question(gender, text));
            }
        }
    });
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function selectPlayer() {
    if (isRandomMode) {
        currentPLayerIndex = getRandomInt(0, players.length-1);
        currentPlayer = players[currentPLayerIndex];
    }
    else {
        currentPlayer = players[playerCounter];
        currentPLayerIndex = playerCounter;
        playerCounter++;
        if (playerCounter > players.length-1) {
            playerCounter = 0;
        }
    }

    truthOfDareLabel.textContent = currentPlayer.name;
}

function selectTask(isDare) {
    let currentTask;
    if (isDare) {
        let selected = false;
        let iter=0;
        while (!selected) {
            let i = getRandomInt(0, dares.length-1);
            currentTask = dares[i]

            if (currentPlayer.gender === currentTask.gender) {
                selected = true;
            }
            iter++;
            if (iter > 5) {
                selected = true;
            }
        }
    } else {
        let selected = false;
        let iter=0;
        while (!selected) {
            let i = getRandomInt(0, questions.length-1);
            currentTask = questions[i]

            if (currentPlayer.gender === currentTask.gender) {
                selected = true;
            }
            iter++;
            if (iter > 5) {
                selected = true;
            }
        }
    }
    return currentTask;   
}

function updateTask(currentTask) {
    let text = currentTask.text;

    if (text.includes(keyWords[0])) {
        let i = getRandomInt(0, players.length-1);
        for (;  
        i === currentPLayerIndex; i = getRandomInt(0, players.length-1)) {}

        let randomPlayer = players[i];

        text = text.replace(keyWords[0], randomPlayer.name);
    }

    taskLabel.textContent = text;
}

truthButton.addEventListener("click", function() {
    updateTask(selectTask(false));
    hideTruthOrDare();
    showTask();
});


dareButton.addEventListener("click", function() {
    updateTask(selectTask(true));
    hideTruthOrDare();
    showTask();
});

nextTaskButton.addEventListener("click", function() {
    hideTask();
    selectPlayer();
    showTruthOrDare();
});

stopGameButton.addEventListener("click", function(){
    hideTask();
    showMainMenu();

    questions=[];
    dares=[];
    players=[];
});

function hideMainMenu() {
    mainNode.style.display = "none";
}
function showMainMenu() {
    mainNode.style.display = "inherit";
}

function hideTruthOrDare() {
    truthOrDareNode.style.display = "none";
}

function showTruthOrDare() {
    truthOrDareNode.style.display = "inherit";
}

function hideTask() {
    taskTable.style.display = "none";
}

function showTask() {
    taskTable.style.display = "inherit";
}