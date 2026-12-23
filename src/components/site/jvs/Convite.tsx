import { useCallback, useEffect, useRef, useState } from "react";
import { Botao, Frase, linkWhatsApp } from "./Pecas";
import { criarTecido } from "./motion/tecido";
import { amortecer, semMovimento } from "./motion/util";
import { useTextos } from "./textos";

const ESPERA_S = 90;
const CONTAGEM_S = 5;

// fora: esperando a vez | contando: aberto, com o relógio andando
// bloqueado: o navegador não deixou abrir a guia | encerrado: a pessoa já foi para o WhatsApp
type Estado = "fora" | "contando" | "bloqueado" | "encerrado";

// Convite com a bandeira no mastro. Se ninguém responder, abre o WhatsApp em uma nova guia.
// Cancelado, volta depois da mesma espera; depois de ir ao WhatsApp, só ao recarregar a página.
export function Convite() {
  const { convite: t, mensagem } = useTextos();
  const [estado, setEstado] = useState<Estado>("fora");
  const [resta, setResta] = useState(CONTAGEM_S);
  const ref = useRef<HTMLDialogElement>(null);
  const destino = linkWhatsApp(mensagem);
  const aberto = estado === "contando" || estado === "bloqueado";

  // só conta o tempo com a guia à vista
  useEffect(() => {
    if (estado !== "fora") return;
    let passou = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      passou += 1;
      if (passou < ESPERA_S) return;
      setResta(CONTAGEM_S);
      setEstado("contando");
    }, 1000);
    return () => window.clearInterval(id);
  }, [estado]);

  useEffect(() => {
    if (estado !== "contando") return;
    // parado enquanto a pessoa está em outra janela: ela precisa ver o contador andar
    const id = window.setInterval(() => {
      if (!document.hidden && document.hasFocus()) setResta((r) => Math.max(0, r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [estado]);

  useEffect(() => {
    if (estado !== "contando" || resta > 0) return;
    const guia = window.open(destino, "_blank");
    if (guia) guia.opener = null;
    setEstado(guia ? "encerrado" : "bloqueado");
  }, [estado, resta, destino]);

  // quem já clicou em qualquer botão de WhatsApp não precisa mais do convite
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      // espera a guia abrir antes de tirar o botão da tela
      if (e.target instanceof Element && e.target.closest('a[href*="wa.me"]'))
        window.setTimeout(() => setEstado("encerrado"), 0);
    };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  useEffect(() => {
    const caixa = ref.current;
    if (!caixa) return;
    if (aberto && !caixa.open) caixa.showModal();
    if (!aberto && caixa.open) caixa.close();
  }, [aberto]);

  const hastear = useCallback((pano: HTMLCanvasElement | null) => {
    if (!pano) return;
    const parado = semMovimento();
    let sobe = parado ? 1 : 0;
    const desligar = criarTecido(pano, {
      arte: "bandeira",
      malha: [72, 40],
      quadro: (dt, L, A) => {
        sobe = amortecer(sobe, 1, 0.045, dt);
        const largura = Math.min(L * 0.62, A * 1.02);
        return {
          x: L * 0.2,
          y: A * (0.13 + (1 - sobe) * 0.5),
          largura,
          altura: largura * 0.7,
          vento: 0.2 + sobe * 0.78,
          ritmo: parado ? 0 : 1.15,
        };
      },
    });
    return () => desligar?.();
  }, []);

  return (
    <dialog
      ref={ref}
      className="j-convite"
      aria-labelledby="convite-titulo"
      aria-describedby="convite-texto"
      onCancel={(e) => {
        e.preventDefault();
        setEstado("fora");
      }}
    >
      {aberto && (
        <>
          <div className="j-convite__cena" aria-hidden="true">
            <span className="j-mastro" />
            <canvas ref={hastear} />
          </div>
          <div className="j-convite__texto">
            <h2 id="convite-titulo" className="visto">
              <Frase texto={t.titulo} />
            </h2>
            <p id="convite-texto">{t.texto}</p>
            <p className="j-convite__relogio">
              <svg viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="19" />
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  pathLength={1}
                  style={{ strokeDashoffset: 1 - resta / CONTAGEM_S }}
                />
                <text x="22" y="29.4">
                  {resta}
                </text>
              </svg>
              {estado === "contando" ? (
                <span>{t.contagem(resta)}</span>
              ) : (
                <b role="alert">{t.bloqueado}</b>
              )}
            </p>
            <div className="j-convite__acoes">
              <Botao tom="brasa" href={destino}>
                {t.abrir}
              </Botao>
              <button type="button" className="j-convite__ficar" onClick={() => setEstado("fora")}>
                {t.ficar}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
