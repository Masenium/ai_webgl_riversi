class OthelloView {
  constructor(canvasId) {
    const canvas = document.getElementById(canvasId);
    this.gl = canvas.getContext('webgl2');
    if (!this.gl) {
      console.error('WebGL2 is not supported. Please use a modern browser.');
      alert('WebGL2 is not supported in this browser.');
      return;
    }

    this.program = this._createShaderProgram();
    this._initBuffers();

    this.boardUniformLocation = this.gl.getUniformLocation(this.program, "u_board");
    this.validUniformLocation = this.gl.getUniformLocation(this.program, "u_valid");
    this.resolutionUniformLocation = this.gl.getUniformLocation(this.program, "u_resolution");
  }

  _createShaderProgram() {
    const gl = this.gl;

    const vsSource = `#version 300 es
      in vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fsSource = `#version 300 es
      precision mediump float;

      // 64マスの状態 (0: EMPTY, 1: BLACK, 2: WHITE)
      uniform int u_board[64];
      // 64マスの合法手フラグ (0: 無効, 1: 合法手)
      uniform int u_valid[64];
      uniform vec2 u_resolution;

      out vec4 outColor;

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution;
        uv.y = 1.0 - uv.y;

        vec2 grid = floor(uv * 8.0);
        int x = int(grid.x);
        int y = int(grid.y);
        
        if(x < 0 || x > 7 || y < 0 || y > 7) {
          outColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }

        int index = y * 8 + x;
        int state = u_board[index];
        int isValid = u_valid[index];

        vec3 color = vec3(0.0, 0.5, 0.2);
        vec2 gridUv = fract(uv * 8.0);
        
        if (gridUv.x < 0.02 || gridUv.y < 0.02 || gridUv.x > 0.98 || gridUv.y > 0.98) {
          color = vec3(0.0, 0.0, 0.0);
        } else {
          vec2 center = vec2(0.5, 0.5);
          float dist = distance(gridUv, center);
          
          if (state == 1 && dist < 0.4) { // BLACK
            color = vec3(0.1, 0.1, 0.1);
          } else if (state == 2 && dist < 0.4) { // WHITE
            color = vec3(0.9, 0.9, 0.9);
          } else if (isValid == 1 && dist < 0.15) {
            // 合法手のハイライト（目立つ黄色でサイズを拡大）
            color = vec3(1.0, 0.9, 0.0);
          }
        }

        outColor = vec4(color, 1.0);
      }
    `;

    const vertexShader = this._compileShader(gl.VERTEX_SHADER, vsSource);
    const fragmentShader = this._compileShader(gl.FRAGMENT_SHADER, fsSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  _compileShader(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  _initBuffers() {
    const gl = this.gl;
    const positions = new Float32Array([
      -1.0, -1.0,  1.0, -1.0, -1.0,  1.0,
      -1.0,  1.0,  1.0, -1.0,  1.0,  1.0,
    ]);
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(this.program, "a_position");
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);
  }

  render(board, validMoves = []) {
    if (!this.gl) return;
    const gl = this.gl;
    gl.useProgram(this.program);

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform2f(this.resolutionUniformLocation, gl.canvas.width, gl.canvas.height);

    const flatBoard = new Int32Array(64);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        flatBoard[y * 8 + x] = board[y][x];
      }
    }
    gl.uniform1iv(this.boardUniformLocation, flatBoard);

    // 合法手データの送信
    const flatValid = new Int32Array(64);
    for (const move of validMoves) {
      flatValid[move.y * 8 + move.x] = 1;
    }
    gl.uniform1iv(this.validUniformLocation, flatValid);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}

if (typeof window !== 'undefined') {
  window.OthelloView = OthelloView;
}
