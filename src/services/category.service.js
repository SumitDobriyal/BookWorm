const categoryRepository = require('../repositories/category.repository');
const { ROLES } = require('../config/constants');

class CategoryService {
  async getAllCategories(currentUser) {
    // Book counts follow the same visibility policy as the book list:
    // an author only counts their own books.
    const authorId = currentUser && currentUser.role === ROLES.AUTHOR ? currentUser.id : null;
    const categories = await categoryRepository.findAllWithCounts(authorId);
    return { categories };
  }
}

module.exports = new CategoryService();
