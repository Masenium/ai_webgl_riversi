class OthelloController {
  constructor(model, view, canvasId) {
    this.model = model;
    this.view = view;
    this.canvas = document.getElementById(canvasId);
    
    // UI Elements
    this.turnDisplay = document.getElementById('turn-display');
    this.resetButton = document.getElementById('reset-button');
    this.highlightToggle = document.getElementById('highlight-toggle');

    // State
    this.isCpuThinking = false;
    this.cpuTurn = window.DISC.WHITE; // CPUは白

    // Event Listeners
    this.canvas.addEventListener('click', this.onClick.bind(this));
    this.resetButton.addEventListener('click', this.onReset.bind(this));
    this.highlightToggle.addEventListener('change', () => this.updateView());
    
    // 初期化処理
    this.updateView();
    this.checkCpuTurn();
  }

  onReset() {
    // 思考中であってもリセットは強制的に行う
    this.isCpuThinking = false;
    this.model.reset();
    this.updateView();
    this.checkCpuTurn();
  }

  onClick(event) {
    // ゲーム終了時やCPU思考中は操作を受け付けない
    if (this.model.isGameOver() || this.isCpuThinking) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const cellWidth = this.canvas.width / 8;
    const cellHeight = this.canvas.height / 8;

    const boardX = Math.floor(x / cellWidth);
    const boardY = Math.floor(y / cellHeight);

    // ControllerからModelへ盤面更新を依頼
    const success = this.model.placeDisc(boardY, boardX);
    
    if (success) {
      this.updateView();
      this.checkGameState();
      
      // ゲームが続いていればCPUのターンかチェック
      if (!this.model.isGameOver()) {
        this.checkCpuTurn();
      }
    }
  }

  checkCpuTurn() {
    // CPUのターンで、ゲームが終了していなければ思考開始
    if (this.model.getCurrentTurn() === this.cpuTurn && !this.model.isGameOver()) {
      this.isCpuThinking = true;
      this.updateTurnDisplay();
      
      // 1秒待ってから石を置く
      setTimeout(() => {
        // 待機中にリセットボタン等で強制終了されていた場合は中断
        if (!this.isCpuThinking) return;

        const validMoves = this.model.getValidMoves(this.cpuTurn);
        if (validMoves.length > 0) {
          // ランダムに1手選ぶ
          const randomIndex = Math.floor(Math.random() * validMoves.length);
          const move = validMoves[randomIndex];
          this.model.placeDisc(move.y, move.x);
        }

        this.isCpuThinking = false;
        this.updateView();
        this.checkGameState();

        // 置いた結果、パスなどで再度CPUのターンになる可能性があるのでチェック
        if (!this.model.isGameOver()) {
          this.checkCpuTurn();
        }
      }, 1000);
    }
  }

  checkGameState() {
    if (this.model.isGameOver()) {
      this.updateTurnDisplay();
      setTimeout(() => {
        alert("ゲーム終了です！\n結果: " + this._getWinnerString());
      }, 100);
    }
  }

  updateView() {
    this.updateTurnDisplay();
    
    let validMoves = [];
    // ハイライトがONで、かつ人間のターンの時だけハイライト（合法手）を取得してViewに渡す
    if (this.highlightToggle.checked && !this.isCpuThinking && !this.model.isGameOver()) {
       validMoves = this.model.getValidMoves();
       // データフロー検証のためのデバッグログ
       console.log("Valid moves to render:", validMoves);
    }
    
    this.view.render(this.model.getBoard(), validMoves);
  }

  updateTurnDisplay() {
    if (this.model.isGameOver()) {
      this.turnDisplay.textContent = "ゲーム終了";
      return;
    }

    const currentTurn = this.model.getCurrentTurn();
    if (currentTurn === window.DISC.BLACK) {
      this.turnDisplay.textContent = "現在のターン: 黒 (あなた)";
    } else {
      this.turnDisplay.textContent = "現在のターン: 白 (CPU思考中...)";
    }
  }

  _getWinnerString() {
    const winner = this.model.getWinner();
    const score = this.model.getScore();
    const text = `黒: ${score[window.DISC.BLACK]}, 白: ${score[window.DISC.WHITE]}\n`;
    if (winner === window.DISC.BLACK) return text + "黒の勝ち！";
    if (winner === window.DISC.WHITE) return text + "白の勝ち！";
    return text + "引き分け！";
  }
}

if (typeof window !== 'undefined') {
  window.OthelloController = OthelloController;
}
