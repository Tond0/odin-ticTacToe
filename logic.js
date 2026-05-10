function createGame(player1, player2) {
    //Create new gameboard
    let gameBoard = [
        ["", "", ""],
        ["", "", ""],
        ["", "", ""]
    ];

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

    const endGame = (winningPlayer) => {
        console.log(winningPlayer.getPlayerName() + " won!");
    }

    const tryPlaceSign = (move) => {
        const cell = gameBoard[move.getX()][move.getY()];

        if (cell != "") return false;

        gameBoard[move.getX()][move.getY()] = move.getPlayer().getPlayerName();
        console.log(move.getPlayer().getPlayerName() + " signed [" + move.getX() + "][" + move.getY() + "]!");

        const gameOver = checkWin(move);

        if (gameOver)
            endGame(move.getPlayer());

        return true;
    }

    return { tryPlaceSign };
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

    return { getPlayer, getX, getY };
}

onStart();

function onStart() {
    const player1 = createPlayer("Tondo");
    const player2 = createPlayer("Alessia");

    const game = createGame(player1, player2);

    //First turn
    while (!game.tryPlaceSign(createMove(player1, 0, 0)));
    while (!game.tryPlaceSign(createMove(player2, 0, 2)));

    //Second turn
    while (!game.tryPlaceSign(createMove(player1, 1, 1)));
    while (!game.tryPlaceSign(createMove(player2, 2, 2)));

    //Third turn
    while (!game.tryPlaceSign(createMove(player1, 2, 0)));
    while (!game.tryPlaceSign(createMove(player2, 1, 2)));
}