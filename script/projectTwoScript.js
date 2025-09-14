
let selectedCell = null;
let selectedNumber = null;
let difficulty = 'easy';
let mistakes = 0;
let timerInterval = null;
let startTime = null;
let hintsRemaining = 3;
let puzzleComplete = false;


let solution = [];
let puzzle = [];
let userGrid = [];


const sudokuGrid = document.getElementById('sudoku-grid');
const numberButtons = document.querySelectorAll('.number-btn');
const difficultyButtons = document.querySelectorAll('.difficulty-btn');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const mistakesDisplay = document.getElementById('mistakes');
const hintBtn = document.getElementById('hint-btn');
const newGameBtn = document.getElementById('new-game-btn');
const solveBtn = document.getElementById('solve-btn');
const winModal = document.getElementById('win-modal');
const loseModal = document.getElementById('lose-modal');
const finalTimeDisplay = document.getElementById('final-time');
const finalMistakesDisplay = document.getElementById('final-mistakes');
const playAgainBtn = document.getElementById('play-again-btn');
const tryAgainBtn = document.getElementById('try-again-btn');


document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    startNewGame();
});


function setupEventListeners() {

    difficultyButtons.forEach(button => {
        button.addEventListener('click', () => {
            difficultyButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            difficulty = button.id.split('-')[0];
            startNewGame();
        });
    });


    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            const number = parseInt(button.dataset.number);
            if (selectedCell && !selectedCell.classList.contains('fixed')) {
                fillCell(selectedCell, number);
            }
        });
    });


    hintBtn.addEventListener('click', giveHint);
    newGameBtn.addEventListener('click', startNewGame);
    solveBtn.addEventListener('click', solveGame);
    playAgainBtn.addEventListener('click', () => {
        winModal.classList.remove('show');
        startNewGame();
    });
    tryAgainBtn.addEventListener('click', () => {
        loseModal.classList.remove('show');
        startNewGame();
    });


    document.addEventListener('keydown', handleKeyDown);
}


function startNewGame() {
    clearInterval(timerInterval);
    resetTimer();
    mistakes = 0;
    mistakesDisplay.textContent = mistakes;
    hintsRemaining = 3;
    hintBtn.textContent = `Hint (${hintsRemaining})`;
    puzzleComplete = false;

    generateSudoku();
    createGrid();
    startTimer();
}

function generateSudoku() {

    solution = createSolvedGrid();

    puzzle = JSON.parse(JSON.stringify(solution));


    let cellsToRemove;
    switch (difficulty) {
        case 'easy':
            cellsToRemove = 30;
            break;
        case 'medium':
            cellsToRemove = 40;
            break;
        case 'hard':
            cellsToRemove = 50;
            break;
        default:
            cellsToRemove = 30;
    }


    for (let i = 0; i < cellsToRemove; i++) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);


        while (puzzle[row][col] === 0) {
            row = Math.floor(Math.random() * 9);
            col = Math.floor(Math.random() * 9);
        }

        puzzle[row][col] = 0;
    }


    userGrid = JSON.parse(JSON.stringify(puzzle));
}


function createSolvedGrid() {

    const grid = Array(9).fill().map(() => Array(9).fill(0));


    fillDiagonalBoxes(grid);


    solveSudoku(grid);

    return grid;
}


function fillDiagonalBoxes(grid) {
    for (let box = 0; box < 9; box += 3) {
        fillBox(grid, box, box);
    }
}


function fillBox(grid, row, col) {
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleArray(nums);

    let index = 0;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            grid[row + i][col + j] = nums[index++];
        }
    }
}


function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}


function solveSudoku(grid) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {

            if (grid[row][col] === 0) {

                for (let num = 1; num <= 9; num++) {

                    if (isValidPlacement(grid, row, col, num)) {

                        grid[row][col] = num;


                        if (solveSudoku(grid)) {
                            return true;
                        }


                        grid[row][col] = 0;
                    }
                }

                return false;
            }
        }
    }

    return true;
}


function isValidPlacement(grid, row, col, num) {

    for (let c = 0; c < 9; c++) {
        if (grid[row][c] === num) return false;
    }


    for (let r = 0; r < 9; r++) {
        if (grid[r][col] === num) return false;
    }


    let boxRow = Math.floor(row / 3) * 3;
    let boxCol = Math.floor(col / 3) * 3;

    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            if (grid[boxRow + r][boxCol + c] === num) return false;
        }
    }

    return true;
}


function createGrid() {

    sudokuGrid.innerHTML = '';


    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;


            if (puzzle[row][col] !== 0) {
                cell.textContent = puzzle[row][col];
                cell.classList.add('fixed');
            }


            cell.addEventListener('click', () => selectCell(cell, row, col));

            sudokuGrid.appendChild(cell);
        }
    }
}


function selectCell(cell, row, col) {

    if (selectedCell) {
        selectedCell.classList.remove('selected');
    }


    selectedCell = cell;
    selectedCell.classList.add('selected');


    highlightSameNumbers(puzzle[row][col] || userGrid[row][col]);
}


function highlightSameNumbers(number) {

    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('same-number');
    });


    if (number === 0) return;


    document.querySelectorAll('.cell').forEach(cell => {
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);

        if ((puzzle[r][c] === number || userGrid[r][c] === number) && !cell.classList.contains('selected')) {
            cell.classList.add('same-number');
        }
    });
}


function fillCell(cell, number) {
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);


    if (number === 0) {

        cell.textContent = '';
        cell.classList.remove('error', 'hint');
        userGrid[row][col] = 0;
    } else {

        if (solution[row][col] === number) {
            cell.textContent = number;
            cell.classList.remove('error');
            cell.classList.add('correct');
            setTimeout(() => {
                cell.classList.remove('correct');
            }, 500);
            userGrid[row][col] = number;


            checkCompletion();
        } else {

            cell.textContent = number;
            cell.classList.add('error');
            userGrid[row][col] = number;


            mistakes++;
            mistakesDisplay.textContent = mistakes;


            if (mistakes >= 3) {
                endGame(false);
            }
        }
    }


    highlightSameNumbers(number);
}


function checkCompletion() {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (userGrid[row][col] !== solution[row][col]) {
                return false;
            }
        }
    }


    endGame(true);
    return true;
}


function handleKeyDown(event) {
    if (selectedCell && !selectedCell.classList.contains('fixed')) {
        if (event.key >= '1' && event.key <= '9') {
            fillCell(selectedCell, parseInt(event.key));
        } else if (event.key === '0' || event.key === 'Backspace' || event.key === 'Delete') {
            fillCell(selectedCell, 0);
        }
    }


    if (selectedCell) {
        const row = parseInt(selectedCell.dataset.row);
        const col = parseInt(selectedCell.dataset.col);

        let newRow = row;
        let newCol = col;

        switch (event.key) {
            case 'ArrowUp':
                newRow = Math.max(0, row - 1);
                break;
            case 'ArrowDown':
                newRow = Math.min(8, row + 1);
                break;
            case 'ArrowLeft':
                newCol = Math.max(0, col - 1);
                break;
            case 'ArrowRight':
                newCol = Math.min(8, col + 1);
                break;
        }

        if (newRow !== row || newCol !== col) {
            const newCell = document.querySelector(`.cell[data-row="${newRow}"][data-col="${newCol}"]`);
            if (newCell) {
                selectCell(newCell, newRow, newCol);
            }
        }
    }
}


function giveHint() {
    if (hintsRemaining <= 0 || !selectedCell || selectedCell.classList.contains('fixed') || puzzleComplete) {
        return;
    }

    const row = parseInt(selectedCell.dataset.row);
    const col = parseInt(selectedCell.dataset.col);

    selectedCell.textContent = solution[row][col];
    selectedCell.classList.add('hint');
    userGrid[row][col] = solution[row][col];


    hintsRemaining--;
    hintBtn.textContent = `Hint (${hintsRemaining})`;


    checkCompletion();
}


function solveGame() {

    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);

            if (!cell.classList.contains('fixed')) {
                cell.textContent = solution[row][col];
                userGrid[row][col] = solution[row][col];
            }
        }
    }


    puzzleComplete = true;
    clearInterval(timerInterval);
}


function startTimer() {
    startTime = new Date();
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const currentTime = new Date();
    const elapsedTime = Math.floor((currentTime - startTime) / 1000);

    const minutes = Math.floor(elapsedTime / 60);
    const seconds = elapsedTime % 60;

    minutesDisplay.textContent = minutes.toString().padStart(2, '0');
    secondsDisplay.textContent = seconds.toString().padStart(2, '0');
}

function resetTimer() {
    minutesDisplay.textContent = '00';
    secondsDisplay.textContent = '00';
}


function endGame(isWin) {
    clearInterval(timerInterval);
    puzzleComplete = true;

    if (isWin) {
        finalTimeDisplay.textContent = `${minutesDisplay.textContent}:${secondsDisplay.textContent}`;
        finalMistakesDisplay.textContent = mistakes;
        winModal.classList.add('show');
    } else {
        loseModal.classList.add('show');
    }
}