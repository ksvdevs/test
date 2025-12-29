const BooksService = require('../../src/services/books.service');
const MongoLib = require('../../src/lib/mongo.lib');

// Mock de MongoLib - CORREGIDO AQUÍ
jest.mock('../../src/lib/mongo.lib');

describe('BooksService', () => {
  let service;
  let mockMongoDB;

  beforeEach(() => {
    // Create mock methods
    mockMongoDB = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    // Mock the MongoLib constructor
    MongoLib.mockImplementation(() => mockMongoDB);
    
    // Create service instance
    service = new BooksService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Constructor', () => {
    test('should initialize with correct collection name', () => {
      expect(service.collection).toBe('books');
    });

    test('should have mongoDB instance', () => {
      expect(service.mongoDB).toBeDefined();
    });
  });

  describe('getBooks', () => {
    test('should return all books from database', async () => {
      // Arrange
      const mockBooks = [
        { _id: '1', name: 'Book 1', author: 'Author 1' },
        { _id: '2', name: 'Book 2', author: 'Author 2' }
      ];
      mockMongoDB.getAll.mockResolvedValue(mockBooks);

      // Act
      const result = await service.getBooks();

      // Assert
      expect(mockMongoDB.getAll).toHaveBeenCalledWith('books', undefined);
      expect(result).toEqual(mockBooks);
      expect(result).toHaveLength(2);
    });

    test('should pass query parameters to database', async () => {
      // Arrange
      const query = { author: 'Robert Martin' };
      const mockBooks = [
        { _id: '1', name: 'Clean Code', author: 'Robert Martin' }
      ];
      mockMongoDB.getAll.mockResolvedValue(mockBooks);

      // Act
      const result = await service.getBooks(query);

      // Assert
      expect(mockMongoDB.getAll).toHaveBeenCalledWith('books', query);
      expect(result).toEqual(mockBooks);
    });

    test('should return empty array when no books found', async () => {
      mockMongoDB.getAll.mockResolvedValue([]);

      const result = await service.getBooks();

      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
    });

    test('should propagate database errors', async () => {
      // Arrange
      const error = new Error('Database connection failed');
      mockMongoDB.getAll.mockRejectedValue(error);

      // Act & Assert
      await expect(service.getBooks()).rejects.toThrow('Database connection failed');
      expect(mockMongoDB.getAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('createBook', () => {
    test('should create a new book in database', async () => {
      // Arrange
      const newBook = {
        name: 'New Book',
        author: 'New Author',
        year: 2024
      };
      const createdBook = {
        _id: '123',
        ...newBook
      };
      mockMongoDB.create.mockResolvedValue(createdBook);

      // Act
      const result = await service.createBook(newBook);

      // Assert
      expect(mockMongoDB.create).toHaveBeenCalledWith('books', newBook);
      expect(result).toEqual(createdBook);
      expect(result).toHaveProperty('_id');
    });

    test('should handle creation errors', async () => {
      // Arrange
      const newBook = { name: 'Test Book' };
      const error = new Error('Duplicate key error');
      mockMongoDB.create.mockRejectedValue(error);

      // Act & Assert
      await expect(service.createBook(newBook)).rejects.toThrow('Duplicate key error');
      expect(mockMongoDB.create).toHaveBeenCalledTimes(1);
    });

    test('should create book without all fields', async () => {
      const minimalBook = { name: 'Minimal Book' };
      const createdBook = { _id: '456', ...minimalBook };
      
      mockMongoDB.create.mockResolvedValue(createdBook);

      const result = await service.createBook(minimalBook);

      expect(result).toEqual(createdBook);
      expect(mockMongoDB.create).toHaveBeenCalledWith('books', minimalBook);
    });
  });
});