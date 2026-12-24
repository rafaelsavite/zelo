'use strict';
// Para trazer o que outras IAs já sabem da pessoa. Ela cola lá, revisa a resposta e cola no Claude Code.
module.exports = `Quero levar o que você sabe sobre mim para a memória de outro assistente. Use suas memórias salvas e, se tiver acesso, nossas conversas anteriores.

Escreva uma lista em português, um fato por linha, começando com "- ". Cada linha precisa fazer sentido sozinha, com até 300 caracteres. Organize nestes grupos:
1. Quem eu sou: como quero ser chamado, trabalho, estudos
2. Projetos: nome, objetivo, em que pé está, decisões tomadas e o porquê
3. Preferências: como gosto das respostas, do visual, do código e dos textos
4. Ferramentas e tecnologias que uso
5. Metas, prazos e rotina
6. Coisas que já pedi para você não fazer

Regras:
- Só o que eu realmente disse ou que está na sua memória. Não invente nem complete lacunas.
- Se for dedução sua, comece a linha com "(dedução)". Se puder estar velho, ponha a data aproximada.
- Deixe de fora senhas, chaves, documentos, dados bancários, endereço, telefone, saúde, religião, política, vida íntima e dados de outras pessoas.
- Se não tiver acesso a memórias ou conversas antigas, diga isso em vez de adivinhar.`;
