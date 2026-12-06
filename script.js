const flags = {
    netherlands: {
        name: "Netherlands",
        colors: ["#AE1C28", "#FFFFFF", "#21468B"],
        labels: ["Red", "White", "Blue"],
        orientation: "horizontal"
    },

    germany: {
        name: "Germany",
        colors: ["#000000", "#DD0000", "#FFCE00"],
        labels: ["Black", "Red", "Gold"],
        orientation: "horizontal"
    },

    france: {
        name: "France",
        colors: ["#002395", "#FFFFFF", "#ED2939"],
        labels: ["Blue", "White", "Red"],
        orientation: "vertical"
    },

    italy: {
        name: "Italy",
        colors: ["#009246", "#FFFFFF", "#CE2B37"],
        labels: ["Green", "White", "Red"],
        orientation: "vertical"
    },

    austria: {
        name: "Austria",
        colors: ["#ED2939", "#FFFFFF", "#ED2939"],
        labels: ["Red (top)", "White", "Red (bottom)"],
        orientation: "horizontal"
    },

    ireland: {
        name: "Ireland",
        colors: ["#169B62", "#FFFFFF", "#FF883E"],
        labels: ["Green", "White", "Orange"],
        orientation: "vertical"
    },

    belgium: {
        name: "Belgium",
        colors: ["#000000", "#FAE042", "#ED2939"],
        labels: ["Black", "Yellow", "Red"],
        orientation: "vertical"
    },

    romania: {
        name: "Romania",
        colors: ["#002B7F", "#FCD116", "#CE1126"],
        labels: ["Blue", "Yellow", "Red"],
        orientation: "vertical"
    },

    russia: {
        name: "Russia",
        colors: ["#FFFFFF", "#0039A6", "#D52B1E"],
        labels: ["White", "Blue", "Red"],
        orientation: "horizontal"
    },

    hungary: {
        name: "Hungary",
        colors: ["#CD2A3E", "#FFFFFF", "#436F4D"],
        labels: ["Red", "White", "Green"],
        orientation: "horizontal"
    },

    bulgaria: {
        name: "Bulgaria",
        colors: ["#FFFFFF", "#00966E", "#D62612"],
        labels: ["White", "Green", "Red"],
        orientation: "horizontal"
    },

    luxembourg: {
        name: "Luxembourg",
        colors: ["#ED2939", "#FFFFFF", "#00A1DE"],
        labels: ["Red", "White", "Light Blue"],
        orientation: "horizontal"
    },

    lithuania: {
        name: "Lithuania",
        colors: ["#FDB913", "#006A44", "#C1272D"],
        labels: ["Yellow", "Green", "Red"],
        orientation: "horizontal"
    },

    estonia: {
        name: "Estonia",
        colors: ["#4891D9", "#000000", "#FFFFFF"],
        labels: ["Blue", "Black", "White"],
        orientation: "horizontal"
    }
};

const flagGrid = document.getElementById("flagGrid");
const flagSelect = document.getElementById("flagSelect");
const languageSelect = document.getElementById("languageSelect");

let pythonWorker = null;
let pythonReadyPromise = null;
let pythonReadyResolve = null;
let pythonReadyReject = null;
let pendingPythonRun = null;
let pythonRunId = 0;

let currentFlag = "netherlands";
let tiles = [];
let isRunning = false;

const TILE_COUNT = 27;

// Contextual hint elements
const hintPanel = document.getElementById("hintPanel");
const hintTitle = document.getElementById("hintTitle");
const hintDescription = document.getElementById("hintDescription");
const hintText = document.getElementById("hintText");
const hintProgress = document.getElementById("hintProgress");
const hintButton = document.getElementById("hintButton");

let activeHintType = null;
let currentHintIndex = 0;

// Contextual hint definitions
const contextualHints = {

    empty: {
        title: "Start with the array",
        description: "There is no executable code in the editor yet.",
        hints: [
            "The array is already provided to your function as `arr`.",
            "Your task is to rearrange the existing values rather than create a new array.",
            "Use the provided `swap(arr, i, j)` function whenever two positions need to exchange elements."
        ]
    },

    noSwaps: {
        title: "No swaps were recorded",
        description: "Your code ran, but it did not use the animation-aware swap function.",
        hints: [
            "Changing values directly in the array will not animate on the flag.",
            "The playground records each exchange through the `swap` function.",
            "Whenever you need to exchange two positions, call `swap(arr, i, j)`."
        ]
    },

    invalid: {
        title: "The array contents changed",
        description: "The result did not preserve the original set of elements.",
        hints: [
            "The array should contain the same 27 elements after your algorithm finishes.",
            "Check whether any values are being overwritten, removed, or added.",
            "Only rearrange the existing elements. The three category values are 0, 1, and 2."
        ]
    },

    unsorted: {
        title: "The flag is not fully sorted yet",
        description: "Your algorithm made exchanges, but some categories are still out of order.",
        hints: [
            "Look at the first position where the order stops being nondecreasing.",
            "Remember that every 0 must appear before every 1, and every 1 before every 2.",
            "After an exchange, consider whether the element moved into the current position still needs to be examined."
        ]
    },

    trace: {
        title: "The animation and result do not match",
        description: "The final array from your code differs from the swaps replayed on the flag.",
        hints: [
            "The playground animates only exchanges made through the supplied `swap` function.",
            "Avoid modifying array positions directly with assignments.",
            "Make sure every exchange in your algorithm uses `swap(arr, i, j)`."
        ]
    },

    syntax: {
        title: "There is a syntax issue",
        description: "The code could not be parsed by the selected language.",
        hints: [
            "Check brackets, parentheses, colons, and quotation marks around the line reported by the error.",
            "If you are using Python, make sure statements inside loops and conditionals are indented consistently.",
            "Try commenting out the most recent line you added, then reintroduce it after fixing the syntax."
        ]
    },

    index: {
        title: "A swap used an invalid index",
        description: "At least one swap attempted to access a position outside the array.",
        hints: [
            "Array positions start at 0, not 1.",
            "The last valid index is `arr.length - 1` in JavaScript or `len(arr) - 1` in Python.",
            "Check the values of both indices before calling `swap(arr, i, j)`."
        ]
    },

    timeout: {
        title: "The algorithm took too long",
        description: "Execution exceeded the playground's time limit.",
        hints: [
            "Check whether a loop's condition can remain true forever.",
            "Make sure the variables controlling your loops move toward termination.",
            "Look for repeated work that could be avoided by processing the array in a single traversal."
        ]
    },

    runtime: {
        title: "The algorithm encountered an error",
        description: "Execution stopped before the algorithm could finish.",
        hints: [
            "Read the error message in the feedback panel and identify the line or operation involved.",
            "Check variable names and make sure every index is within the array bounds.",
            "Test the logic around the operation that failed, one step at a time."
        ]
    }
};


// Display the appropriate hint category.
function showHintContext(type) {
    const context = contextualHints[type] || contextualHints.runtime;

    activeHintType = type;
    currentHintIndex = 0;

    hintTitle.textContent = context.title;
    hintDescription.textContent = context.description;
    hintText.textContent = "Choose ‘Show me a hint’ when you want a nudge.";

    hintProgress.textContent =
        `0 of ${context.hints.length} hints revealed`;

    hintButton.textContent = "Show me a hint";
    hintButton.disabled = false;

    hintPanel.hidden = false;
}


// Reveal the next hint.
function revealNextHint() {
    if (!activeHintType) return;

    const hints = contextualHints[activeHintType].hints;

    if (currentHintIndex >= hints.length) return;

    hintText.textContent = hints[currentHintIndex];

    currentHintIndex++;

    hintProgress.textContent =
        `${currentHintIndex} of ${hints.length} hints revealed`;

    if (currentHintIndex === hints.length) {
        hintButton.textContent = "All hints revealed";
        hintButton.disabled = true;
    } else {
        hintButton.textContent = "Next hint";
    }
}


// Hide and reset the hint panel.
function resetHints() {
    activeHintType = null;
    currentHintIndex = 0;

    hintPanel.hidden = true;
    hintText.textContent = "";

    hintButton.disabled = false;
    hintButton.textContent = "Show me a hint";
}


// Determine which hint category is appropriate for an error.
function getErrorHintType(error) {
    const message = String(error.message || error).toLowerCase();

    if (
        message.includes("timed out") ||
        message.includes("timeout")
    ) {
        return "timeout";
    }

    if (message.includes("invalid swap index")) {
        return "index";
    }

    if (
        message.includes("syntaxerror") ||
        message.includes("syntax error") ||
        message.includes("unexpected token")
    ) {
        return "syntax";
    }

    if (message.includes("changed or lost array elements")) {
        return "invalid";
    }

    return "runtime";
}


function getFlag() {
    return flags[currentFlag];
}


function sortFlag(arr) {
    // User's algorithm goes here
}


// Create a randomly shuffled flag.
function shuffleFlag() {
    resetHints();

    const flag = getFlag();

    tiles = Array.from(
        { length: TILE_COUNT },
        (_, i) => i % flag.colors.length
    );

    for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }

    renderFlag();
    updateStatus(false);

    updateFeedback(
        "Ready when you are.",
        "Write your algorithm and hit Apply to begin.",
        "⌘"
    );
}


// Render the flag.
function renderFlag() {
    const flag = getFlag();

    flagGrid.innerHTML = "";

    // Set the correct orientation.
    flagGrid.className =
        flag.orientation === "vertical" ? "vertical" : "";

    tiles.forEach((colorIndex) => {
        const tile = document.createElement("div");

        tile.className = "tile";
        tile.style.backgroundColor = flag.colors[colorIndex];

        flagGrid.appendChild(tile);
    });

    renderLegend();
}


// Render the colour legend.
function renderLegend() {
    const flag = getFlag();

    document.getElementById("legend").innerHTML =
        flag.colors.map((color, i) => `
            <div class="legend-item">
                <span
                    class="legend-color"
                    style="background:${color}"
                ></span>
                ${i} - ${flag.labels[i]}
            </div>
        `).join("");
}


// Update the sorted/unsorted status.
function updateStatus(sorted) {
    const status = document.getElementById("flagStatus");

    status.textContent = sorted ? "✓ SORTED" : "UNSORTED";
    status.classList.toggle("sorted", sorted);
}


// Update the feedback panel.
function updateFeedback(title, message, icon) {
    document.getElementById("feedbackTitle").textContent = title;
    document.getElementById("feedbackText").textContent = message;
    document.getElementById("feedbackIcon").textContent = icon;
}


// Animate a single swap.
function animateSwap(i, j) {
    return new Promise(resolve => {

        [tiles[i], tiles[j]] = [tiles[j], tiles[i]];

        const children = flagGrid.children;

        children[i].style.backgroundColor =
            getFlag().colors[tiles[i]];

        children[j].style.backgroundColor =
            getFlag().colors[tiles[j]];

        // Brief highlight to make the swap visible.
        children[i].style.transform = "scale(0.88)";
        children[j].style.transform = "scale(0.88)";

        setTimeout(() => {
            children[i].style.transform = "scale(1)";
            children[j].style.transform = "scale(1)";

            resolve();
        }, 180);
    });
}


// Check if the array is correctly sorted.
function isSorted() {
    return tiles.every((value, i) =>
        i === 0 || tiles[i - 1] <= value
    );
}


// Reset the Python worker.
function resetPythonWorker() {
    if (pythonWorker) {
        pythonWorker.terminate();
    }

    pythonWorker = null;
    pythonReadyPromise = null;
    pythonReadyResolve = null;
    pythonReadyReject = null;

    if (pendingPythonRun) {
        pendingPythonRun.reject(
            new Error("Python execution was interrupted.")
        );

        pendingPythonRun = null;
    }
}


// Initialize the Python environment.
function ensurePythonReady() {
    if (pythonReadyPromise) {
        return pythonReadyPromise;
    }

    const workerCode = `
        let pyodide = null;
        let activeRunId = null;

        self.onmessage = async function(event) {
            const data = event.data;

            if (data.type === "init") {
                try {
                    importScripts(
                        "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js"
                    );

                    pyodide = await loadPyodide({
                        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"
                    });

                    pyodide.globals.set("record_swap", (i, j) => {
                        self.postMessage({
                            type: "swap",
                            requestId: activeRunId,
                            i,
                            j
                        });
                    });

                    self.postMessage({ type: "ready" });

                } catch (error) {
                    self.postMessage({
                        type: "init_error",
                        message: error.message
                    });
                }

                return;
            }

            if (data.type === "run") {
                activeRunId = data.requestId;

                try {
                    pyodide.globals.set(
                        "input_json",
                        JSON.stringify(data.input)
                    );

                    const indentedSource = data.source
                        .split("\\n")
                        .map(line => "    " + line);

                    const pythonCode = [
                        "import json",
                        "arr = json.loads(input_json)",
                        "",
                        "def swap(array, i, j):",
                        "    if (not isinstance(i, int) or isinstance(i, bool)",
                        "        or not isinstance(j, int) or isinstance(j, bool)",
                        "        or i < 0 or j < 0",
                        "        or i >= len(array) or j >= len(array)):",
                        '        raise IndexError("Invalid swap index")',
                        "",
                        "    array[i], array[j] = array[j], array[i]",
                        "    record_swap(i, j)",
                        "",
                        "def sort_flag(arr, swap):",
                        ...indentedSource,
                        "    pass",
                        "",
                        "sort_flag(arr, swap)",
                        "arr"
                    ].join("\\n");

                    const result = await pyodide.runPythonAsync(pythonCode);
                    const output = result.toJs();

                    result.destroy();

                    self.postMessage({
                        type: "done",
                        requestId: activeRunId,
                        result: output
                    });

                } catch (error) {
                    self.postMessage({
                        type: "error",
                        requestId: activeRunId,
                        message: error.message
                    });

                } finally {
                    activeRunId = null;
                }
            }
        };
    `;

    const blob = new Blob([workerCode], {
        type: "application/javascript"
    });

    const workerUrl = URL.createObjectURL(blob);

    pythonWorker = new Worker(workerUrl);

    URL.revokeObjectURL(workerUrl);

    pythonReadyPromise = new Promise((resolve, reject) => {

        pythonReadyResolve = resolve;
        pythonReadyReject = reject;

        const timeout = setTimeout(() => {
            resetPythonWorker();

            reject(
                new Error("Python initialization timed out.")
            );
        }, 60000);

        pythonWorker.onmessage = (event) => {
            const data = event.data;

            if (data.type === "ready") {
                clearTimeout(timeout);
                pythonReadyResolve();
                return;
            }

            if (data.type === "init_error") {
                clearTimeout(timeout);

                pythonReadyReject(
                    new Error(data.message)
                );

                resetPythonWorker();
                return;
            }

            if (
                pendingPythonRun &&
                data.requestId === pendingPythonRun.id
            ) {

                if (data.type === "swap") {
                    pendingPythonRun.steps.push(data);
                }

                if (data.type === "done") {
                    const run = pendingPythonRun;

                    pendingPythonRun = null;

                    run.resolve({
                        result: data.result,
                        steps: run.steps
                    });
                }

                if (data.type === "error") {
                    const run = pendingPythonRun;

                    pendingPythonRun = null;

                    run.reject(
                        new Error(data.message)
                    );
                }
            }
        };

        pythonWorker.onerror = () => {
            clearTimeout(timeout);

            if (pythonReadyReject) {
                pythonReadyReject(
                    new Error("Python Worker failed to initialize.")
                );
            }

            if (pendingPythonRun) {
                pendingPythonRun.reject(
                    new Error("Python execution failed.")
                );

                pendingPythonRun = null;
            }

            resetPythonWorker();
        };

        pythonWorker.postMessage({ type: "init" });
    });

    return pythonReadyPromise;
}


// Execute the user's Python algorithm.
async function runPythonAlgorithm(source, input) {
    await ensurePythonReady();

    const requestId = ++pythonRunId;

    return new Promise((resolve, reject) => {

        pendingPythonRun = {
            id: requestId,
            steps: [],
            resolve,
            reject
        };

        const timeout = setTimeout(() => {
            resetPythonWorker();

            reject(
                new Error("Execution timed out. Check your algorithm.")
            );
        }, 5000);

        const originalResolve = resolve;
        const originalReject = reject;

        pendingPythonRun.resolve = (result) => {
            clearTimeout(timeout);
            originalResolve(result);
        };

        pendingPythonRun.reject = (error) => {
            clearTimeout(timeout);
            originalReject(error);
        };

        pythonWorker.postMessage({
            type: "run",
            requestId,
            source,
            input
        });
    });
}


// Run the user's algorithm.
async function applyAlgorithm() {

    if (isRunning) return;

    // Do not run an algorithm on an already-sorted flag.
    if (isSorted()) {
        updateStatus(true);

        updateFeedback(
            "Already solved! 🎉",
            "Press Shuffle to try another flag.",
            "✓"
        );

        return;
    }

    if (!window.monacoEditor) {
        updateFeedback(
            "Editor is still loading",
            "Please wait a moment, then try again.",
            "⌛"
        );

        return;
    }

    // Ignore blank lines and full-line comments before shuffling.
    const code = window.monacoEditor.getValue();
    const language = languageSelect.value;

    const executableCode = code
        .split("\n")
        .map(line => line.trim())
        .filter(line => {

            if (!line) return false;

            if (
                language === "python" &&
                line.startsWith("#")
            ) {
                return false;
            }

            if (
                language === "javascript" &&
                line.startsWith("//")
            ) {
                return false;
            }

            return true;
        });

    if (executableCode.length === 0) {

        updateFeedback(
            "No code found!",
            "Write your sorting algorithm before applying.",
            "!"
        );

        showHintContext("empty");

        return;
    }

    isRunning = true;

    // Shuffle the flag before running the algorithm.
    shuffleFlag();

    let steps = [];

    try {

        const userCode = window.monacoEditor.getValue();
        const selectedLanguage = languageSelect.value;

        let result;

        if (selectedLanguage === "python") {

            // Reuse the already-initialized Python Worker.
            const execution = await runPythonAlgorithm(
                userCode,
                [...tiles]
            );

            result = execution.result;
            steps = execution.steps;

        } else {

            // JavaScript execution in a Web Worker.
            const workerCode = `
                self.onmessage = function(event) {
                    try {
                        const { source, input } = event.data;
                        const arr = [...input];

                        const swap = (array, i, j) => {

                            if (
                                !Number.isInteger(i) ||
                                !Number.isInteger(j) ||
                                i < 0 || j < 0 ||
                                i >= array.length ||
                                j >= array.length
                            ) {
                                throw new Error("Invalid swap index");
                            }

                            [array[i], array[j]] =
                                [array[j], array[i]];

                            self.postMessage({
                                type: "swap",
                                i,
                                j
                            });
                        };

                        const sortFlag = new Function(
                            "arr",
                            "swap",
                            source
                        );

                        sortFlag(arr, swap);

                        self.postMessage({
                            type: "done",
                            result: arr
                        });

                    } catch (error) {

                        self.postMessage({
                            type: "error",
                            message: error.message
                        });
                    }
                };
            `;

            const blob = new Blob(
                [workerCode],
                { type: "application/javascript" }
            );

            const workerUrl = URL.createObjectURL(blob);
            const worker = new Worker(workerUrl);

            try {

                await Promise.race([

                    new Promise((resolve, reject) => {

                        worker.onmessage = (event) => {
                            const data = event.data;

                            if (data.type === "swap") {
                                steps.push(data);
                            }

                            if (data.type === "done") {
                                result = data.result;
                                resolve();
                            }

                            if (data.type === "error") {
                                reject(
                                    new Error(data.message)
                                );
                            }
                        };

                        worker.onerror = () => {
                            reject(
                                new Error("Algorithm execution failed.")
                            );
                        };

                        worker.postMessage({
                            source: userCode,
                            input: [...tiles]
                        });
                    }),

                    new Promise((_, reject) => {
                        setTimeout(() => {
                            reject(
                                new Error(
                                    "Execution timed out. Check your algorithm."
                                )
                            );
                        }, 3000);
                    })

                ]);

            } finally {
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
            }
        }


        // Validate the resulting array.
        const originalCounts = [...tiles].sort((a, b) => a - b);

        const resultCounts = Array.isArray(result)
            ? [...result].sort((a, b) => a - b)
            : [];

        const valid =
            Array.isArray(result) &&
            result.length === tiles.length &&
            result.every(value =>
                Number.isInteger(value) &&
                value >= 0 &&
                value < getFlag().colors.length
            ) &&
            resultCounts.every((value, i) =>
                value === originalCounts[i]
            );

        if (!valid) {
            throw new Error(
                "Your algorithm changed or lost array elements."
            );
        }


        // Check whether the returned result is sorted.
        const resultIsSorted = result.every((value, i) =>
            i === 0 || result[i - 1] <= value
        );


        // Replay the recorded swaps on the flag.
        for (const step of steps) {

            await animateSwap(step.i, step.j);

            await new Promise(resolve =>
                setTimeout(resolve, 150)
            );
        }


        // Verify the actual final visual array.
        if (
            isSorted() &&
            tiles.every((value, i) => value === result[i])
        ) {

            updateStatus(true);

            updateFeedback(
                "Good job! 🎉",
                "You successfully sorted the flag!",
                "✓"
            );

            resetHints();
            showConfetti();

            const algorithmInfo =
                document.getElementById("algorithmInfo");

            if (!algorithmInfo.classList.contains("visible")) {
                algorithmInfo.classList.add("visible");

                setTimeout(() => {
                    algorithmInfo.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }, 500);
                }
            } else {

            updateFeedback(
                "Almost there!",
                "Your algorithm executed, but the flag isn't fully sorted.",
                "↻"
            );

            // Select a contextual hint based on the result.
            if (steps.length === 0) {
                showHintContext("noSwaps");

            } else if (resultIsSorted) {
                showHintContext("trace");

            } else {
                showHintContext("unsorted");
            }
        }

    } catch (error) {

        updateFeedback(
            "Something went wrong.",
            error.message,
            "!"
        );

        showHintContext(
            getErrorHintType(error)
        );

    } finally {
        isRunning = false;
    }
}


// Simple confetti effect.
function showConfetti() {

    const colors = [
        "#a78bfa",
        "#4ade80",
        "#fbbf24",
        "#f87171",
        "#60a5fa"
    ];

    for (let i = 0; i < 100; i++) {

        const piece = document.createElement("div");

        piece.style.position = "fixed";
        piece.style.left = Math.random() * 100 + "vw";
        piece.style.top = "-15px";
        piece.style.width = "8px";
        piece.style.height = "12px";

        piece.style.background =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.zIndex = "9999";
        piece.style.pointerEvents = "none";

        document.body.appendChild(piece);

        const duration = 2000 + Math.random() * 2000;
        const drift = (Math.random() - 0.5) * 250;

        const animation = piece.animate(
            [
                {
                    transform: "translateY(0) rotate(0deg)",
                    opacity: 1
                },
                {
                    transform: `translate(${drift}px, 105vh) rotate(720deg)`,
                    opacity: 0
                }
            ],
            {
                duration,
                easing: "ease-out"
            }
        );

        animation.onfinish = () => piece.remove();
    }
}


// Event listeners.
document.getElementById("shuffleBtn").addEventListener(
    "click",
    () => {
        if (!isRunning) {
            shuffleFlag();
        }
    }
);


document.getElementById("applyBtn").addEventListener(
    "click",
    applyAlgorithm
);


hintButton.addEventListener(
    "click",
    revealNextHint
);


flagSelect.addEventListener("change", (event) => {

    if (isRunning) return;

    currentFlag = event.target.value;

    shuffleFlag();
});


languageSelect.addEventListener("change", () => {

    if (languageSelect.value === "python") {

        updateFeedback(
            "Preparing Python...",
            "Loading the Python environment. This may take a moment.",
            "⌛"
        );

        ensurePythonReady()
            .then(() => {

                if (languageSelect.value === "python") {

                    updateFeedback(
                        "Python is ready!",
                        "Write your algorithm and hit Apply to begin.",
                        "✓"
                    );
                }
            })
            .catch(error => {

                updateFeedback(
                    "Python failed to load",
                    error.message,
                    "!"
                );
            });

    } else {

        updateFeedback(
            "Ready to code!",
            "Write your algorithm and hit Apply to begin.",
            "✦"
        );
    }
});


// Initial setup.
shuffleFlag();