function createGameManager(player1, player2) {
    //Create new gameboard
    let gameBoard = [
        ["", "", ""],
        ["", "", ""],
        ["", "", ""]
    ];

    let isGameOver = false;

    let currentPlayer = null;
    const getCurrentPlayer = () => currentPlayer;

    const checkWin = (lastMove) => {
        const x = lastMove.getX();
        const y = lastMove.getY();
        const playerSign = gameBoard[x][y];

        // Row check
        if (gameBoard[x].every(cell => cell === playerSign)) return true;

        //Column check
        if (gameBoard.every(row => row[y] === playerSign)) return true;

        //Diagonal check top-left to bottom-right
        if (x === y)
            if (gameBoard.every((row, i) => row[i] === playerSign)) return true;

        //Diagonal check top-right to bottom-left
        if (x + y === gameBoard.length - 1)
            if (gameBoard.every((row, i) => row[gameBoard.length - 1 - i] === playerSign)) return true;


        return false;
    };

    const checkTie = () => {
        const hasEmptyCell = gameBoard.some(row => row.some(cell => cell === ""));
        return !hasEmptyCell;
    }

    const endGame = (winningPlayer) => {
        if (winningPlayer == null)
            console.log("Tie! No winners, or both, it depends on how you look at it");
        else
            console.log(winningPlayer.getPlayerName() + " won!");

        //Stop turn
        isGameOver = true;

    }

    const isValidMove = (move) => {
        if (isGameOver) return false;

        const x = move.getX();
        const y = move.getY();

        if (x < 0 || x >= gameBoard.length) return false;
        if (y < 0 || y >= gameBoard.length) return false;

        const cell = gameBoard[x][y];
        if (cell != "") return false;

        return true;
    }

    const tryPlaceSign = (move) => {

        if (!isValidMove(move)) return false;

        gameBoard[move.getX()][move.getY()] = move.getPlayer().getPlayerName();
        move.printMove();

        //Check if the match is over
        if (checkWin(move)) { endGame(move.getPlayer()); return true; }
        else if (checkTie()) { endGame(null); return true; }

        //Swap current player
        currentPlayer = currentPlayer === player1 ? player2 : player1;
        return true;
    }

    const startMatch = () => {
        //Assign the first player
        currentPlayer = player1;

        //Draw the board
        drawBoard();

        //Clean the gameBoard
        gameBoard.forEach(row => row.fill(""));

        //Clear the flag
        isGameOver = false;
    }

    const drawBoard = () => {
        const boardTileTemplate = document.querySelector("#boardTileTemplate");

        //If it was already filled we just clear the tiles
        if (el_GameBoard.children.length > 1) {
            Array.from(el_GameBoard.children).forEach(child => {
                child.textContent = "";
            });
        }
        else {
            for (let x = 0; x < gameBoard.length; x++) {
                const row = gameBoard[x];

                for (let y = 0; y < row.length; y++) {
                    const clone = boardTileTemplate.content.cloneNode(true);

                    //Get the button
                    const el_ButtonTile = clone.querySelector(".boardTile");

                    //Subscribe to each event
                    el_ButtonTile.addEventListener("click", () => onTileClicked(el_ButtonTile));
                    el_ButtonTile.addEventListener("mouseenter", () => onTileHovered(el_ButtonTile));
                    el_ButtonTile.addEventListener("mouseleave", () => onTileMouseLeft(el_ButtonTile));

                    //Assign coordinate as dataset.
                    el_ButtonTile.dataset.x = x;
                    el_ButtonTile.dataset.y = y;

                    //Prepend to parent el board
                    el_GameBoard.appendChild(el_ButtonTile);
                }
            }
        }

    }

    return { startMatch, drawBoard, isValidMove, tryPlaceSign, getCurrentPlayer };
}


function createPlayer(name, sign) {
    const getPlayerName = () => name;
    const getPlayerSign = () => sign;

    return { getPlayerName, getPlayerSign };
}

function createMove(player, x, y) {
    const getPlayer = () => player;
    const getX = () => x;
    const getY = () => y;

    const printMove = () => console.log(player.getPlayerName() + " signed [" + x + "][" + y + "]");

    return { getPlayer, getX, getY, printMove };
}

//#region Start
//Create players
const player1 = createPlayer("Tondo", "F");
const player2 = createPlayer("Alessia", "O");

//Create game
const gameManager = createGameManager(player1, player2);

//Get Eleements
const el_GameBoard = document.querySelector("#gameBoard");
const el_ButtonRestart = document.querySelector("#buttonRestart");
el_ButtonRestart.addEventListener("click", gameManager.startMatch);

//Start match!
gameManager.startMatch();
//#endregion


//#region Events
function onTileHovered(hoveredTile) {
    let x = hoveredTile.dataset.x;
    let y = hoveredTile.dataset.y;

    const possibleMove = createMove(gameManager.getCurrentPlayer(), x, y);

    //Check if it's a valid move
    if (!gameManager.isValidMove(possibleMove)) return;

    //Preview the sign
    hoveredTile.textContent = gameManager.getCurrentPlayer().getPlayerSign();
}

function onTileMouseLeft(mouseLeftTile) {
    let x = mouseLeftTile.dataset.x;
    let y = mouseLeftTile.dataset.y;

    const possibleMove = createMove(gameManager.getCurrentPlayer(), x, y);

    //Check if it's a valid move
    if (!gameManager.isValidMove(possibleMove)) return;

    //Clean if the move was valid, if not, we do not want to erase the sign in this cell.
    mouseLeftTile.textContent = "";
}

function onTileClicked(clickedTile) {
    let x = clickedTile.dataset.x;
    let y = clickedTile.dataset.y;

    const currentMove = createMove(gameManager.getCurrentPlayer(), x, y);

    //Check if it's a valid move
    if (!gameManager.isValidMove(currentMove)) return;

    //Place new current player sign
    clickedTile.textContent = gameManager.getCurrentPlayer().getPlayerSign();

    //Place the move
    gameManager.tryPlaceSign(currentMove);
}
//#endregion