/** @type {HTMLCanvasElement} */
let x = 0, y = 0;

class Jogo {
    constructor() {
        this.display = document.getElementById("display");
        this.ctx = display.getContext("2d");
        this.teclas = {};
        this.x = 0;
        this.y = 0;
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

    Touch() {
        if (this.movimentos["inicio"] && this.movimentos["final"]) {
            if (Math.abs(this.movimentos["final"][0] - this.movimentos["inicio"][0]) > Math.abs(this.movimentos["final"][1] - this.movimentos["inicio"][1])) {
                if (this.movimentos["final"][0] - this.movimentos["inicio"][0] > 0) {
                    this.x += 20;
                } else {
                    this.x -= 20;
                }
            } else {
                if (this.movimentos["final"][1] - this.movimentos["inicio"][1] > 0) {
                    this.y += 20;
                } else {
                    this.y -= 20;
                }
            }
        }
    }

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

    Desenhar() {
        this.ctx.clearRect(0, 0, this.display.width, this.display.height);
        this.ctx.fillStyle = "red";
        this.ctx.fillRect(10+this.x, 20+this.y, 50, 50);
    }

    Rodar() {
        this.Controles();
        this.Touch();
        this.Desenhar();
        requestAnimationFrame(() => this.Rodar());
    }
}

let primeiro_jogo = new Jogo();

window.addEventListener("keydown", (tecla) => {
    primeiro_jogo.teclas[tecla.key] = true;
});

window.addEventListener("keyup", (tecla) => {
    primeiro_jogo.teclas[tecla.key] = false;
});

primeiro_jogo.Rodar();