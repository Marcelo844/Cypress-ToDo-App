// cypress/e2e/todo_frontend.cy.js

describe('ToDo List - Frontend SPA', () => {
  const tarefa = {
    titulo: 'Testar Cypress',
    descricao: 'Fazer testes end-to-end',
    encerramento: '2025-12-31T23:59'
  };

  // Visita a página antes de cada teste
  beforeEach(() => {
    cy.visit('/');
    cy.contains('h1', 'ToDo List'); // sanity check: garante que a página carregou
  });

  it('1. Deve carregar a página', () => {
    cy.get('h1').should('contain', 'ToDo List');
  });

  it('2. Deve criar uma nova tarefa via UI', () => {
    cy.get('#titulo').type(tarefa.titulo);
    cy.get('#descricao').type(tarefa.descricao);
    cy.get('#encerramento').type(tarefa.encerramento);
    cy.get('#btn-criar').click();

    cy.contains(tarefa.titulo);
  });

  it('3. Deve exibir em "Tarefas Pendentes"', () => {
    cy.get('#tarefas-pendentes').should('contain', tarefa.titulo);
  });

it('4. Deve buscar tarefa específica por ID', () => {
  // descobre o ID correto da tarefa criada na UI
  cy.request('GET', 'http://localhost:3000/tarefas').then((res) => {
    // se houver várias com o mesmo título, pega a de maior ID
    const candidatas = res.body.filter(t => t.titulo === tarefa.titulo);
    expect(candidatas, 'deve existir ao menos uma tarefa com esse título').to.have.length.greaterThan(0);
    const alvo = candidatas.reduce((max, t) => t.id > max.id ? t : max, candidatas[0]);

    // busca por esse ID na UI
    cy.intercept('GET', `**/tarefas/${alvo.id}`).as('getById');
    cy.get('#busca-id').clear().type(String(alvo.id));
    cy.get('#btn-buscar').click();
    cy.wait('@getById');

    // valida que apareceu na seção de busca
    cy.get('#busca-especifica').should('contain', tarefa.titulo);
  });
});

  it('5. Deve alterar status da tarefa para concluída', () => {
    cy.contains('#tarefas-geral li', tarefa.titulo)
      .within(() => {
        cy.contains('Concluir').click();
      });

    cy.contains('#tarefas-geral li', tarefa.titulo)
      .should('contain', 'concluída');
  });

it('6. Deve excluir a tarefa', () => {
  // 1) título único para não confundir com tarefas de outros testes
  const tituloUnico = `Testar Cypress ${Date.now()}`;

  // cria via API e guarda o id
  cy.request('POST', 'http://localhost:3000/tarefas', {
    titulo: tituloUnico,
    descricao: 'Fazer testes end-to-end',
    encerramento: '2025-12-31T23:59',
    status: 'pendente'
  }).then((res) => {
    const id = res.body.id;

    // intercepts antes da ação
    cy.intercept('DELETE', '**/tarefas/*').as('del');
    cy.intercept('GET', '**/tarefas').as('list');

    cy.visit('/');

    // 2) usa o ID para excluir exatamente a tarefa criada aqui
    cy.get(`#tarefas-geral li[data-id="${id}"]`)
      .should('exist')
      .within(() => {
        cy.contains('Excluir').scrollIntoView().click({ force: true });
      });

    // espera DELETE e o GET que repinta a lista
    cy.wait('@del');
    cy.wait('@list');

    // 3) valida pela API que o ID não está mais presente
    cy.request('GET', 'http://localhost:3000/tarefas')
      .its('body')
      .should((tarefas) => {
        expect(tarefas.find(t => t.id === id)).to.be.undefined;
      });

    // e valida na UI também
    cy.reload();
    cy.get('#tarefas-geral').should('not.contain', tituloUnico);
    cy.get('#tarefas-pendentes').should('not.contain', tituloUnico);
  });
});




});
