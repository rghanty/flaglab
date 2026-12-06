# FlagLab

An interactive algorithm visualiser that challenges you to sort randomly shuffled national flags using the **Dutch National Flag problem**.

FlagLab lets you implement your own sorting algorithm and watch it execute through animated swaps, helping you understand how three-way partitioning works.

## Live Demo

[Try FlagLab](https://rghanty.github.io/flaglab/)

## Features

- **Interactive Flag Sorting:** Sort randomly shuffled flags consisting of three distinct colour categories.
- **Multiple National Flags:** Experiment with tricolour flags from different countries, including the Netherlands, Germany, France, Italy, Ireland, and more.
- **Code Editor:** Write and execute your own sorting algorithms using the integrated Monaco Editor.
- **Multiple Languages:** Supports JavaScript and Python.
- **Animated Execution:** Watch your algorithm rearrange the flag through individual swaps.
- **Contextual Hints:** Receive progressive hints when your algorithm encounters an issue.
- **Algorithm Feedback:** Get immediate feedback on whether your implementation successfully sorts the flag.
- **Algorithm Information:** Learn about the underlying algorithm, its complexity, and its origins.

## The Challenge

The Dutch National Flag problem involves sorting an array containing three distinct categories of elements.

In FlagLab, each colour is represented by an integer:

| Value | Represents |
|---|---|
| `0` | First colour |
| `1` | Second colour |
| `2` | Third colour |

Your objective is to rearrange the array so that all elements are grouped in ascending order.

**Challenge:** Can you solve it in a single traversal using O(n) time and O(1) auxiliary space?

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Monaco Editor
- Web Workers
- Pyodide (Python runtime)

## Getting Started

### Run Locally

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd flaglab
   ```

3. Open `index.html` in your browser, or use a local development server.

No additional package installation is required.

## How to Play

1. Select a national flag.
2. Choose JavaScript or Python.
3. Implement your sorting algorithm in the editor.
4. Click **Apply Algorithm**.
5. Watch the flag being sorted through animated swaps.
6. If your implementation fails, use the contextual hints to help debug it.
7. Shuffle the flag and try again!

## Algorithm

FlagLab is based on the **Dutch National Flag problem**, a classic array-partitioning problem commonly associated with Edsger W. Dijkstra.

The challenge is to partition an array containing three categories into sorted order efficiently, without using additional arrays.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.