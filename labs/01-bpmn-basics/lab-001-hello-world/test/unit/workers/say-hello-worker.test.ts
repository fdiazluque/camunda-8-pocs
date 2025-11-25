import { createSayHelloWorker } from '../../../src/workers/say-hello-worker';
import { GreetingService } from '../../../src/services/greeting-service';
import { createMockJob, createMockZBClient } from '@shared/camunda-utils';

describe('SayHelloWorker', () => {
  let mockService: jest.Mocked<GreetingService>;
  let mockClient: any;

  beforeEach(() => {
    // Create mock service
    mockService = {
      createGreeting: jest.fn(),
    } as any;

    // Create mock client
    mockClient = createMockZBClient();
  });

  describe('Worker Configuration', () => {
    it('should create worker with correct task type', () => {
      // Act
      createSayHelloWorker(mockClient, mockService);

      // Assert
      expect(mockClient.createWorker).toHaveBeenCalledWith(
        expect.objectContaining({
          taskType: 'say-hello',
        })
      );
    });

    it('should configure worker timeout', () => {
      // Act
      createSayHelloWorker(mockClient, mockService);

      // Assert
      expect(mockClient.createWorker).toHaveBeenCalledWith(
        expect.objectContaining({
          timeout: expect.any(Number),
        })
      );
    });

    it('should create worker with default service when not provided', () => {
      // Act
      createSayHelloWorker(mockClient);

      // Assert
      expect(mockClient.createWorker).toHaveBeenCalledWith(
        expect.objectContaining({
          taskType: 'say-hello',
        })
      );
    });
  });

  describe('Task Handler - Happy Path', () => {
    it('should complete job with English greeting', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: 'Alice',
        language: 'en',
      });

      mockService.createGreeting.mockReturnValue({
        message: 'Hello, Alice!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockService.createGreeting).toHaveBeenCalledWith('Alice', 'en');
      expect(mockJob.complete).toHaveBeenCalledWith({
        greeting: 'Hello, Alice!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });
      expect(mockJob.error).not.toHaveBeenCalled();
    });

    it('should complete job with Spanish greeting', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: 'Carlos',
        language: 'es',
      });

      mockService.createGreeting.mockReturnValue({
        message: '¡Hola, Carlos!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockService.createGreeting).toHaveBeenCalledWith('Carlos', 'es');
      expect(mockJob.complete).toHaveBeenCalledWith({
        greeting: '¡Hola, Carlos!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });
    });

    it('should use default language when not specified', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: 'Bob',
      });

      mockService.createGreeting.mockReturnValue({
        message: 'Hello, Bob!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockService.createGreeting).toHaveBeenCalledWith('Bob', undefined);
      expect(mockJob.complete).toHaveBeenCalled();
    });
  });

  describe('Input Validation', () => {
    it('should return VALIDATION_ERROR when name is empty string', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: '',
        language: 'en',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockJob.error).toHaveBeenCalledWith(
        'VALIDATION_ERROR',
        'Name cannot be empty'
      );
      expect(mockJob.complete).not.toHaveBeenCalled();
      expect(mockService.createGreeting).not.toHaveBeenCalled();
    });

    it('should return VALIDATION_ERROR when name is whitespace only', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: '   ',
        language: 'en',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockJob.error).toHaveBeenCalledWith(
        'VALIDATION_ERROR',
        'Name cannot be empty'
      );
      expect(mockJob.complete).not.toHaveBeenCalled();
    });

    it('should return VALIDATION_ERROR when name is missing', async () => {
      // Arrange
      const mockJob = createMockJob({
        language: 'en',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockJob.error).toHaveBeenCalledWith(
        'VALIDATION_ERROR',
        'Name is required'
      );
      expect(mockJob.complete).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long names', async () => {
      // Arrange
      const longName = 'A'.repeat(1000);
      const mockJob = createMockJob({
        name: longName,
        language: 'en',
      });

      mockService.createGreeting.mockReturnValue({
        message: `Hello, ${longName}!`,
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockService.createGreeting).toHaveBeenCalledWith(longName, 'en');
      expect(mockJob.complete).toHaveBeenCalled();
    });

    it('should handle names with special characters', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: "O'Brien-Smith",
        language: 'en',
      });

      mockService.createGreeting.mockReturnValue({
        message: "Hello, O'Brien-Smith!",
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockJob.complete).toHaveBeenCalled();
    });

    it('should trim whitespace from name before validation', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: '  Alice  ',
        language: 'en',
      });

      mockService.createGreeting.mockReturnValue({
        message: 'Hello, Alice!',
        timestamp: '2024-01-15T10:30:00.000Z',
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockService.createGreeting).toHaveBeenCalledWith('  Alice  ', 'en');
      expect(mockJob.complete).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should throw error when service fails (creates incident)', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: 'Alice',
        language: 'en',
      });

      const serviceError = new Error('Service unavailable');
      mockService.createGreeting.mockImplementation(() => {
        throw serviceError;
      });

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;

      // Assert
      await expect(taskHandler(mockJob)).rejects.toThrow('Service unavailable');
      expect(mockJob.complete).not.toHaveBeenCalled();
      expect(mockJob.error).not.toHaveBeenCalled();
    });

    it('should return validation error with correct error code', async () => {
      // Arrange
      const mockJob = createMockJob({
        name: '',
        language: 'en',
      });
      mockJob.key = '12345';

      // Act
      createSayHelloWorker(mockClient, mockService);
      const taskHandler = mockClient.createWorker.mock.calls[0][0].taskHandler;
      await taskHandler(mockJob);

      // Assert
      expect(mockJob.error).toHaveBeenCalledWith(
        'VALIDATION_ERROR',
        'Name cannot be empty'
      );
    });
  });
});
