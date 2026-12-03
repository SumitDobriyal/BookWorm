const { query } = require('../database/connection');

class CategoryRepository {
  async findAllWithCounts(authorId = null) {
    const params = [];
    let join = 'LEFT JOIN books b ON b.category_id = c.id';
    if (authorId) {
      join += ' AND b.author_id = ?';
      params.push(authorId);
    }
    return query.all(
      `SELECT c.id, c.name, c.description, c.icon, COUNT(b.id) AS book_count
       FROM categories c
       ${join}
       GROUP BY c.id
       ORDER BY c.id ASC`,
      params
    );
  }

  async findById(id) {
    return query.get(`SELECT * FROM categories WHERE id = ?`, [id]);
  }
}

module.exports = new CategoryRepository();
