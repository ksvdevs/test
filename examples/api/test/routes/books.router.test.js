const request = require('supertest');
const createApp = require('../../src/app');
const BooksService = require('../../src/services/books.service');

// Mock del servicio
jest.mock('../../src/services/books.service');

describe('Books Router', () => {
  let app;

  beforeEach(() => {
    app = createApp();
    jest.clearAllMocks();
  });

  describe('GET /api/v1/books', () => {
    test('should return all books with status 200', async () => {
      const mockBooks = [
        { id: '1', title: 'Book 1', author: 'Author 1' },
        { id: '2', title: 'Book 2', author: 'Author 2' }
      ];

      BooksService.prototype.getBooks.mockResolvedValue(mockBooks);

      const response = await request(app)
        .get('/api/v1/books')
        .expect(200);

      expect(response.body).toEqual(mockBooks);
      expect(BooksService.prototype.getBooks).toHaveBeenCalledTimes(1);
    });

    test('should handle errors properly', async () => {
      BooksService.prototype.getBooks.mockRejectedValue(
        new Error('Database error')
      );

      await request(app)
        .get('/api/v1/books')
        .expect(500);
    });
  });

  describe('POST /api/v1/books', () => {
    test('should create a new book and return status 201', async () => {
      const newBook = { title: 'New Book', author: 'New Author' };
      const createdBook = { id: '3', ...newBook };

      BooksService.prototype.createBook.mockResolvedValue(createdBook);

      const response = await request(app)
        .post('/api/v1/books')
        .send(newBook)
        .expect(201);

      expect(response.body).toEqual(createdBook);
      expect(BooksService.prototype.createBook).toHaveBeenCalledWith(newBook);
    });
  });
});