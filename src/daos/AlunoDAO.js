import { BaseDAO } from './BaseDAO';

class AlunoDAO extends BaseDAO {
  constructor() {
    super('alunos');
  }
}

export default new AlunoDAO();
