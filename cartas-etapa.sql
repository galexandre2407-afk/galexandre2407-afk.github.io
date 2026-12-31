-- ANgee | Fundação das cartas colecionáveis
-- Execute no Supabase depois da atualização do site.
CREATE TABLE IF NOT EXISTS public.cartas_catalogo (
  id text PRIMARY KEY,
  nome text NOT NULL,
  raridade text NOT NULL CHECK (raridade IN ('Comum','Raro','Épico','Lendário')),
  classe text NOT NULL,
  ataque integer NOT NULL DEFAULT 0 CHECK (ataque >= 0),
  defesa integer NOT NULL DEFAULT 0 CHECK (defesa >= 0),
  velocidade integer NOT NULL DEFAULT 0 CHECK (velocidade >= 0),
  descricao text NOT NULL,
  arte text,
  ativa boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS public.inventario_cartas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jogador uuid NOT NULL REFERENCES public.perfis(id) ON DELETE CASCADE,
  carta_id text NOT NULL REFERENCES public.cartas_catalogo(id),
  obtida_em timestamptz NOT NULL DEFAULT now(),
  equipada boolean NOT NULL DEFAULT false,
  UNIQUE (jogador,carta_id)
);
ALTER TABLE public.cartas_catalogo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventario_cartas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cartas_catalogo_ler ON public.cartas_catalogo;
CREATE POLICY cartas_catalogo_ler ON public.cartas_catalogo
FOR SELECT TO authenticated USING (ativa = true);
DROP POLICY IF EXISTS inventario_cartas_proprio ON public.inventario_cartas;
CREATE POLICY inventario_cartas_proprio ON public.inventario_cartas
FOR SELECT TO authenticated USING (jogador = auth.uid());
REVOKE ALL PRIVILEGES ON public.cartas_catalogo, public.inventario_cartas FROM anon, authenticated;
GRANT SELECT ON public.cartas_catalogo, public.inventario_cartas TO authenticated;
INSERT INTO public.cartas_catalogo
(id,nome,raridade,classe,ataque,defesa,velocidade,descricao)
VALUES
('carta_pingo','Pingo, o Curioso','Comum','Explorador',2,2,4,'Encontra oportunidades onde ninguém está olhando.'),
('carta_biscoito','Biscoito, o Leal','Comum','Guardião',2,4,2,'Nunca abandona um companheiro. Nem por um petisco.'),
('carta_nuvem','Nuvem, o Saltador','Comum','Ágil',2,2,5,'Pequeno salto, grande vantagem.'),
('carta_toto','Totó, o Imperturbável','Raro','Defensor',3,6,2,'A calma é sua armadura.'),
('carta_faisca','Faísca, a Veloz','Raro','Velocista',5,2,6,'Resolve primeiro e pergunta depois.'),
('carta_luma','Luma, a Observadora','Épico','Estrategista',6,4,5,'Lê o campo antes de todos.'),
('carta_astro','Astro, o Cósmico','Épico','Místico',6,5,4,'Seus poderes desafiam a lógica.'),
('carta_safira','Safira, a Ancestral','Lendário','Lendário',9,9,8,'Uma presença rara que muda qualquer partida.')
ON CONFLICT (id) DO UPDATE SET
nome=EXCLUDED.nome,raridade=EXCLUDED.raridade,classe=EXCLUDED.classe,
ataque=EXCLUDED.ataque,defesa=EXCLUDED.defesa,velocidade=EXCLUDED.velocidade,
descricao=EXCLUDED.descricao;
