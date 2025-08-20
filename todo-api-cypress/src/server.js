const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors()); 
app.use(express.json());

let tarefas = [];
let idAtual = 1;

app.post('/__reset', (req, res) => {
  tarefas = [];
  idAtual = 1;
  res.status(204).end();
});

app.post('/tarefas', (req, res) => {
  const { titulo, descricao, status = 'pendente', encerramento } = req.body;
  const novaTarefa = { id: idAtual++, titulo, descricao, status, encerramento };
  tarefas.push(novaTarefa);
  res.status(201).json(novaTarefa);
});

app.get('/tarefas', (req, res) => {
  res.json(tarefas);
});

app.get('/tarefas/:id', (req, res) => {
  const tarefa = tarefas.find(t => t.id == req.params.id);
  if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada' });
  res.json(tarefa);
});

app.put('/tarefas/:id', (req, res) => {
  const tarefa = tarefas.find(t => t.id == req.params.id);
  if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada' });

  const { titulo, descricao, status, encerramento } = req.body;
  tarefa.titulo = titulo ?? tarefa.titulo;
  tarefa.descricao = descricao ?? tarefa.descricao;
  tarefa.status = status ?? tarefa.status;
  tarefa.encerramento = encerramento ?? tarefa.encerramento;

  res.json(tarefa);
});

app.delete('/tarefas/:id', (req, res) => {
  tarefas = tarefas.filter(t => t.id != req.params.id);
  res.status(204).end();
});

app.listen(3000, () => {
  console.log('API ToDo rodando em http://localhost:3000');
});
