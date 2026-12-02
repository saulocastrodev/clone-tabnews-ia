import Confete from "./confete";

// Gera a página estática e a regenera em segundo plano no máximo a cada 60s (ISR),
// em vez de bloquear cada acesso esperando a API do TabNews
export const revalidate = 60;

async function buscarTotalDeConteudos() {
  try {
    const resposta = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?per_page=1&strategy=new",
      {
        next: { revalidate: 60 },
        // Não deixa uma API lenta segurar a geração da página
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!resposta.ok) return null;
    const total = Number(resposta.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const total = await buscarTotalDeConteudos();

  return (
    <main>
      <Confete />
      <span className="selo">🚧 Em Construção</span>
      <h1>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto.
      </h1>

      <div className="total">
        {total !== null ? (
          <>
            <strong>{total.toLocaleString("pt-BR")}</strong>
            <span>conteúdos já publicados no TabNews</span>
          </>
        ) : (
          <span>Não foi possível carregar o total de conteúdos agora.</span>
        )}
      </div>

      <a
        className="link"
        href="https://www.tabnews.com.br"
        target="_blank"
        rel="noopener noreferrer"
      >
        Acessar o TabNews oficial →
      </a>
    </main>
  );
}
