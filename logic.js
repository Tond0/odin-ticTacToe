function createGame(player1, player2) {
    //Create new gameboard
    let gameBoard = [
        ["", "", ""],
        ["", "", ""],
        ["", "", ""]
    ];

    let isGameOver = false;

    const checkWin = (lastMove) => {
        const x = lastMove.getX();
        const y = lastMove.getY();
        const playerSign = gameBoard[x][y];

        // Row check
        if (gameBoard[x].every(cell => cell === playerSign)) return true;

        //Column check
        if (gameBoard.every(row => row[y] === playerSign)) return true;

        //Diagonal check top-left to bottom-right
        if (x === y) {
            if (gameBoard.every((row, i) => row[i] === playerSign)) return true;
        }

        //Diagonal check top-right to bottom-left
        if (x + y === gameBoard.length - 1) {
            if (gameBoard.every((row, i) => row[gameBoard.length - 1 - i] === playerSign)) return true;
        }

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

    const tryPlaceSign = (move) => {
        if (move.getX() < 0 || move.getX() >= gameBoard.length) return false;
        if (move.getY() < 0 || move.getY() >= gameBoard.length) return false;

        const cell = gameBoard[move.getX()][move.getY()];

        if (cell != "") return false;

        gameBoard[move.getX()][move.getY()] = move.getPlayer().getPlayerName();
        move.printMove();

        //Check if the match is over
        if (checkWin(move))
            endGame(move.getPlayer());
        else if (checkTie())
            endGame(null);

        return true;
    }

    const startMatch = () => {
        let currentPlayer = player1;

        while (!isGameOver) {
            let x = -1;
            let y = -1;
            let move = createMove(currentPlayer, x, y);

            while (!tryPlaceSign(move)) {
                x = prompt("Choose cell X:");
                y = prompt("Choose cell Y:");
                move = createMove(currentPlayer, x, y);
            }

            if (!isGameOver)
                currentPlayer = currentPlayer === player1 ? player2 : player1;
        }
    }

    return { startMatch };
}

function createPlayer(name) {
    const playerName = name;

    const getPlayerName = () => playerName;

    return { getPlayerName };
}

function createMove(player, x, y) {
    const getPlayer = () => player;
    const getX = () => x;
    const getY = () => y;

    const printMove = () => console.log(player.getPlayerName() + " signed [" + x + "][" + y + "]");

    return { getPlayer, getX, getY, printMove };
}

//Start the script
onStart();

function onStart() {
    const player1 = createPlayer("Tondo");
    const player2 = createPlayer("Alessia");

    const game = createGame(player1, player2);
    game.startMatch();
}