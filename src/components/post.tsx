import { useEffect, useState } from "react";
import { getReadingTime } from "./blogReadingTime";

// Lazy load para react-share (problema com SSR)
const WhatsappShareButton = ({ url, title, children }: any) => {
  const [isClient, setIsClient] = useState(false);
  const [Component, setComponent] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
    import("react-share").then(module => {
      setComponent(() => module.WhatsappShareButton);
    });
  }, []);

  if (!isClient || !Component) return <>{children}</>;
  return <Component url={url} title={title}>{children}</Component>;
};

const WhatsappIcon = (props: any) => {
  const [isClient, setIsClient] = useState(false);
  const [Component, setComponent] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
    import("react-share").then(module => {
      setComponent(() => module.WhatsappIcon);
    });
  }, []);

  if (!isClient || !Component) return null;
  return <Component {...props} />;
};


const API_URL = "https://vps62603.publiccloud.com.br";

interface Post {
  id: number;
  title: string;
  category: string;
  coverImage: { url: string };
  excerpt: string;
  content: string;
  publicadoEm: string;
}

export default function BlogPost({id}: {id: string}) {
  const [result, setResult] = useState<
    | { status: "loading" | "missing" | "error" }
    | { status: "ready"; post: Post; relatedPosts: Post[] }
  >({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setResult({ status: "loading" });

    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/posts?populate=*`, { signal: request.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data.data)) throw new Error("Resposta inválida da API de posts");
        if (request.signal.aborted) return;

        const posts: Post[] = data.data;
        const foundPost = posts.find((p) => String(p.id) === id);
        if (!foundPost) {
          setResult({ status: "missing" });
          return;
        }

        setResult({
          status: "ready",
          post: foundPost,
          relatedPosts: posts
            .filter((p) => p.category === foundPost.category && p.id !== foundPost.id)
            .slice(0, 3),
        });
      } catch (error) {
        if (request.signal.aborted) return;
        console.error("Erro ao carregar artigo:", error);
        setResult({ status: "error" });
      }
    };

    fetchPosts();
    return () => request.abort();
  }, [id, attempt]);

  if (result.status === "loading") {
    return <p role="status" className="px-6 py-16 text-center text-gray-600">Carregando artigo…</p>;
  }

  if (result.status !== "ready") {
    return (
      <section className="px-6 py-16 text-center">
        <h1 className="mb-6 text-2xl font-bold text-secondary-color">
          {result.status === "missing" ? "Artigo não encontrado" : "Não foi possível carregar o artigo"}
        </h1>
        <div className="flex flex-wrap justify-center gap-4">
          {result.status === "error" && (
            <button
              type="button"
              onClick={() => setAttempt((previous) => previous + 1)}
              className="cursor-pointer rounded-lg bg-secondary-color px-4 py-2 font-semibold text-white"
            >
              Tentar novamente
            </button>
          )}
          <a href="/blog" className="rounded-lg px-4 py-2 font-semibold text-secondary-color underline">
            Voltar ao blog
          </a>
        </div>
      </section>
    );
  }

  const { post, relatedPosts } = result;

  return (
      <div className="w-full min-h-screen bg-gray-50">
        {/* Header da Postagem */}
        <div className="relative">
          <div className="absolute w-full h-full">
            <div className="absolute bg-black/60 w-full h-full backdrop-blur-sm" />
            <img
              className="w-full h-full object-cover"
              src={`${API_URL}${post.coverImage.url}`}
              alt={post.title}
            />
          </div>

          <div className="relative px-6 md:px-20 lg:px-40 py-20 md:py-32 text-white">
            {/* Breadcrumb */}
            <div className="mb-6 flex items-center gap-2 text-sm">
              <a href="/" className="hover:text-primary-color transition-colors">Home</a>
              <span>/</span>
              <a href="/blog" className="hover:text-primary-color transition-colors">Blog</a>
              <span>/</span>
              <span className="text-gray-300">{post.title}</span>
            </div>

            {/* Categoria */}
            <div className="mb-4">
              <span className="bg-primary-color text-white px-4 py-2 rounded-sm text-sm font-semibold uppercase">
                {post.category}
              </span>
            </div>

            {/* Título */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 max-w-4xl capitalize">
              {post.title}
            </h1>

            {/* Meta informações */}
            <div className="flex flex-wrap items-center gap-6 text-gray-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">person</span>
                <span>Legalize obras</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">calendar_today</span>
                <span>{new Date(post.publicadoEm).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">schedule</span>
                <span>{getReadingTime(post.content)} min de leitura</span>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo da Postagem */}
        <div className="px-6 md:px-20 lg:px-40 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Excerpt */}
            <div className="bg-primary-color/10 border-l-4 border-primary-color p-6 mb-8 rounded-r-lg">
              <p className="text-lg text-gray-700 italic capitalize">{post.excerpt}</p>
            </div>

            {/* Conteúdo principal */}
            <article className="prose prose-lg max-w-none">
              <div
                className="blog-content"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </article>

            {/* Compartilhar */}
            <div className="mt-12 pt-8 border-t border-gray-300">
              <h3 className="text-xl font-bold mb-4 text-secondary-color">
                Compartilhe este artigo
              </h3>
              <div className="flex flex-col md:flex-row gap-4">
                <WhatsappShareButton 
                  url={typeof window !== 'undefined' ? window.location.href : ''} 
                  title={post.title}
                >
                  <WhatsappIcon size={32} round />
                </WhatsappShareButton>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Relacionados */}
        {relatedPosts.length > 0 && (
          <div className="px-6 md:px-20 lg:px-40 py-16 bg-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-secondary-color text-center">
              Artigos Relacionados
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {relatedPosts.map((relatedPost) => (
                <article
                  key={relatedPost.id}
                  className="bg-gray-50 rounded-lg overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                >
                  <a href={`/blog/${relatedPost.id}`} aria-label={relatedPost.title} className="relative block h-48 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2">
                    <img
                      src={`${API_URL}${relatedPost.coverImage.url}`}
                      alt={relatedPost.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-primary-color text-white px-3 py-1 rounded-sm text-xs font-semibold uppercase">
                        {relatedPost.category}
                      </span>
                    </div>
                  </a>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <span className="material-symbols-outlined text-sm">schedule</span>
                      {getReadingTime(relatedPost.content)} min de leitura
                    </div>

                    <h3 className="text-lg font-bold text-secondary-color mb-3 leading-tight hover:text-primary-color transition-colors">
                      <a href={`/blog/${relatedPost.id}`}>{relatedPost.title}</a>
                    </h3>

                    <a
                      href={`/blog/${relatedPost.id}`}
                      className="inline-flex items-center gap-2 text-primary-color font-semibold text-sm uppercase hover:gap-3 transition-all duration-200"
                    >
                      Ler mais
                      <span className="material-symbols-outlined text-lg">arrow_forward</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )} 
      </div>
  );
}
