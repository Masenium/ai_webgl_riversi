const DISC = {
  EMPTY: 0,
  BLACK: 1,
  WHITE: 2
};

class OthelloModel {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Array.from({ length: 8 }, () => Array(8).fill(DISC.EMPTY));
    
    this.board[3][3] = DISC.WHITE;
    this.board[4][4] = DISC.WHITE;
    this.board[3][4] = DISC.BLACK;
    this.board[4][3] = DISC.BLACK;
    
    this.currentTurn = DISC.BLACK;
    this.gameOver = false;
  }

  getBoard() {
    return this.board.map(row => [...row]);
  }

  getCurrentTurn() {
    return this.currentTurn;
  }

  getValidMoves(turn = this.currentTurn) {
    const validMoves = [];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (this.board[y][x] === DISC.EMPTY) {
          const flippable = this._getFlippableDiscs(y, x, turn);
          if (flippable.length > 0) {
            validMoves.push({ y, x });
          }
        }
      }
    }
    return validMoves;
  }

  isGameOver() {
    return this.gameOver;
  }

  getScore() {
    let blackCount = 0;
    let whiteCount = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (this.board[y][x] === DISC.BLACK) blackCount++;
        else if (this.board[y][x] === DISC.WHITE) whiteCount++;
      }
    }
    return {
      [DISC.BLACK]: blackCount,
      [DISC.WHITE]: whiteCount
    };
  }

  getWinner() {
    if (!this.gameOver) return DISC.EMPTY;
    
    const score = this.getScore();
    if (score[DISC.BLACK] > score[DISC.WHITE]) return DISC.BLACK;
    if (score[DISC.WHITE] > score[DISC.BLACK]) return DISC.WHITE;
    return DISC.EMPTY; // 引き分け
  }

  placeDisc(y, x) {
    if (this.gameOver) return false;

    if (y < 0 || y >= 8 || x < 0 || x >= 8) {
      return false;
    }

    if (this.board[y][x] !== DISC.EMPTY) {
      return false;
    }

    const flippableDiscs = this._getFlippableDiscs(y, x, this.currentTurn);
    if (flippableDiscs.length === 0) {
      return false;
    }

    // 石の配置と反転
    this.board[y][x] = this.currentTurn;
    for (const { fy, fx } of flippableDiscs) {
      this.board[fy][fx] = this.currentTurn;
    }

    // ターンの切り替え処理
    this._advanceTurn();
    
    return true;
  }

  _advanceTurn() {
    // まず相手のターンに切り替える
    const nextTurn = this.currentTurn === DISC.BLACK ? DISC.WHITE : DISC.BLACK;
    
    // 相手が置ける場所があるか？
    if (this._hasValidMove(nextTurn)) {
      this.currentTurn = nextTurn;
    } else {
      // 相手が置けない場合はパスとなり、自分のターンを維持（または再度自分に切り替え）
      // 自分も置ける場所があるか確認（両者置けない場合はゲーム終了）
      if (this._hasValidMove(this.currentTurn)) {
        // 相手のみパス（スキップ）
        // currentTurn は変更しない
      } else {
        // 両者パス（ゲーム終了）
        this.gameOver = true;
      }
    }

    // 盤面がすべて埋まっているかどうかの判定（埋まっていれば終了）
    if (!this.gameOver && this._isBoardFull()) {
      this.gameOver = true;
    }
  }

  _hasValidMove(turn) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (this.board[y][x] === DISC.EMPTY) {
          const flippable = this._getFlippableDiscs(y, x, turn);
          if (flippable.length > 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  _isBoardFull() {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (this.board[y][x] === DISC.EMPTY) {
          return false;
        }
      }
    }
    return true;
  }

  _getFlippableDiscs(y, x, turn) {
    const directions = [
      [-1, -1], [-1,  0], [-1,  1],
      [ 0, -1],           [ 0,  1],
      [ 1, -1], [ 1,  0], [ 1,  1]
    ];
    
    const opponentTurn = turn === DISC.BLACK ? DISC.WHITE : DISC.BLACK;
    let allFlippable = [];

    for (const [dy, dx] of directions) {
      let cy = y + dy;
      let cx = x + dx;
      const currentDirFlippable = [];

      while (cy >= 0 && cy < 8 && cx >= 0 && cx < 8 && this.board[cy][cx] === opponentTurn) {
        currentDirFlippable.push({ fy: cy, fx: cx });
        cy += dy;
        cx += dx;
      }

      if (
        currentDirFlippable.length > 0 &&
        cy >= 0 && cy < 8 &&
        cx >= 0 && cx < 8 &&
        this.board[cy][cx] === turn
      ) {
        allFlippable = allFlippable.concat(currentDirFlippable);
      }
    }

    return allFlippable;
  }
}

// Node.js (CommonJS) 向けの export と Browser global 向けの export のハイブリッド
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OthelloModel, DISC };
} else if (typeof window !== 'undefined') {
  window.OthelloModel = OthelloModel;
  window.DISC = DISC;
}
