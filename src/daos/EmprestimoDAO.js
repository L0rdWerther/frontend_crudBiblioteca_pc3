import { BaseDAO } from './BaseDAO';

class EmprestimoDAO extends BaseDAO {
  constructor() {
    super('emprestimos');
  }
}

export default new EmprestimoDAO();
