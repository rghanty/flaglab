
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

const pyodideReady = loadPyodide();

self.onmessage = async (event) => {
    const { source, input } = event.data;

    let arr;
    let emitSwap;

    try {
        const pyodide = await pyodideReady;

        // Convert the JavaScript input into a Python list.
        arr = pyodide.toPy(input);

        // Send each Python swap back to the main thread.
        emitSwap = pyodide.ffi.create_proxy((i, j) => {
            self.postMessage({
                type: "swap",
                i,
                j
            });
        });

        pyodide.globals.set("arr", arr);
        pyodide.globals.set("emit_swap", emitSwap);

        // Provide the swap function to the user's Python code.
        await pyodide.runPythonAsync(`
def swap(array, i, j):
    if type(i) is not int or type(j) is not int:
        raise ValueError("Swap indices must be integers")

    if i < 0 or j < 0 or i >= len(array) or j >= len(array):
        raise IndexError("Invalid swap index")

    array[i], array[j] = array[j], array[i]
    emit_swap(i, j)
        `);

        await pyodide.runPythonAsync(source);

        const resultProxy = pyodide.globals.get("arr");
        const result = resultProxy.toJs();

        self.postMessage({
            type: "done",
            result
        });

        resultProxy.destroy();
        arr.destroy();
        emitSwap.destroy();

    } catch (error) {
        self.postMessage({
            type: "error",
            message: error.message
        });
    }
};
    