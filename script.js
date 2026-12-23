/** @type {HTMLCanvasElement} */

let seed = prompt("Digite a seed do seu Labirinto ou deixe vazio para ser aleatório!");

if (/^\d+$/.test(seed.trim())) {
    seed = Number(seed);
} else {
    seed = Math.random() * 100000000;
}

seed = Math.round(seed);

document.addEventListener('touchmove', function(event) {
  // Impede o comportamento padrão de arrastar a tela
  event.preventDefault();
}, { passive: false });

/** Criar gerado com seed para labirinto procedural */
function criarGerador(seed) {
  return function(a, b) {
        let h = (a * 374761393 + b * 668265263 + seed * 2147483647 + 1013904223) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        h = (h ^ (h >>> 16)) >>> 0;
        return h / 4294967296;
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
    constructor(seed) {
        this.gerador = criarGerador(seed);
        this.blocos = [];
        this.temBloco = false;
    }

    /** Gera os blocos na parte visivel da camera*/
    camera_dentro(camera, largura_bloco, altura_bloco) {

        /* 
            Problemas:
            * Geração é um labirinto não infinitamente conexo entre si
            * Geração excessiva de voltas 3x3 abertas
            
            Solução que vai ser implementada:
            * Criação de Chunks
            * Algoritmo de Busca em Profundidade
        */
        for (let x = camera.x; x <= largura_bloco + camera.x; x++) {
            for (let y = camera.y; y <= altura_bloco + camera.y; y++) {
                if (
                    (x % 2 === 0 && y % 2 === 0)
                ) {
                    this.construir_bloco(x, y, "black", camera, largura_bloco, altura_bloco);
                }
                // Fileira 1
                const mod = (n, m) => ((n % m) + m) % m;

                let rx = mod(x, 4);
                let ry = mod(y, 4);

                // Posição do pai é (1, 1)
                // Esquerda do pai -> posição (0, 1)
                if (rx === 0 && ry === 1 && (this.gerador(x + 1, y) >= 0.5 && this.gerador(x + 3, y + 3) < 0.5)) {
                    this.construir_bloco(x, y, "blue", camera, largura_bloco, altura_bloco);
                }
                // Direita do pai -> posição (2, 1)
                if (rx === 2 && ry === 1 && (this.gerador(x - 1, y) < 0.5 || this.gerador(x + 1, y + 3) >= 0.5)) {
                    this.construir_bloco(x, y, "blue", camera, largura_bloco, altura_bloco);
                }
                // Cima do pai -> posição (1, 0)
                if (rx === 1 && ry === 0 && (this.gerador(x, y + 1) >= 0.5 && this.gerador(x, y - 3) >= 0.5)) {
                    this.construir_bloco(x, y, "blue", camera, largura_bloco, altura_bloco);
                }
                // Baixo do pai -> posição (1, 2)
                if (rx === 1 && ry === 2 && this.gerador(x, y - 1) < 0.5) {
                    this.construir_bloco(x, y, "blue", camera, largura_bloco, altura_bloco);
                }

                // Posição do pai é (3, 3)
                // Esquerda do pai -> posição (2, 3)
                if (rx === 2 && ry === 3 && (this.gerador(x + 1, y) >= 0.5 && this.gerador(x + 3, y + 3) < 0.5)) {
                    this.construir_bloco(x, y, "green", camera, largura_bloco, altura_bloco);
                }

                // Direita do pai -> posição (4, 3)
                if (rx === 0 && ry === 3 && (this.gerador(x - 1, y) < 0.5 || this.gerador(x + 1, y + 3) >= 0.5)) {
                    this.construir_bloco(x, y, "green", camera, largura_bloco, altura_bloco);
                }

                // Baixo do pai -> posição (3, 2)
                if (rx === 3 && ry === 2 && (this.gerador(x, y+1) >= 0.5 && this.gerador(x, y - 3) >= 0.5)) {
                    this.construir_bloco(x, y, "green", camera, largura_bloco, altura_bloco);
                }

                // Cima do pai -> posição (3, 4)
                if (rx === 3 && ry === 0 && this.gerador(x, y-1) < 0.5) {
                    this.construir_bloco(x, y, "green", camera, largura_bloco, altura_bloco); 
                }
            }
        }
    }

    Verificar_Bloco(x, y) {
        const bloco = this.blocos.find((bloco) => bloco.x === x && bloco.y === y);
        if (typeof bloco !== "undefined") {
            return false;
        }

        return true;
    }

    /** Tira os blocos não visiveis pela camera do jogador */
    camera_fora(camera, largura_bloco, altura_bloco) {
        this.blocos = this.blocos.filter((bloco) => {
            return (bloco.x - camera.x) >= 0 &&
            (bloco.y - camera.y) >= 0 &&
            (bloco.x - camera.x) <= largura_bloco &&
            (bloco.y - camera.y) <= altura_bloco
        })
    }

    /** Realizar modificações de remoção e inserção dos blocos*/
    Modificar(camera, display) {
        this.camera_dentro(camera, Math.round(display.width / 50), Math.round(display.height / 50));
        this.camera_fora(camera, Math.round(display.width / 50), Math.round(display.height / 50));
    }

    /** Adiciona os blocos que estão visiveis e não estão repetidos */
    construir_bloco(x, y, cor, camera, largura_bloco, altura_bloco) {
        const dentro_visao = (x - camera.x) >= 0 &&
        (y - camera.y) >= 0 &&
        (x - camera.x) <= largura_bloco &&
        (y - camera.y) <= altura_bloco;

        const nao_criado = this.blocos.every((bloco) => bloco.x !== x || bloco.y !== y || bloco.cor !== cor);
        
        if (nao_criado && dentro_visao) {
            this.blocos.push({x: x, y: y, cor: cor});
        }
    }

    /** Desenha o labirinto no ctx */
    desenhar_labirinto(ctx, camera) {
        this.blocos.forEach((bloco) => {
            ctx.fillStyle = bloco.cor;
            ctx.fillRect((bloco.x - camera.x) * 50, (bloco.y - camera.y) * 50, 50, 50);
        })
    }
}

/** Dinâmica como o jogo funcionará */
class Jogo {
    constructor() {
        this.display = document.getElementById("display");
        this.ctx = display.getContext("2d");
        this.teclas = {};
        this.CENTRO = [Math.round(this.display.width / 100) * 50, Math.round(this.display.height / 100) * 50]
        this.x = this.CENTRO[0];
        this.y = this.CENTRO[1] - 50;
        this.dt = 4;
        this.camera = {x: 0, y: 0};
        this.movimentos = {};
        this.moveu = false
        this.cenario = new Labirinto(seed);
        this.cenario.Modificar(this.camera, this.display);
        this.PosJogador = {x: this.camera.x + Math.round(this.x / 50), y: this.camera.y + Math.round(this.y / 50)};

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
        if (Date.now() % this.dt !== 0) return;

        if (this.movimentos["inicio"] && this.movimentos["final"]) {
            let direcao = vetor_unitario(this.movimentos["inicio"], this.movimentos["final"]);

            if (
                !this.cenario.Verificar_Bloco(this.PosJogador.x + Math.round(direcao[0]), this.PosJogador.y + Math.round(direcao[1])) ||
                (
                    !this.cenario.Verificar_Bloco(this.PosJogador.x, this.PosJogador.y + Math.round(direcao[1])) && 
                    !this.cenario.Verificar_Bloco(this.PosJogador.x + Math.round(direcao[0]), this.PosJogador.y) 
                )
            ) return;

            if (
                (this.x < this.CENTRO[0] + 2 * 50 && direcao[0] > 0) || 
                (this.x > this.CENTRO[0] - 3 * 50 && direcao[0] < 0)
            ) {
                this.x += Math.round(direcao[0]) * 50;
            } else {
                this.camera.x += Math.round(direcao[0]);
            }

            if (
                (this.y > this.CENTRO[1] - 3 * 50 && direcao[1] < 0) ||
                (this.y < this.CENTRO[1] + 2 * 50 && direcao[1] > 0)
            ) {
                this.y += Math.round(direcao[1]) * 50;
            } else {
                this.camera.y += Math.round(direcao[1]);
            }

            this.PosJogador = {x: Math.round(this.x / 50) + this.camera.x, y: Math.round(this.y / 50) + this.camera.y};

            this.moveu = true;
        }
    }

    /** Controles de teclado */
    Controles() {
        if (Date.now() % this.dt !== 0) return;

        if (this.teclas['w'] || this.teclas['s'] || this.teclas['a'] || this.teclas['d']) {
            let direcao = [0, 0];
            if (this.teclas['w']) {
                direcao[1] -= 1;
            } else if (this.teclas['s']) {
                direcao[1] += 1;
            }

            if (this.teclas['a']) {
                direcao[0] -= 1;
            } else if (this.teclas['d']) {
                direcao[0] += 1;
            }

            if (
                !this.cenario.Verificar_Bloco(this.PosJogador.x + direcao[0], this.PosJogador.y + direcao[1]) ||
                (
                    !this.cenario.Verificar_Bloco(this.PosJogador.x, this.PosJogador.y + direcao[1]) && 
                    !this.cenario.Verificar_Bloco(this.PosJogador.x + direcao[0], this.PosJogador.y) 
                )
            ) return;

            if (
                (this.x < this.CENTRO[0] + 2 * 50 && direcao[0] > 0) || 
                (this.x > this.CENTRO[0] - 3 * 50 && direcao[0] < 0)
            ) {
                this.x += direcao[0] * 50;
            } else {
                this.camera.x += direcao[0];
            }

            if (
                (this.y > this.CENTRO[1] - 3 * 50 && direcao[1] < 0) ||
                (this.y < this.CENTRO[1] + 2 * 50 && direcao[1] > 0)
            ) {
                this.y += direcao[1] * 50;
            } else {
                this.camera.y += direcao[1];
            }

            this.PosJogador = {x: Math.round(this.x / 50) + this.camera.x, y: Math.round(this.y / 50) + this.camera.y};

            this.moveu = true;
        }
}

    /** Desenhar elementos na tela */
    Desenhar() {
        this.ctx.clearRect(0, 0, this.display.width, this.display.height);
        this.cenario.desenhar_labirinto(this.ctx, this.camera);
        this.ctx.fillStyle = "red";
        this.ctx.fillRect(this.x, this.y, 50, 50);
    }

    /** Função responsável para rodar o jogo */
    Rodar() {
        this.Controles();
        this.Touch();
        if (this.moveu) {
            this.cenario.Modificar(this.camera, this.display);
            this.moveu = false;
        }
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