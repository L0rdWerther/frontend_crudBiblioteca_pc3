const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:3001/api').replace(/\/+$/, '');

async function lerResposta(res, mensagemPadrao) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.erro || mensagemPadrao);
  return body;
}

export class BaseDAO {
  constructor(endpoint) {
    this.url = `${API_URL}/${endpoint}`;
  }

  async listarTodos() {
    const res = await fetch(this.url);
    return lerResposta(res, 'Erro ao buscar registros');
  }

  async buscarPorId(id) {
    const res = await fetch(`${this.url}/${id}`);
    return lerResposta(res, 'Erro ao buscar registro');
  }

  async criar(dados) {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });
    return lerResposta(res, 'Erro ao criar registro');
  }

  async atualizar(id, dados) {
    const res = await fetch(`${this.url}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });
    return lerResposta(res, 'Erro ao atualizar registro');
  }

  async deletar(id) {
    const res = await fetch(`${this.url}/${id}`, { method: 'DELETE' });
    await lerResposta(res, 'Erro ao deletar registro');
    return true;
  }
}
