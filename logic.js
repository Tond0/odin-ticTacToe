//#region GameManager
function createGameManager(player1, player2) {
    //Create new gameboard
    let gameBoard = [
        ["", "", ""],
        ["", "", ""],
        ["", "", ""]
    ];
    const getGameBoard = () => gameBoard;

    //Game over flag to stop inputs
    let isGameOver = false;

    //Current player 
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

        //On match ended
        const onGameEnded = new CustomEvent("onGameEnded", {
            detail: {
                winner: currentPlayer
            }
        });
        document.dispatchEvent(onGameEnded);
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

        gameBoard[move.getX()][move.getY()] = move.getPlayer().getPlayerSign();

        //DEBUG
        move.printMove();

        //Check if the match is over
        if (checkWin(move)) { endGame(move.getPlayer()); return true; }
        else if (checkTie()) { endGame(null); return true; }

        //Create and call event
        const onPlayerMove = new CustomEvent("onPlayerMove", {
            detail: {
                x: move.getX(),
                y: move.getY(),
                player: move.getPlayer()
            }
        });

        //Call on player moved
        document.dispatchEvent(onPlayerMove);

        //Swap current player
        currentPlayer = currentPlayer === player1 ? player2 : player1;

        //Call on turn over
        const onTurnOver = new CustomEvent("onTurnOver", {
            detail: {
                newPlayer: currentPlayer
            }
        })
        document.dispatchEvent(onTurnOver);

        return true;
    }

    const startMatch = () => {
        //Assign the first player
        currentPlayer = player1;

        //Clean the gameBoard
        gameBoard.forEach(row => row.fill(""));

        //Clear the flag
        isGameOver = false;

        //call the onMmatchStarted event
        const onGameStarted = new CustomEvent("onGameStarted");
        document.dispatchEvent(onGameStarted);
    }

    return { startMatch, isValidMove, tryPlaceSign, getCurrentPlayer, getGameBoard };
}
//#endregion
//#region UIManager
function createUIManager(gameManager) {

    //Get gameboard element
    const el_GameBoard = document.querySelector("#gameBoard");

    //Get restart button element and bind to onClick event
    const el_ButtonReplay = document.querySelector("#buttonReplay");
    el_ButtonReplay.addEventListener("click", () => gameManager.startMatch());

    const updatePlayersInfo = (player1, player2) => {
        //Set names
        document.querySelector("#spanPlayer1").textContent = player1.getPlayerName();
        document.querySelector("#spanPlayer2").textContent = player2.getPlayerName();
    }

    const updateActivePlayer = (player) => {
        const p1Span = document.querySelector("#spanPlayer1");
        const p2Span = document.querySelector("#spanPlayer2");

        if (player.getPlayerID() === 1) {
            p1Span.classList.add("currentPlayer");
            p2Span.classList.remove("currentPlayer");
        } else {
            p1Span.classList.remove("currentPlayer");
            p2Span.classList.add("currentPlayer");
        }
    }

    const drawBoard = () => {
        const boardTileTemplate = document.querySelector("#boardTileTemplate");

        //If it was already filled we just clear the tiles
        if (el_GameBoard.children.length > 0) {
            Array.from(el_GameBoard.children).forEach(child => {
                child.textContent = "";
            });
        }
        else {
            for (let x = 0; x < gameManager.getGameBoard().length; x++) {
                const row = gameManager.getGameBoard()[x];

                for (let y = 0; y < row.length; y++) {
                    const clone = boardTileTemplate.content.cloneNode(true);

                    //Get the button
                    const el_ButtonTile = clone.querySelector(".boardTile");

                    //Subscribe to each event
                    el_ButtonTile.addEventListener("click", () => onTileClicked(el_ButtonTile));
                    el_ButtonTile.addEventListener("mouseenter", () => onTileMouseEnter(el_ButtonTile));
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

    const signTile = (x, y, sign) => {
        //Get the tile element with that data-set
        const el_tile = el_GameBoard.querySelector(`[data-x="${x}"][data-y="${y}"]`);

        //Did we get it?
        if (!el_tile) return;

        //Write the sign
        el_tile.textContent = sign;
    }

    const getElementGameBoard = () => el_GameBoard;
    const getButtonReplay = () => el_ButtonReplay;

    const getMoveFromTile = (tile) => {
        let x = parseInt(tile.dataset.x);
        let y = parseInt(tile.dataset.y);

        return createMove(gameManager.getCurrentPlayer(), x, y);
    }

    //#region UIManager Events
    const onTileMouseEnter = (hoveredTile) => {
        //Get a possible move
        const possibleMove = getMoveFromTile(hoveredTile);

        //Check if it's a valid move
        if (!gameManager.isValidMove(possibleMove)) return;

        //Preview the sign
        hoveredTile.textContent = gameManager.getCurrentPlayer().getPlayerSign();
    }

    const onTileMouseLeft = (mouseLeftTile) => {
        const possibleMove = getMoveFromTile(mouseLeftTile);

        //Check if it's a valid move
        if (!gameManager.isValidMove(possibleMove)) return;

        //Clean if the move was valid, if not, we do not want to erase the sign in this cell.
        mouseLeftTile.textContent = "";
    }

    const onTileClicked = (clickedTile) => {
        const newMove = getMoveFromTile(clickedTile);

        //Place the move
        gameManager.tryPlaceSign(newMove);
    }
    //#endregion

    document.addEventListener("onGameStarted", drawBoard);
    document.addEventListener("onPlayerMove", (e) => { const { x, y, player } = e.detail; signTile(x, y, player.getPlayerSign()); });
    document.addEventListener("onTurnOver", (e) => { const newPlayer = e.detail.newPlayer; updateActivePlayer(newPlayer); });

    return { drawBoard, signTile, getElementGameBoard, getButtonReplay, onTileClicked, onTileMouseEnter, onTileMouseLeft, updatePlayersInfo, updateActivePlayer };
}
//#endregion
//#region Player
function createPlayer(id, name, sign) {
    const getPlayerID = () => id;
    const getPlayerName = () => name;
    const getPlayerSign = () => sign;

    const score = 0;
    const getScore = () => score;

    return { getPlayerName, getPlayerSign, getScore, getPlayerID };
}
//#endregion
//#region Move
function createMove(player, x, y) {
    const getPlayer = () => player;
    const getX = () => x;
    const getY = () => y;

    const printMove = () => console.log(player.getPlayerName() + " signed [" + x + "][" + y + "]");

    return { getPlayer, getX, getY, printMove };
}
//#endregion

//#region On Start
onStart();
function onStart() {
    //Create players
    const player1Name = prompt("Nome giocatore 1:");
    const player2Name = prompt("Nome giocatore 2:");

    const player1 = createPlayer(1, player1Name, "X");
    const player2 = createPlayer(2, player2Name, "O");

    //Create managers
    const gameManager = createGameManager(player1, player2);
    const uiManager = createUIManager(gameManager);

    //Draw player info (name + score)
    uiManager.updatePlayersInfo(player1, player2);
    uiManager.updateActivePlayer(player1);

    //Start match!
    gameManager.startMatch();
}
//#endregion