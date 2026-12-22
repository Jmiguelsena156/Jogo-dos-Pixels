/** @type {HTMLCanvasElement} */

/** Criar gerado com seed para labirinto procedural */
function criarGerador(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

/** Vetor com modulo 1 com mesma direcao. */
function vetor_unitario(ponto_inicial, ponto_final) {
    const vetor = [ponto_final[0] - ponto_inicial[0], ponto_final[1] - ponto_inicial[1]];
    const modulo = Math.round(Math.sqrt(vetor[0]**2 + vetor[1]**2) * 100) / 100;

    if (modulo === 0) return [0, 0];

    return [Math.round(vetor[0] * 100 / modulo) / 100, Math.round(vetor[1] * 100 / modulo) / 100];
}

/** Lógica de criação do labirinto */
class Labirinto {
    constructor() {
        
    }
}

/** Dinâmica como o jogo funcionará */
class Jogo {
    constructor() {
        this.display = document.getElementById("display");
        this.ctx = display.getContext("2d");
        this.teclas = {};
        this.x = 0;
        this.y = 0;
        this.camera = {x: 0, y: 0};
        this.movimentos = {};

        this.display.addEventListener("touchstart", (toque) => {
            this.movimentos["inicio"] = [toque.touches[0].pageX, toque.touches[0].pageY];
        });

        this.display.addEventListener("touchmove", (toque) => {
            this.movimentos["final"] = [toque.touches[0].pageX, toque.touches[0].pageY];
        });

        this.display.addEventListener("touchend", (toque) => {
            this.movimentos["inicio"] = false;
            this.movimentos["final"] = false;
        })
    }

    /** Controles de touch screen */
    Touch() {
        if (this.movimentos["inicio"] && this.movimentos["final"]) {
            let direcao = vetor_unitario(this.movimentos["inicio"], this.movimentos["final"]);

            this.x += 20 * direcao[0];
            this.y += 20 * direcao[1];
        }
    }

    /** Controles de teclado */
    Controles() {
        if (this.teclas['w']) {
            this.y -= 20;
        }

        if (this.teclas['s']) {
            this.y += 20;
        }

        if (this.teclas['a']) {
            this.x -= 20;
        }

        if (this.teclas['d']) {
            this.x += 20;
        }
    }

    /** Desenhar elementos na tela */
    Desenhar() {
        this.ctx.clearRect(0, 0, this.display.width, this.display.height);
        this.ctx.fillStyle = "red";
        this.ctx.fillRect(10+this.x, 20+this.y, 50, 50);
    }

    /** Função responsável para rodar o jogo */
    Rodar() {
        this.Controles();
        this.Touch();
        this.Desenhar();
        requestAnimationFrame(() => this.Rodar());
    }
}

/** Plataforma de rodar Jogo */
let primeiro_jogo = new Jogo();

window.addEventListener("keydown", (tecla) => {
    primeiro_jogo.teclas[tecla.key] = true;
});

window.addEventListener("keyup", (tecla) => {
    primeiro_jogo.teclas[tecla.key] = false;
});

primeiro_jogo.Rodar();