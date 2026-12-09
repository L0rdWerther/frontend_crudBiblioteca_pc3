import { BaseDAO } from './BaseDAO';

class LivroDAO extends BaseDAO {
  constructor() {
    super('livros');
  }
}

export default new LivroDAO();
