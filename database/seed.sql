-- Dados de demonstração do VoidTV. Pode ser executado várias vezes:
--  * gêneros e filmes que já existem (pelo nome/título) não são duplicados;
--  * filmes antigos com campos extras vazios são completados, sem sobrescrever
--    o que você já editou.
-- As sinopses abaixo foram escritas para este projeto. Classificação indicativa
-- e imagens são dados de exemplo e podem ser editados pelo CRUD.

INSERT INTO generos (nome) VALUES
    ('Ação'), ('Animação'), ('Aventura'), ('Comédia'), ('Crime'), ('Drama'),
    ('Fantasia'), ('Ficção Científica'), ('Romance'), ('Suspense'), ('Terror')
ON CONFLICT (nome) DO NOTHING;

WITH dados (titulo, ano, duracao, genero, diretor, classificacao, imagem_url, sinopse) AS (
    VALUES
    ('Kill Bill', 2003, 111, 'Ação', 'Quentin Tarantino', '18', '/img/filmes/kill-bill.jpg',
     'Deixada para morrer no dia do próprio casamento, uma ex-assassina acorda anos depois e decide caçar, um a um, os antigos companheiros que a traíram.'),
    ('La La Land', 2016, 128, 'Romance', 'Damien Chazelle', '12', '/img/filmes/la-la-land.jpg',
     'Em Los Angeles, uma aspirante a atriz e um pianista de jazz se apaixonam enquanto tentam equilibrar o amor com os sonhos de carreira.'),
    ('Oldboy', 2003, 120, 'Suspense', 'Park Chan-wook', '18', '/img/filmes/oldboy.webp',
     'Um homem é mantido preso por quinze anos sem saber o motivo. Ao ser libertado, parte em busca de quem o prendeu e de uma explicação.'),
    ('Pulp Fiction', 1994, 154, 'Crime', 'Quentin Tarantino', '18', NULL,
     'Histórias de criminosos de Los Angeles se cruzam em episódios fora de ordem cronológica: dois capangas, um boxeador e a esposa de um chefão.'),
    ('Parasita', 2019, 132, 'Suspense', 'Bong Joon-ho', '16', NULL,
     'Uma família pobre se infiltra, aos poucos, na rotina de uma família rica, até que um segredo escondido no porão muda o rumo da história.'),
    ('Scream', 1996, 111, 'Terror', 'Wes Craven', '16', NULL,
     'Uma cidadezinha é aterrorizada por um assassino mascarado que liga para as vítimas e as desafia com perguntas sobre filmes de terror.')
),
novos AS (
    INSERT INTO filmes (titulo, ano, duracao, genero_id, diretor, classificacao, imagem_url, sinopse)
    SELECT d.titulo, d.ano, d.duracao, g.id, d.diretor, d.classificacao, d.imagem_url, d.sinopse
    FROM dados d
    JOIN generos g ON g.nome = d.genero
    WHERE NOT EXISTS (SELECT 1 FROM filmes f WHERE f.titulo = d.titulo)
    RETURNING id
)
UPDATE filmes f
SET diretor       = COALESCE(f.diretor, d.diretor),
    classificacao = COALESCE(f.classificacao, d.classificacao),
    imagem_url    = COALESCE(f.imagem_url, d.imagem_url),
    sinopse       = COALESCE(f.sinopse, d.sinopse)
FROM dados d
WHERE f.titulo = d.titulo;
